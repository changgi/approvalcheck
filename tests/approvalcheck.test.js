import test from "node:test";
import assert from "node:assert/strict";
import { analyze, parseDateTime, stageOf, rankOf, toCsv, AXES } from "../assets/approval.js";
import { sample } from "../data/samples.js";

const run = (text) => analyze(text, { today: "2026-12-09T23:59:59+09:00" });

const HEAD = "문서번호,제목,순번,단계,담당자,직위,일시,서명,처리,시행번호,시행일,비 note".replace("비 note", "비고");
const R = (o = {}) => {
  const m = { doc: "DOC-1", title: "문서", seq: "1", stage: "기안", name: "김서연", rank: "주무관", time: "2026-12-01 09:00", sign: "서명", result: "기안", dispatch: "", ddate: "", note: "", ...o };
  return [m.doc, m.title, m.seq, m.stage, m.name, m.rank, m.time, m.sign, m.result, m.dispatch, m.ddate, m.note].join(",");
};

test("the flawed ledger is poor and names each broken line", () => {
  const r = run(sample("bad", "ko"));
  assert.equal(r.ok, true);
  assert.ok(r.score < 40, `score ${r.score}`);
  assert.equal(r.grade, "F");
  assert.equal(r.band, "poor");
  assert.equal(r.stats.documents, 13);
  assert.equal(r.stats.rows, 37);
  assert.equal(r.stats.pending, 1);
  assert.equal(r.stats.delegated, 2);
  assert.equal(r.stats.returned, 1);
  const codes = r.findings.map((f) => f.code);
  for (const c of ["stage_first", "stage_multi_final", "rank_drop", "time_future", "final_missing", "sign_missing", "result_missing", "delegate_no_reason", "post_no_followup", "concur_no_response", "concur_rejected_proceeded", "docnum_format", "dispatch_missing", "dispatch_before_final", "dispatch_dup", "return_no_reason"]) {
    assert.ok(codes.includes(c), c);
  }
});

test("an orderly ledger scores 100 and leaves no finding", () => {
  const r = run(sample("clean", "ko"));
  assert.equal(r.score, 100);
  assert.equal(r.grade, "A");
  assert.equal(r.findings.length, 0);
  assert.equal(r.band, "ready");
  assert.equal(r.stats.documents, 6);
  assert.equal(r.stats.pending, 0);
  assert.equal(r.stats.returned, 1);
});

test("Korean and English editions of each sample agree", () => {
  for (const kind of ["bad", "clean"]) {
    const ko = run(sample(kind, "ko"));
    const en = run(sample(kind, "en"));
    assert.equal(ko.score, en.score, kind);
    assert.deepEqual(ko.axes, en.axes, kind);
    assert.equal(ko.findings.length, en.findings.length, kind);
    assert.deepEqual(ko.findings.map((f) => f.code).sort(), en.findings.map((f) => f.code).sort(), kind);
  }
});

test("a ledger that starts with review is caught", () => {
  const text = [HEAD,
    R({ seq: "1", stage: "검토", rank: "팀장" }),
    R({ seq: "2", stage: "기안" }),
    R({ seq: "3", stage: "결재", rank: "과장", dispatch: "D-1", ddate: "2026-12-02" }),
  ].join("\n");
  const r = run(text);
  assert.ok(r.findings.some((f) => f.code === "stage_first"));
});

test("two approvals are caught", () => {
  const text = [HEAD,
    R({}),
    R({ seq: "2", stage: "결재", rank: "과장", dispatch: "D-1", ddate: "2026-12-02" }),
    R({ seq: "3", stage: "결재", rank: "서기관", dispatch: "", ddate: "" }),
  ].join("\n");
  const r = run(text);
  assert.ok(r.findings.some((f) => f.code === "stage_multi_final" && f.data.n === 2));
});

test("a rank drop is high, but an acting approval may be lower", () => {
  const drop = [HEAD, R({}), R({ seq: "2", stage: "검토", rank: "팀장" }), R({ seq: "3", stage: "결재", rank: "주무관", dispatch: "D-1", ddate: "2026-12-02" })].join("\n");
  assert.ok(run(drop).findings.some((f) => f.code === "rank_drop"));
  const acting = [HEAD, R({}), R({ seq: "2", stage: "검토", rank: "팀장" }), R({ seq: "3", stage: "대결", rank: "주무관", note: "과장 출장으로 대결", dispatch: "D-1", ddate: "2026-12-02" })].join("\n");
  const r2 = run(acting);
  assert.equal(r2.findings.filter((f) => f.code === "rank_drop").length, 0);
});

test("a future or reversed time is high", () => {
  const text = [HEAD, R({}), R({ seq: "2", stage: "검토", rank: "팀장", time: "2027-01-01 09:00" }), R({ seq: "3", stage: "결재", rank: "과장", time: "2026-11-30 09:00", dispatch: "D-1", ddate: "2026-12-02" })].join("\n");
  const r = run(text);
  assert.ok(r.findings.some((f) => f.code === "time_future"));
  assert.ok(r.findings.some((f) => f.code === "time_reverse"));
});

test("a document with no approval is pending", () => {
  const text = [HEAD, R({}), R({ seq: "2", stage: "검토", rank: "팀장" })].join("\n");
  const r = run(text);
  assert.ok(r.findings.some((f) => f.code === "final_missing"));
  assert.equal(r.documents[0].pending, true);
});

test("an unsigned approval and a blank decision are high", () => {
  const text = [HEAD, R({}), R({ seq: "2", stage: "결재", rank: "과장", sign: "", result: "", dispatch: "D-1", ddate: "2026-12-01" })].join("\n");
  const r = run(text);
  const codes = r.findings.map((f) => f.code);
  assert.ok(codes.includes("sign_missing"));
  assert.ok(codes.includes("result_missing"));
});

test("an acting approval without a reason is high", () => {
  const text = [HEAD, R({}), R({ seq: "2", stage: "대결", rank: "과장", dispatch: "D-1", ddate: "2026-12-02" })].join("\n");
  assert.ok(run(text).findings.some((f) => f.code === "delegate_no_reason"));
});

test("a post-approval needs a later record", () => {
  const no = [HEAD, R({}), R({ seq: "2", stage: "후결", rank: "과장", dispatch: "D-1", ddate: "2026-12-02" })].join("\n");
  assert.ok(run(no).findings.some((f) => f.code === "post_no_followup"));
  const yes = [HEAD, R({}), R({ seq: "2", stage: "후결", rank: "과장", note: "사후 승인 2026-12-03", dispatch: "D-1", ddate: "2026-12-03" })].join("\n");
  assert.equal(run(yes).findings.filter((f) => f.code === "post_no_followup").length, 0);
});

test("a rejected concurrence followed by approval is high", () => {
  const text = [HEAD, R({}), R({ seq: "2", stage: "협조", rank: "사무관", result: "반려" }), R({ seq: "3", stage: "결재", rank: "과장", result: "승인", dispatch: "D-1", ddate: "2026-12-02" })].join("\n");
  assert.ok(run(text).findings.some((f) => f.code === "concur_rejected_proceeded"));
});

test("a dispatch date before the approval day is high; the same day is not", () => {
  const before = [HEAD, R({}), R({ seq: "2", stage: "결재", rank: "과장", time: "2026-12-03 10:00", dispatch: "D-9", ddate: "2026-12-02" })].join("\n");
  assert.ok(run(before).findings.some((f) => f.code === "dispatch_before_final"));
  const same = [HEAD, R({}), R({ seq: "2", stage: "결재", rank: "과장", time: "2026-12-03 10:00", dispatch: "D-9", ddate: "2026-12-03" })].join("\n");
  assert.equal(run(same).findings.filter((f) => f.code === "dispatch_before_final").length, 0);
});

test("a duplicate dispatch number is high", () => {
  const text = [HEAD,
    R({ doc: "DOC-1" }), R({ doc: "DOC-1", seq: "2", stage: "결재", rank: "과장", dispatch: "D-7", ddate: "2026-12-01" }),
    R({ doc: "DOC-2" }), R({ doc: "DOC-2", seq: "2", stage: "결재", rank: "과장", dispatch: "D-7", ddate: "2026-12-01" }),
  ].join("\n");
  const r = run(text);
  assert.ok(r.findings.some((f) => f.code === "dispatch_dup" && f.data.n === 2));
});

test("a return with a reason ends the document without failure", () => {
  const text = [HEAD, R({}), R({ seq: "2", stage: "반려", rank: "과장", result: "반려", note: "예산 근거 부족" })].join("\n");
  const r = run(text);
  assert.equal(r.findings.length, 0);
  assert.equal(r.documents[0].pending, false);
  assert.equal(r.documents[0].returned, 1);
});

test("a return with no reason is high", () => {
  const text = [HEAD, R({}), R({ seq: "2", stage: "반려", rank: "과장", result: "반려" })].join("\n");
  assert.ok(run(text).findings.some((f) => f.code === "return_no_reason"));
});

test("a document number without a serial is noticed", () => {
  const text = [HEAD, R({ doc: "가안" }), R({ doc: "가안", seq: "2", stage: "결재", rank: "과장", dispatch: "D-1", ddate: "2026-12-01" })].join("\n");
  assert.ok(run(text).findings.some((f) => f.code === "docnum_format"));
});

test("stages, ranks and times are read in both languages", () => {
  assert.equal(stageOf("기안").kind, "draft");
  assert.equal(stageOf("Draft").kind, "draft");
  assert.equal(stageOf("Concurrence").kind, "concur");
  assert.equal(stageOf("Returned").kind, "return");
  assert.equal(stageOf("Acting approval").delegate, true);
  assert.equal(stageOf("Post-approval").post, true);
  assert.equal(rankOf("주무관"), 1);
  assert.equal(rankOf("Division head"), 4);
  assert.equal(rankOf("Deputy director"), 5);
  assert.equal(parseDateTime("2026-12-09 14:30"), Date.UTC(2026, 11, 9, 14, 30));
});

test("an empty ledger and a header without a document number are refused", () => {
  assert.equal(analyze("").error, "empty");
  assert.equal(analyze("이름,값\n가,나").error, "header");
});

test("CSV export carries one row per document plus a header", () => {
  const r = run(sample("clean", "ko"));
  const csv = toCsv(r, "ko");
  assert.equal(csv.trim().split("\n").length, r.documents.length + 1);
  assert.ok(csv.startsWith("문서번호,제목"));
  assert.ok(toCsv(r, "en").startsWith("document,title"));
});

test("the penalty is the share of documents with a high finding", () => {
  const r = run(sample("bad", "ko"));
  const expect = Math.min(72, Math.round(((72 * r.stats.highDocuments) / r.stats.documents) * 10) / 10);
  assert.ok(Math.abs(r.stats.penalty - expect) < 0.11, `${r.stats.penalty} vs ${expect}`);
});
