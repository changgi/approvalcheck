/*!
 * approval.js — 기안·검토·협조·결재의 결재선 판정 셈.
 * 화면(app.js)은 이 파일의 analyze·toCsv·AXES 만 쓴다. 서버·외부 요청 없음.
 *
 * 기준의 출처는 「행정업무의 운영 및 혁신에 관한 규정」 제10조(결재권의 위임·대리결재),
 * 같은 규정 시행령 제7조(결재 방식), 「공공기록물 관리에 관한 법률」 제19조(기록물의 생산)의
 * 결재 문서 등록 요건과 정부 전자문서 처리 지침의 결재선 항목이다.
 * 이 파일은 대장에 적힌 값만 본다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-09";

export const AXES = [
  { key: "order", ko: "단계 순서", en: "Stage order", max: 16 },
  { key: "rank", ko: "직급 상향", en: "Rank ascending", max: 16 },
  { key: "time", ko: "일시 순서", en: "Timeline", max: 14 },
  { key: "complete", ko: "결재 완결", en: "Completion", max: 14 },
  { key: "delegate", ko: "대결·후결", en: "Delegation", max: 12 },
  { key: "concur", ko: "협조", en: "Concurrence", max: 12 },
  { key: "register", ko: "등록·시행", en: "Registration", max: 8 },
  { key: "return", ko: "반려·재기안", en: "Returns", max: 8 },
];

const COLS = {
  doc: ["문서번호", "문서등록번호", "등록번호", "건번호", "doc", "docid", "document"],
  title: ["제목", "건명", "문서명", "title", "subject"],
  seq: ["순번", "결재순서", "단계순서", "차례", "seq", "step", "order"],
  stage: ["단계", "결재단계", "구분", "종류", "stage", "type", "action"],
  name: ["담당자", "성명", "결재자", "이름", "approver", "name"],
  rank: ["직위", "직급", "직책", "position", "rank", "title"],
  time: ["일시", "결재일시", "처리일시", "처리일", "date", "datetime", "time"],
  sign: ["서명", "사인", "sign", "signature"],
  result: ["처리", "결과", "의견", "판단", "result", "decision", "opinion"],
  dispatch: ["시행번호", "시행문번호", "발송번호", "dispatch", "dispatchno"],
  dispatchDate: ["시행일", "시행일자", "발송일", "dispatchdate"],
  note: ["비고", "사유", "근거", "note", "remark", "reason"],
};

const norm = (s) => String(s == null ? "" : s).replace(/\uFEFF/g, "").replace(/\s+/g, " ").trim();
const cut = (v, max) => Math.max(0, Math.min(max, Math.round(v * 10) / 10));

function splitLines(text) {
  return String(text || "").replace(/\r\n?/g, "\n").split("\n").filter((l) => l.trim() !== "");
}

function detectDelim(line) {
  const tabs = (line.match(/\t/g) || []).length;
  const commas = (line.match(/,/g) || []).length;
  return tabs > commas ? "\t" : ",";
}

export function parseCsvLine(line, delim) {
  const out = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out.map((v) => v.trim());
}

const keyOf = (h) => norm(h).toLowerCase().replace(/[\s_·]/g, "");

function mapHeader(header) {
  const map = {};
  const used = new Set();
  for (const [field, aliases] of Object.entries(COLS)) {
    const idx = header.findIndex((h, i) => !used.has(i) && aliases.includes(keyOf(h)));
    if (idx >= 0) { map[field] = idx; used.add(idx); }
  }
  return map;
}

/* ── 단계 ──────────────────────────────────────────────────── */
const ORDER = { draft: 0, review: 1, concur: 2, final: 3, return: 4 };

export function stageOf(s) {
  const v = keyOf(s);
  if (!v) return null;
  if (/(기안|상신|기초|draft|submitted)/.test(v)) return { kind: "draft", delegate: false, post: false };
  if (/(검토|review|checked)/.test(v)) return { kind: "review", delegate: false, post: false };
  if (/(협조|협의|concur|consult)/.test(v)) return { kind: "concur", delegate: false, post: false };
  if (/(반려|반송|return|reject)/.test(v)) return { kind: "return", delegate: false, post: false };
  if (/(전결|대결|후결|결재|승인|approv|final)/.test(v)) {
    return { kind: "final", delegate: /(대결|acting|delegat)/.test(v), post: /(후결|사후|ex\s*post|post-?approval|retroactive)/.test(v) };
  }
  return null;
}

export const RANK_WORDS = [
  [7, /관리관|원장|청장|장관|commissioner|minister/],
  [6, /이사관|실장|차장|executive|director\s*general/],
  [5, /부이사관|국장|deputy\s*director|division\s*chief/],
  [4, /서기관|과장|head\s*of\s*division|division\s*head|director/],
  [3, /사무관|팀장|team\s*leader|manager/],
  [2, /계장|계장급|주임|senior/],
  [1, /주무관|주사|대리|사원|staff|assistant/],
];

export function rankOf(s) {
  const v = keyOf(s);
  if (!v) return null;
  for (const [n, re] of RANK_WORDS) if (re.test(v)) return n;
  return null;
}

export function parseDateTime(s) {
  const m = String(s || "").match(/(\d{4})\s*[.\-/년]\s*(\d{1,2})\s*[.\-/월]\s*(\d{1,2})\s*일?(?:[\sT]*(\d{1,2}):(\d{2}))?/);
  if (!m) return null;
  const [y, mo, da, h, mi] = [Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4] || 0), Number(m[5] || 0)];
  if (mo < 1 || mo > 12 || da < 1 || da > 31 || h > 23 || mi > 59) return null;
  const d = new Date(Date.UTC(y, mo - 1, da, h, mi));
  if (d.getUTCFullYear() !== y || d.getUTCMonth() !== mo - 1 || d.getUTCDate() !== da) return null;
  return d.getTime();
}

const EMPTY_SIGN = new Set(["", "-", "—", "x", "X", "미서명", "없음", "n/a", "N/A", "해당없음"]);
const signed = (v) => !EMPTY_SIGN.has(norm(v));

const RESULT_OK = /(승인|가결|동의|찬성|approve|approved|agreed|ok)/i;
const RESULT_NO = /(반려|부결|거부|반대|reject|rejected|denied)/i;
const HAS_RESULT = (v) => Boolean(norm(v)) && !/^(-|—|없음|미정|n\/?a)$/i.test(norm(v));
const REASON = /(사유|부재|출장|휴가|대리|대결|질병|교육|reason|absent|leave|business trip|trip|acting|delegat)/i;
const POST_FOLLOW = /(사후|추인|후결\s*(승인|결재)|ratif|ex\s*post|post-?approval|retroactive)/i;

function parseTable(text) {
  const lines = splitLines(text);
  if (!lines.length) return { ok: false, error: "empty" };
  const delim = detectDelim(lines[0]);
  const header = parseCsvLine(lines[0], delim);
  const map = mapHeader(header);
  if (map.doc === undefined) return { ok: false, error: "header" };
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i], delim);
    if (cells.every((c) => c === "")) continue;
    const pick = (k) => (map[k] === undefined ? "" : norm(cells[map[k]]));
    rows.push({
      i: rows.length + 1,
      line: i + 1,
      doc: pick("doc"),
      title: pick("title"),
      seqRaw: pick("seq"),
      seq: /^\d+$/.test(pick("seq")) ? Number(pick("seq")) : null,
      stageRaw: pick("stage"),
      stage: stageOf(pick("stage")),
      name: pick("name"),
      rankRaw: pick("rank"),
      rank: rankOf(pick("rank")),
      timeRaw: pick("time"),
      time: parseDateTime(pick("time")),
      sign: pick("sign"),
      result: pick("result"),
      dispatch: pick("dispatch"),
      dispatchRaw: pick("dispatchDate"),
      dispatchDate: parseDateTime(pick("dispatchDate")),
      note: pick("note"),
    });
  }
  return { ok: true, rows, header, map, has: { stage: map.stage !== undefined, rank: map.rank !== undefined, sign: map.sign !== undefined } };
}

/* ── 판정 ──────────────────────────────────────────────────── */
export function analyze(text, opts = {}) {
  const parsed = parseTable(text);
  if (parsed.ok === false) return parsed;
  const rows = parsed.rows;
  if (!rows.length) return { ok: false, error: "empty" };

  const today = (() => {
    const t = Date.parse(opts.today || "2026-12-09T23:59:59+09:00");
    return Number.isFinite(t) ? t : Date.parse("2026-12-09T23:59:59+09:00");
  })();

  const groups = new Map();
  for (const r of rows) {
    if (!groups.has(r.doc)) groups.set(r.doc, []);
    groups.get(r.doc).push(r);
  }

  const findings = [];
  const add = (code, severity, docs, data = {}) => findings.push({ code, severity, records: [...new Set(docs)], data });

  const dispatchNumbers = new Map();
  for (const r of rows) {
    if (r.dispatch) dispatchNumbers.set(r.dispatch, (dispatchNumbers.get(r.dispatch) || 0) + 1);
  }

  const documents = [];
  for (const [doc, list] of groups) {
    const ordered = [...list].sort((a, b) => {
      if (a.seq !== null && b.seq !== null) return a.seq - b.seq || a.i - b.i;
      return a.i - b.i;
    });
    const n = ordered.length;
    const stages = ordered.map((r) => (r.stage ? r.stage.kind : null));
    const finals = ordered.filter((r) => r.stage && r.stage.kind === "final");
    const drafts = ordered.filter((r) => r.stage && r.stage.kind === "draft");
    const concurs = ordered.filter((r) => r.stage && r.stage.kind === "concur");
    const returns = ordered.filter((r) => r.stage && r.stage.kind === "return");
    const final = finals.length ? finals[finals.length - 1] : null;
    const lastIdx = ordered.length - 1;
    const finalIdx = final ? ordered.indexOf(final) : -1;
    const dispatchRow = [...ordered].reverse().find((r) => r.dispatch) || null;
    const dispatchDate = (() => {
      const own = [...ordered].reverse().find((r) => r.dispatchDate);
      if (own) return own.dispatchDate;
      return null;
    })();

    const endedByReturn = returns.length > 0 && ordered[lastIdx]?.stage?.kind === "return";
    const bad = { order: 0, rank: 0, time: 0, complete: 0, delegate: 0, concur: 0, register: 0, return: 0 };
    const checks = { order: 0, rank: 0, time: 0, complete: 0, delegate: 0, concur: 0, register: 0, return: 0 };
    const tally = (key, pass) => { checks[key]++; if (!pass) bad[key]++; };

    /* 단계 순서 */
    tally("order", stages[0] === "draft");
    if (stages[0] !== "draft") add("stage_first", "high", [doc], { first: ordered[0]?.stageRaw || "—", line: ordered[0]?.line });
    tally("order", drafts.length === 1);
    if (drafts.length === 0) add("stage_missing_draft", "high", [doc], {});
    else if (drafts.length > 1) add("stage_multi_draft", "high", [doc], { n: drafts.length });
    tally("order", finals.length === 1 || (endedByReturn && finals.length === 0));
    if (finals.length > 1) add("stage_multi_final", "high", [doc], { n: finals.length, where: finals.map((r) => r.line) });
    const afterFinal = ordered.some((r, i) => finalIdx >= 0 && i > finalIdx && r.stage && !["return"].includes(r.stage.kind));
    tally("order", !afterFinal);
    if (afterFinal) add("stage_after_final", "high", [doc], { line: ordered[finalIdx + 1]?.line });
    const unknown = ordered.filter((r) => !r.stage);
    tally("order", unknown.length === 0);
    if (unknown.length) add("stage_unknown", "high", [doc], { n: unknown.length, value: unknown[0].stageRaw, line: unknown[0].line });

    /* 직급 상향 */
    let rankMissing = 0;
    let rankDrop = 0;
    let prev = null;
    for (const r of ordered) {
      if (r.rank === null) { rankMissing++; continue; }
      const skip = r.stage && (r.stage.delegate || r.stage.post);
      if (prev !== null && !skip && r.rank < prev) {
        rankDrop++;
        add("rank_drop", "high", [doc], { at: r.line, prev, now: r.rank, name: r.name, rank: r.rankRaw });
      }
      prev = r.rank;
    }
    tally("rank", rankMissing === 0);
    if (rankMissing) add("rank_missing", "med", [doc], { n: rankMissing });
    tally("rank", rankDrop === 0);
    const draftRank = drafts[0]?.rank ?? null;
    const finalRank = final?.rank ?? null;
    tally("rank", !(draftRank !== null && finalRank !== null && finalRank < draftRank) || Boolean(final?.stage?.delegate || final?.stage?.post));

    /* 일시 */
    let timeMissing = 0;
    let timeBad = 0;
    let reverse = 0;
    let future = 0;
    ordered.forEach((r, idx) => {
      if (r.time === null) { timeMissing++; timeBad++; return; }
      if (r.time > today) { future++; timeBad++; }
      if (idx > 0 && ordered[idx - 1].time !== null && r.time < ordered[idx - 1].time) { reverse++; timeBad++; }
    });
    tally("time", timeMissing === 0);
    if (timeMissing) add("time_missing", "low", [doc], { n: timeMissing, lines: ordered.filter((r) => r.time === null).map((r) => r.line) });
    if (ordered.some((r) => r.timeRaw && r.time === null)) add("time_unparsable", "med", [doc], { value: ordered.find((r) => r.timeRaw && r.time === null)?.timeRaw });
    tally("time", timeBad === 0);
    if (reverse) add("time_reverse", "high", [doc], { n: reverse, line: ordered.find((r, i) => i > 0 && r.time !== null && ordered[i - 1].time !== null && r.time < ordered[i - 1].time)?.line });
    if (future) add("time_future", "high", [doc], { n: future, sample: ordered.find((r) => r.time !== null && r.time > today)?.timeRaw });

    /* 결재 완결 */
    tally("complete", Boolean(final) || endedByReturn);
    if (!final && !endedByReturn) add("final_missing", "high", [doc], {});
    tally("complete", final ? signed(final.sign) : true);
    if (final && !signed(final.sign)) add("sign_missing", "high", [doc], { line: final.line, name: final.name });
    const nameless = ordered.filter((r) => !r.name);
    tally("complete", nameless.length === 0);
    if (nameless.length) add("approver_missing", "high", [doc], { n: nameless.length, lines: nameless.map((r) => r.line) });
    tally("complete", final ? HAS_RESULT(final.result) && RESULT_OK.test(final.result || "") : true);
    if (final && !HAS_RESULT(final.result)) add("result_missing", "high", [doc], { line: final.line });
    else if (final && !RESULT_OK.test(final.result || "") && !RESULT_NO.test(final.result || "")) add("result_unknown", "med", [doc], { value: final.result });

    /* 대결·후결 */
    const deleg = ordered.filter((r) => r.stage && r.stage.delegate);
    const posts = ordered.filter((r) => r.stage && r.stage.post);
    if (!deleg.length && !posts.length) {
      checks.delegate += 3;
    } else {
      for (const r of deleg) {
        tally("delegate", REASON.test(r.note || ""));
        if (!REASON.test(r.note || "")) add("delegate_no_reason", "high", [doc], { line: r.line, name: r.name });
        tally("delegate", Boolean(r.name));
        if (!r.name) add("delegate_no_name", "med", [doc], { line: r.line });
      }
      for (const r of posts) {
        const idx = ordered.indexOf(r);
        const later = ordered.slice(idx + 1).some((x) => RESULT_OK.test(x.result || "") || POST_FOLLOW.test(x.note || ""));
        const follow = later || POST_FOLLOW.test(r.note || "");
        tally("delegate", follow);
        if (!follow) add("post_no_followup", "high", [doc], { line: r.line, name: r.name });
      }
    }

    /* 협조 */
    if (!concurs.length) {
      checks.concur += 3;
    } else {
      for (const r of concurs) {
        tally("concur", HAS_RESULT(r.result));
        if (!HAS_RESULT(r.result)) add("concur_no_response", "med", [doc], { line: r.line, name: r.name });
        tally("concur", Boolean(r.name));
        if (!r.name) add("concur_no_name", "med", [doc], { line: r.line });
        const idx = ordered.indexOf(r);
        const rejected = RESULT_NO.test(r.result || "");
        const laterApproved = ordered.slice(idx + 1).some((x) => x.stage && x.stage.kind === "final" && RESULT_OK.test(x.result || ""));
        tally("concur", !(rejected && laterApproved));
        if (rejected && laterApproved) add("concur_rejected_proceeded", "high", [doc], { line: r.line, name: r.name, value: r.result });
      }
    }

    /* 등록·시행 */
    tally("register", Boolean(doc) && /[0-9]/.test(doc) && !/\s/.test(doc));
    if (!doc || !/[0-9]/.test(doc) || /\s/.test(doc)) add("docnum_format", "med", [doc], { value: doc });
    tally("register", Boolean(dispatchRow) || endedByReturn);
    if (!dispatchRow && !endedByReturn) add("dispatch_missing", "med", [doc], {});
    const dayOf = (ms) => Math.floor((ms + 9 * 3600 * 1000) / 86400000);
    const dispatchOk = endedByReturn ? true : Boolean(dispatchRow) && Boolean(dispatchDate) && Boolean(final) && dayOf(dispatchDate) >= dayOf(final.time);
    tally("register", dispatchOk);
    if (dispatchRow && dispatchDate && final && dayOf(dispatchDate) < dayOf(final.time)) {
      add("dispatch_before_final", "high", [doc], { dispatch: dispatchRow.dispatch, date: dispatchRow.dispatchRaw, final: final.timeRaw });
    }
    const dupDispatch = dispatchRow && (dispatchNumbers.get(dispatchRow.dispatch) || 0) > 1;
    tally("register", !dupDispatch);
    if (dupDispatch) add("dispatch_dup", "high", [doc], { value: dispatchRow.dispatch, n: dispatchNumbers.get(dispatchRow.dispatch) });

    /* 반려·재기안 */
    if (!returns.length) {
      checks.return += 2;
    } else {
      for (const r of returns) {
        tally("return", Boolean(norm(r.note)) || RESULT_NO.test(r.result || ""));
        if (!norm(r.note)) add("return_no_reason", "high", [doc], { line: r.line, name: r.name });
        const idx = ordered.indexOf(r);
        const laterFinal = ordered.slice(idx + 1).some((x) => x.stage && x.stage.kind === "final" && RESULT_OK.test(x.result || ""));
        const redraft = ordered.slice(idx + 1).some((x) => x.stage && x.stage.kind === "draft");
        tally("return", !laterFinal || redraft);
        if (laterFinal && !redraft) add("return_then_approved", "high", [doc], { line: r.line });
      }
    }

    const axes = {};
    for (const a of AXES) axes[a.key] = cut(a.max * (1 - bad[a.key] / Math.max(1, checks[a.key])), a.max);

    documents.push({
      id: doc,
      title: (list.find((r) => r.title) || {}).title || doc,
      rows: n,
      steps: ordered.map((r) => ({ stage: r.stage ? r.stage.kind : "unknown", raw: r.stageRaw, name: r.name, rank: r.rankRaw, delegate: Boolean(r.stage?.delegate), post: Boolean(r.stage?.post), time: r.timeRaw, result: r.result, sign: signed(r.sign) })),
      finalName: final?.name || "",
      finalRank: final?.rankRaw || "",
      finalAt: final?.timeRaw || "",
      dispatch: dispatchRow?.dispatch || "",
      pending: !final && !endedByReturn,
      endedByReturn,
      delegated: Boolean(deleg.length || posts.length),
      returned: returns.length,
      score: cut(Object.values(axes).reduce((x, y) => x + y, 0), 100),
      axes,
    });
  }

  for (const d of documents) {
    d.high = findings.some((f) => f.severity === "high" && f.records.includes(d.id));
    d.med = findings.some((f) => f.severity === "med" && f.records.includes(d.id));
  }

  const average = (key) => cut(documents.reduce((a, d) => a + d.axes[key], 0) / documents.length, 100);
  const axes = {};
  for (const a of AXES) axes[a.key] = average(a.key);

  const rawScore = cut(Object.values(axes).reduce((a, b) => a + b, 0), 100);
  const highDocuments = new Set(findings.filter((f) => f.severity === "high").flatMap((f) => f.records)).size;
  const penalty = cut(72 * (highDocuments / documents.length), 72);
  const score = cut(Math.max(0, rawScore - penalty), 100);
  const grade = score >= 90 ? "A" : score >= 80 ? "B" : score >= 70 ? "C" : score >= 60 ? "D" : "F";
  const band = score >= 90 && findings.every((f) => f.severity !== "high") ? "ready" : score >= 75 ? "partial" : "poor";

  const stats = {
    documents: documents.length,
    rows: rows.length,
    pending: documents.filter((d) => d.pending).length,
    delegated: documents.filter((d) => d.delegated).length,
    returned: documents.filter((d) => d.returned).length,
    dispatched: documents.filter((d) => d.dispatch).length,
    rawScore,
    highDocuments,
    penalty,
    highCount: findings.filter((f) => f.severity === "high").length,
    medCount: findings.filter((f) => f.severity === "med").length,
    lowCount: findings.filter((f) => f.severity === "low").length,
    avgDocument: cut(documents.reduce((a, d) => a + d.score, 0) / documents.length, 100),
    worst: documents.reduce((a, d) => (d.score < (a?.score ?? 101) ? d : a), null),
  };

  return { ok: true, score, grade, band, axes, findings, documents, stats, ruleDate: RULE_DATE, version: VERSION, has: parsed.has };
}

/* ── 내보내기 ──────────────────────────────────────────────── */
export function toCsv(r, lang = "ko") {
  const head = lang === "en"
    ? ["document", "title", "steps", "final approver", "final rank", "final at", "dispatch", "score", "verdict"]
    : ["문서번호", "제목", "단계", "최종 결재자", "직위", "최종 일시", "시행번호", "점수", "판정"];
  const rows = r.documents.map((d) => [
    d.id, d.title, d.rows, d.finalName, d.finalRank, d.finalAt, d.dispatch,
    d.score.toFixed(1), d.pending ? (lang === "en" ? "pending" : "미결") : d.score >= 90 ? (lang === "en" ? "ok" : "정상") : (lang === "en" ? "check" : "확인"),
  ]);
  const esc = (v) => {
    const s = String(v == null ? "" : v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [head, ...rows].map((r2) => r2.map(esc).join(",")).join("\n") + "\n";
}
