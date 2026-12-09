import test from "node:test";
import assert from "node:assert/strict";
import { analyze, parseYear, parseTable, levelRank, toCsv, AXES } from "../assets/findaid.js";
import { sample } from "../data/samples.js";

const run = (text) => analyze(text, { today: "2026-12-09T23:59:59+09:00" });

const HEAD = "계층,식별자,상위식별자,제목,생산자,범위와내용,시작연도,종료연도,접근조건,수량,비고";
const row = (o = {}) => {
  const base = { 계층: "건", 식별자: "HB-01-01-001", 상위식별자: "HB-01-01", 제목: "교육 계획서", 생산자: "", 범위와내용: "2024년 교육의 목표와 일정, 대상 인원을 담은 계획 문서이다.", 시작연도: "2024", 종료연도: "2024", 접근조건: "공개", 수량: "", 비고: "" };
  const m = { ...base, ...o };
  return [m.계층, m.식별자, m.상위식별자, m.제목, m.생산자, `"${m.범위와내용}"`, m.시작연도, m.종료연도, m.접근조건, m.수량, m.비고].join(",");
};

test("the flawed finding aid is poor and names each unreachable place", () => {
  const r = run(sample("bad", "ko"));
  assert.equal(r.ok, true);
  assert.ok(r.score < 60, `score ${r.score}`);
  assert.equal(r.grade, "F");
  assert.equal(r.band, "poor");
  const codes = r.findings.map((f) => f.code);
  for (const c of ["id_dup", "parent_missing", "parent_level_skip", "title_placeholder", "title_dup", "date_reverse", "date_future", "date_outside_parent", "creator_missing", "scope_copy", "access_missing", "access_leak", "access_closed_no_basis", "extent_mismatch", "empty_branch"]) {
    assert.ok(codes.includes(c), c);
  }
  assert.equal(r.stats.records, 29);
  assert.equal(r.stats.orphans, 1);
  assert.equal(r.stats.closed, 4);
  assert.equal(r.stats.levelCounts.join("/"), "1/5/7/16");
});

test("an aid that leads scores 100 and leaves no finding", () => {
  const r = run(sample("clean", "ko"));
  assert.equal(r.score, 100);
  assert.equal(r.grade, "A");
  assert.equal(r.findings.length, 0);
  assert.equal(r.band, "ready");
  assert.equal(r.stats.orphans, 0);
  assert.equal(r.stats.maxDepth, 3);
});

test("Korean and English editions of each sample agree", () => {
  for (const kind of ["bad", "clean"]) {
    const ko = run(sample(kind, "ko"));
    const en = run(sample(kind, "en"));
    assert.equal(ko.score, en.score, kind);
    assert.deepEqual(ko.axes, en.axes, kind);
    assert.equal(ko.findings.length, en.findings.length, kind);
    assert.equal(ko.stats.records, en.stats.records, kind);
  }
});

test("the hierarchy is laid out parent before child", () => {
  const r = run(sample("clean", "ko"));
  const ids = r.records.map((x) => x.id);
  assert.equal(ids[0], "HB");
  assert.ok(ids.indexOf("HB-01") < ids.indexOf("HB-01-01"));
  assert.ok(ids.indexOf("HB-01-01") < ids.indexOf("HB-01-01-001"));
  const depths = r.records.filter((x) => ["HB", "HB-01", "HB-01-01", "HB-01-01-001"].includes(x.id)).map((x) => x.depth);
  assert.deepEqual(depths, [0, 1, 2, 3]);
});

test("a parent that is missing from the list becomes an orphan", () => {
  const text = [HEAD, row({}), row({ 계층: "철", 식별자: "HB-09", 상위식별자: "HB", 수량: "1건" }), row({ 식별자: "HB-09-001", 상위식별자: "HB-09" })].join("\n");
  const r = run(text);
  const orphan = r.records.find((x) => x.id === "HB-09-001");
  assert.equal(orphan.orphan, false); // its parent exists in the list
  const text2 = [HEAD, row({ 식별자: "HB-09-001", 상위식별자: "HB-99" })].join("\n");
  const r2 = run(text2);
  assert.equal(r2.records[0].orphan, true);
  assert.ok(r2.findings.some((f) => f.code === "parent_missing"));
});

test("a level skip is caught: an item hanging directly under a series", () => {
  const text = [HEAD,
    row({ 계층: "총류", 식별자: "HB", 상위식별자: "", 수량: "1계열" }),
    row({ 계층: "계열", 식별자: "HB-01", 상위식별자: "HB", 수량: "1건" }),
    row({ 계층: "건", 식별자: "HB-01-001", 상위식별자: "HB-01" }),
  ].join("\n");
  const r = run(text);
  assert.ok(r.findings.some((f) => f.code === "parent_level_skip" && f.records.includes("HB-01-001")));
  assert.equal(r.records.find((x) => x.id === "HB-01").children, 1);
});

test("a duplicate identifier is high and both rows lose the identifier signal", () => {
  const text = [HEAD, row({}), row({ 제목: "다른 문서" })].join("\n");
  const r = run(text);
  assert.ok(r.findings.some((f) => f.code === "id_dup" && f.data.n === 2));
  assert.ok(r.records.every((x) => x.axes.ident < AXES.find((a) => a.key === "ident").max));
});

test("reversed and future years are high findings", () => {
  const text = [HEAD, row({ 시작연도: "2025", 종료연도: "2021" }), row({ 식별자: "HB-2", 시작연도: "2030", 종료연도: "2030" })].join("\n");
  const r = run(text);
  assert.ok(r.findings.some((f) => f.code === "date_reverse"));
  assert.ok(r.findings.some((f) => f.code === "date_future"));
});

test("a child range outside its parent range is flagged", () => {
  const text = [HEAD,
    row({ 계층: "총류", 식별자: "HB", 상위식별자: "", 시작연도: "2020", 종료연도: "2022", 수량: "1건" }),
    row({ 식별자: "HB-01-001", 상위식별자: "HB", 시작연도: "2024", 종료연도: "2024" }),
  ].join("\n");
  const r = run(text);
  assert.ok(r.findings.some((f) => f.code === "date_outside_parent" && f.records.includes("HB-01-001")));
});

test("a blank title and a placeholder title are both high", () => {
  const text = [HEAD, row({ 제목: "" }), row({ 식별자: "HB-2", 제목: "미정" })].join("\n");
  const r = run(text);
  const codes = r.findings.map((f) => f.code);
  assert.ok(codes.includes("title_missing"));
  assert.ok(codes.includes("title_placeholder"));
});

test("copied scope across siblings is high, short scope is medium", () => {
  const same = "같은 문장을 그대로 복사해 넣은 범위와 내용입니다. 정말로.";
  const text = [HEAD,
    row({ 식별자: "HB-1", 제목: "첫째", 범위와내용: same }),
    row({ 식별자: "HB-2", 제목: "둘째", 범위와내용: same }),
    row({ 식별자: "HB-3", 제목: "셋째", 범위와내용: "자료 있음" }),
  ].join("\n");
  const r = run(text);
  assert.ok(r.findings.some((f) => f.code === "scope_copy" && f.data.n === 2));
  assert.ok(r.findings.some((f) => f.code === "scope_short" && f.records.includes("HB-3")));
});

test("an open child under a closed parent is a high access leak", () => {
  const text = [HEAD,
    row({ 계층: "총류", 식별자: "HB", 상위식별자: "", 접근조건: "비공개", 수량: "1건", 비고: "개인정보 포함, 2031년 공개예정" }),
    row({ 식별자: "HB-01-001", 상위식별자: "HB", 접근조건: "공개" }),
  ].join("\n");
  const r = run(text);
  assert.ok(r.findings.some((f) => f.code === "access_leak" && f.records.includes("HB-01-001")));
});

test("a closed row with a stated release year is accepted", () => {
  const text = [HEAD, row({ 접근조건: "비공개(2031년 공개)", 비고: "" })].join("\n");
  const r = run(text);
  assert.equal(r.findings.filter((f) => f.code === "access_closed_no_basis").length, 0);
});

test("extent that differs from the child count is medium", () => {
  const text = [HEAD,
    row({ 계층: "철", 식별자: "HB-01", 상위식별자: "", 수량: "5건" }),
    row({ 식별자: "HB-01-001", 상위식별자: "HB-01" }),
    row({ 식별자: "HB-01-002", 상위식별자: "HB-01" }),
  ].join("\n");
  const r = run(text);
  assert.ok(r.findings.some((f) => f.code === "extent_mismatch" && f.data.stated === 5 && f.data.actual === 2));
});

test("an otherwise clean four-row aid scores 100", () => {
  const text = [HEAD,
    row({ 계층: "총류", 식별자: "HB", 상위식별자: "", 제목: "한빛기록관 기록군", 생산자: "한빛기록관", 수량: "1계열", 범위와내용: "한빛기관이 생산한 기록물 전체를 묶은 총류 기술이다." }),
    row({ 계층: "계열", 식별자: "HB-01", 상위식별자: "HB", 제목: "교육 기록", 수량: "1철", 범위와내용: "기관의 교육 사업 기록을 모은 계열이다." }),
    row({ 계층: "철", 식별자: "HB-01-01", 상위식별자: "HB-01", 제목: "2024년 교육", 수량: "1건", 범위와내용: "2024년 교육의 계획과 결과를 담은 철이다." }),
    row({ 식별자: "HB-01-01-001", 상위식별자: "HB-01-01" }),
  ].join("\n");
  const r = run(text);
  if (r.findings.length) console.log(r.findings.map((f) => f.code));
  assert.equal(r.score, 100);
  assert.equal(r.findings.length, 0);
});

test("a list with no fonds is noticed", () => {
  const text = [HEAD, row({ 계층: "철", 식별자: "HB-01", 상위식별자: "", 수량: "1건" }), row({ 식별자: "HB-01-001", 상위식별자: "HB-01" })].join("\n");
  const r = run(text);
  assert.ok(r.findings.some((f) => f.code === "no_top"));
});

test("tab separated input and near-miss column names are understood", () => {
  const text = ["수준\tID\t상위\t표제\t생산자\t내용\t시작\t종료\t열람조건\t분량",
    "건\tX-1\t\t표제어\t\t내용을 적은 문장으로 스무 자를 넘기는 기술이다.\t2020\t2020\t공개\t"].join("\n");
  const t = parseTable(text);
  assert.equal(t.ok, true);
  assert.equal(t.rows[0].id, "X-1");
  assert.equal(t.rows[0].level, 3);
  assert.equal(t.rows[0].access, "공개");
});

test("level words and years are read in both languages", () => {
  assert.equal(levelRank("Fonds"), 0);
  assert.equal(levelRank("계열"), 1);
  assert.equal(levelRank("File"), 2);
  assert.equal(levelRank("건"), 3);
  assert.equal(levelRank("묶음"), null);
  assert.equal(parseYear("2024년"), 2024);
  assert.equal(parseYear("2024-05-01"), 2024);
  assert.equal(parseYear(""), null);
});

test("an empty list and a header without an id are refused", () => {
  assert.equal(analyze("").error, "empty");
  assert.equal(analyze("이름,값\n가,나").error, "header");
});

test("CSV export carries one row per record plus a header", () => {
  const r = run(sample("clean", "ko"));
  const csv = toCsv(r, "ko");
  const lines = csv.trim().split("\n");
  assert.equal(lines.length, r.records.length + 1);
  assert.ok(lines[0].startsWith("식별자,계층,제목"));
  assert.equal(toCsv(r, "en").split("\n")[0].startsWith("identifier,level,title"), true);
});

test("the penalty is the share of rows with a high finding", () => {
  const r = run(sample("bad", "ko"));
  const expect = Math.min(72, Math.round(((72 * r.stats.highRecords) / r.stats.records) * 10) / 10);
  assert.ok(Math.abs(r.stats.penalty - expect) < 0.11, `${r.stats.penalty} vs ${expect}`);
  assert.ok(r.score <= r.stats.rawScore);
});
