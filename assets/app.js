/*!
 * app.js — Approvalcheck 화면. 셈은 approval.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import { analyze, toCsv, AXES, VERSION, RULE_DATE } from "./approval.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");

let state = null;
let filter = "all";

const d1 = (v) => Number(v).toFixed(1);

const STAGE = {
  ko: { draft: "기안", review: "검토", concur: "협조", final: "결재", delegate: "대결", post: "후결", return: "반려", unknown: "?" },
  en: { draft: "Draft", review: "Review", concur: "Concur", final: "Approval", delegate: "Acting", post: "Post", return: "Returned", unknown: "?" },
};
const stageLabel = (s) => STAGE[EN ? "en" : "ko"][s] || s;

const T = {
  ko: {
    ready: (s) => `문서 ${NF.format(s.stats.documents)}건 · 단계 ${NF.format(s.stats.rows)}건 · 규칙 ${s.ruleDate}`,
    empty: "대장을 기다리는 중입니다.",
    noDoc: "판정할 대장이 없습니다.",
    badHeader: "머리글에서 문서번호 열을 찾지 못했습니다. 첫 줄에 열 이름을 적어 주세요.",
    emptyTable: "대장에 읽을 행이 없습니다.",
    scoreNote: (v) => `규칙 ${v}`,
    axesNote: (p) => `통과율 평균 ${d1(p)}`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "지적한 자리가 없습니다. 남은 것은 서명 원본과 실제 발송 기록을 확인하는 몫입니다.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.ko }), {}),
    code: {
      stage_first: { title: () => "기안이 첫 단계가 아닙니다", text: (d) => `${d.line}행이 “${d.first}”로 시작합니다. 결재선은 기안에서 출발해야 합니다.` },
      stage_missing_draft: { title: () => "기안이 없습니다", text: () => "누가 올린 문서인지 남아 있지 않습니다. 기안 단계를 넣으세요." },
      stage_multi_draft: { title: () => "기안이 두 번 있습니다", text: (d) => `${NF.format(d.n)}개의 기안 단계가 있습니다. 재기안이라면 반려 기록 뒤에 두어야 합니다.` },
      stage_after_final: { title: () => "결재 뒤에 단계가 더 있습니다", text: (d) => `${d.line}행이 마지막 결재 뒤에 붙어 있습니다. 결재선은 결재에서 끝나야 합니다.` },
      stage_multi_final: { title: () => "결재가 두 번 있습니다", text: (d) => `${NF.format(d.n)}개의 결재 단계(행 ${(d.where || []).join(", ")})가 있습니다. 어느 쪽이 실제 결재인지 가려야 합니다.` },
      stage_unknown: { title: () => "단계를 알아보지 못했습니다", text: (d) => `“${d.value}” — 기안·검토·협조·결재·대결·후결·반려 가운데 하나로 적어 주세요.` },
      rank_missing: { title: () => "직위가 비었습니다", text: (d) => `${NF.format(d.n)}개 단계에 직위가 없습니다. 직위가 없으면 결재선의 높낮이를 확인할 수 없습니다.` },
      rank_drop: { title: () => "직위가 내려갔습니다", text: (d) => `${d.at}행에서 “${d.rank}”(${d.prev} → ${d.now})로 내려갑니다. 대결이 아니라면 결재선이 뒤집힌 것입니다.` },
      time_missing: { title: () => "일시가 비었습니다", text: (d) => `${NF.format(d.n)}개 단계(행 ${(d.lines || []).join(", ")})에 일시가 없습니다.` },
      time_unparsable: { title: () => "일시를 읽지 못했습니다", text: (d) => `“${d.value}” — 2026-12-09 14:30 형식으로 적어 주세요.` },
      time_reverse: { title: () => "일시가 순번을 거스릅니다", text: (d) => `${NF.format(d.n)}곳(행 ${d.line})에서 다음 단계가 앞 단계보다 이릅니다.` },
      time_future: { title: () => "일시가 미래입니다", text: (d) => `${NF.format(d.n)}건: ${d.sample || "—"}. 오늘 이후 일시는 대장에 올 수 없습니다.` },
      final_missing: { title: () => "결재가 없습니다", text: () => "기안과 검토까지만 있고 결재 단계가 없습니다. 이 문서는 아직 효력이 없습니다." },
      sign_missing: { title: () => "결재자 서명이 없습니다", text: (d) => `${d.line}행 “${d.name || "—"}”의 서명란이 비어 있습니다.` },
      approver_missing: { title: () => "담당자가 비었습니다", text: (d) => `${NF.format(d.n)}개 단계(행 ${(d.lines || []).join(", ")})에 담당자가 없습니다.` },
      result_missing: { title: () => "결재 결과가 없습니다", text: (d) => `${d.line}행 결재에 승인·반려 같은 결과가 적혀 있지 않습니다.` },
      result_unknown: { title: () => "결과를 알아보지 못했습니다", text: (d) => `“${d.value}” — 승인·반려·보류 가운데 하나로 적어 주세요.` },
      delegate_no_reason: { title: () => "대결인데 사유가 없습니다", text: (d) => `${d.line}행 “${d.name || "—"}”가 대결했지만 비고에 사유가 없습니다.` },
      delegate_no_name: { title: () => "대결자가 비었습니다", text: (d) => `${d.line}행에 대결한 사람의 이름이 없습니다.` },
      post_no_followup: { title: () => "후결 뒤 사후 기록이 없습니다", text: (d) => `${d.line}행 “${d.name || "—"}”가 후결했지만 사후 승인 기록이 없습니다.` },
      concur_no_response: { title: () => "협조 응답이 없습니다", text: (d) => `${d.line}행 “${d.name || "—"}”의 협조 결과가 비어 있습니다. 동의·의견·보류 가운데 하나를 남기세요.` },
      concur_no_name: { title: () => "협조 담당자가 비었습니다", text: (d) => `${d.line}행에 협조한 사람이 없습니다.` },
      concur_rejected_proceeded: { title: () => "협조가 반려됐는데 결재로 갔습니다", text: (d) => `${d.line}행 “${d.name || "—"}”가 “${d.value}”했지만 뒤에 결재가 있습니다. 반려 사유를 풀었는지 확인해야 합니다.` },
      docnum_format: { title: () => "문서번호 형식이 아닙니다", text: (d) => `“${d.value}” — 연도와 일련번호가 든 문서번호를 적어 주세요.` },
      dispatch_missing: { title: () => "시행번호가 없습니다", text: () => "결재는 났지만 시행번호가 없습니다. 세상으로 나간 기록이 남지 않습니다." },
      dispatch_before_final: { title: () => "시행일이 결재일보다 앞섭니다", text: (d) => `시행 ${d.date}, 결재 ${d.final}. 결재 전에 나간 문서가 됩니다.` },
      dispatch_dup: { title: () => "같은 시행번호가 두 번 있습니다", text: (d) => `“${d.value}”가 ${NF.format(d.n)}개 문서에 붙어 있습니다.` },
      return_no_reason: { title: () => "반려 사유가 없습니다", text: (d) => `${d.line}행 “${d.name || "—"}”가 반려했지만 비고에 사유가 없습니다.` },
      return_then_approved: { title: () => "반려 뒤 재기안 없이 결재됐습니다", text: (d) => `${d.line}행 반려 뒤에 새 기안 없이 결재가 있습니다.` },
    },
    penaltyNote: (d) => `감점 −${d1(d.penalty)}점 · 높은 지적이 있는 문서 ${NF.format(d.highDocuments)}/${NF.format(d.documents)}건`,
    fixLost: (v) => `−${d1(v)}점`,
    fixEmpty: "잃은 점수가 없습니다. 남은 것은 서명 원본과 실제 발송 기록을 확인하는 몫입니다.",
    fixNote: (n) => `${NF.format(n)}건 확인`,
    next: {
      order: "기안이 첫 단계인지 확인하고, 결재를 하나로 정리해 결재선을 끝냅니다.",
      rank: "직위를 적고, 결재선이 올라가는지 확인합니다. 대결이면 사유를 남깁니다.",
      time: "일시를 한 형식(2026-12-09 14:30)으로 적고, 순번과 시각의 순서를 견줍니다.",
      complete: "모든 단계에 담당자와 서명을 받고, 마지막 결재에 승인 결과를 적습니다.",
      delegate: "대결에는 사유와 대결자를, 후결에는 사후 승인 기록과 날짜를 남깁니다.",
      concur: "협조 단계에 응답을 남기고, 반려한 협조를 지나 결재하려면 사유를 먼저 풉니다.",
      register: "문서번호를 형식에 맞게 적고, 결재 뒤에 시행번호와 시행일을 붙입니다.",
      return: "반려 사유를 적고, 다시 올릴 때는 새 기안을 세웁니다.",
    },
    chartNote: (n) => `${NF.format(n)}문서`,
    flowNote: (n) => `${NF.format(n)}문서`,
    tableNote: (n) => `${NF.format(n)}문서`,
    tableHint: (n) => (n ? `${NF.format(n)}문서를 보여 줍니다. ‘미결’은 결재 단계가 없는 문서, ‘확인’은 점수가 90 미만인 문서입니다.` : "—"),
    verdict: { ok: "정상", check: "확인", pending: "미결" },
    band: {
      ready: "그대로 넘겨도 되는 대장 — 남은 것은 서명 원본 확인",
      partial: "이을 선이 있는 대장 — 높은 지적부터",
      poor: "책임을 말할 수 없는 대장 — 결재선과 결과부터",
    },
    headers: { doc: "문서번호", title: "제목", steps: "단계", final: "최종 결재자", rank: "직위", at: "최종 일시", dispatch: "시행번호", score: "점수", verdict: "판정" },
    report: (r) => {
      const lost = AXES.map((s) => ({ k: s.key, lost: s.max - r.axes[s.key] })).filter((x) => x.lost > 0.05).sort((a, b) => b.lost - a.lost);
      return [
        `문서 ${NF.format(r.stats.documents)}건의 결재 단계 ${NF.format(r.stats.rows)}건을 여덟 신호, 규칙 ${r.ruleDate}에 견주었습니다.`,
        `결재가 끝난 문서는 ${NF.format(r.stats.documents - r.stats.pending)}건, 미결 ${NF.format(r.stats.pending)}건이고, 대결·후결이 있는 문서 ${NF.format(r.stats.delegated)}건, 반려가 있는 문서 ${NF.format(r.stats.returned)}건, 시행번호가 있는 문서 ${NF.format(r.stats.dispatched)}건입니다.`,
        `지적은 모두 ${NF.format(r.findings.length)}가지(높음 ${NF.format(r.stats.highCount)}·보통 ${NF.format(r.stats.medCount)}·낮음 ${NF.format(r.stats.lowCount)})입니다. 문서별 평균 ${d1(r.stats.rawScore)}점에서 높은 지적이 있는 문서 ${NF.format(r.stats.highDocuments)}건의 비율만큼 ${d1(r.stats.penalty)}점을 빼 최종 ${r.score.toFixed(1)} ${r.grade}입니다.`,
        r.stats.worst ? `가장 낮은 문서는 ${r.stats.worst.id} “${r.stats.worst.title}” ${d1(r.stats.worst.score)}점이고, 가장 많이 잃은 신호는 ${lost.slice(0, 3).map((x) => `${AXES.find((s) => s.key === x.k).ko} ${d1(x.lost)}점`).join(" · ") || "없음"}입니다.` : "",
        "이 도구는 대장에 적힌 값만 봅니다. 서명의 진위, 결재권 보유, 문서 내용의 사실성, 실제 발송 여부는 확인하지 못합니다. 기준은 「행정업무의 운영 및 혁신에 관한 규정」의 결재권 위임·대리결재 조항과 정부 전자문서 처리 지침의 결재선 항목입니다.",
      ].filter(Boolean);
    },
    savedMd: "Markdown을 저장했습니다.",
    savedCsv: "CSV를 저장했습니다.",
    fileBig: "파일이 2MB를 넘습니다. 필요한 부분만 붙여넣어 주세요.",
    fileOk: (n) => `${NF.format(n)}행을 읽었습니다.`,
    fileError: "파일을 읽지 못했습니다.",
  },
  en: {
    ready: (s) => `${NF.format(s.stats.documents)} documents · ${NF.format(s.stats.rows)} steps · rules ${s.ruleDate}`,
    empty: "Waiting for a ledger.",
    noDoc: "No ledger to judge.",
    badHeader: "No document number column was found in the header. Put the column names on the first line.",
    emptyTable: "The ledger has no readable row.",
    scoreNote: (v) => `rules ${v}`,
    axesNote: (p) => `average pass rate ${d1(p)}`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "Nothing was flagged. What remains is checking the signed originals and the dispatch record.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.en }), {}),
    code: {
      stage_first: { title: () => "The draft is not the first step", text: (d) => `Line ${d.line} starts with “${d.first}”. A signature line starts with the draft.` },
      stage_missing_draft: { title: () => "There is no draft", text: () => "Who submitted the document is not recorded. Add the draft step." },
      stage_multi_draft: { title: () => "There are two drafts", text: (d) => `${NF.format(d.n)} draft steps. A re-draft belongs after the return record.` },
      stage_after_final: { title: () => "A step follows the approval", text: (d) => `Line ${d.line} sits after the final approval. The line must end at the approval.` },
      stage_multi_final: { title: () => "There are two approvals", text: (d) => `${NF.format(d.n)} approval steps (lines ${(d.where || []).join(", ")}). Decide which is the actual approval.` },
      stage_unknown: { title: () => "The step cannot be read", text: (d) => `“${d.value}” — write draft, review, concurrence, approval, acting approval, post-approval or returned.` },
      rank_missing: { title: () => "A rank is missing", text: (d) => `${NF.format(d.n)} steps have no rank. Without it the line's rise cannot be checked.` },
      rank_drop: { title: () => "The rank goes down", text: (d) => `At line ${d.at} the rank falls from ${d.prev} to ${d.now} (“${d.rank}”). Unless it is acting approval, the line is inverted.` },
      time_missing: { title: () => "A time is missing", text: (d) => `${NF.format(d.n)} steps (lines ${(d.lines || []).join(", ")}) have no time.` },
      time_unparsable: { title: () => "The time cannot be read", text: (d) => `“${d.value}” — write 2026-12-09 14:30.` },
      time_reverse: { title: () => "A time runs against the step order", text: (d) => `${NF.format(d.n)} places (line ${d.line}) have a later step dated earlier than the one before.` },
      time_future: { title: () => "A time is in the future", text: (d) => `${NF.format(d.n)}: ${d.sample || "—"}. A time after today cannot be in the ledger.` },
      final_missing: { title: () => "There is no approval", text: () => "Only draft and review exist. The document has no effect yet." },
      sign_missing: { title: () => "The approver's signature is missing", text: (d) => `The signature of “${d.name || "—"}” on line ${d.line} is blank.` },
      approver_missing: { title: () => "A person is missing", text: (d) => `${NF.format(d.n)} steps (lines ${(d.lines || []).join(", ")}) have no approver.` },
      result_missing: { title: () => "The decision is missing", text: (d) => `The approval on line ${d.line} records no result such as approved or rejected.` },
      result_unknown: { title: () => "The result cannot be read", text: (d) => `“${d.value}” — write approved, rejected or on hold.` },
      delegate_no_reason: { title: () => "Acting approval with no reason", text: (d) => `“${d.name || "—"}” acted on line ${d.line}, but the note gives no reason.` },
      delegate_no_name: { title: () => "The acting approver is missing", text: (d) => `Line ${d.line} does not say who acted.` },
      post_no_followup: { title: () => "Post-approval with no later record", text: (d) => `“${d.name || "—"}” approved after the fact on line ${d.line}, with no post-approval record.` },
      concur_no_response: { title: () => "No concurrence response", text: (d) => `The concurrence of “${d.name || "—"}” on line ${d.line} is blank. Record agreed, opinion or on hold.` },
      concur_no_name: { title: () => "The concurring person is missing", text: (d) => `Line ${d.line} does not say who concurred.` },
      concur_rejected_proceeded: { title: () => "Concurrence rejected, approval followed", text: (d) => `“${d.name || "—"}” answered “${d.value}” on line ${d.line}, yet an approval follows. Check whether the objection was resolved.` },
      docnum_format: { title: () => "Not a document number", text: (d) => `“${d.value}” — write the document number with a year and a serial.` },
      dispatch_missing: { title: () => "No dispatch number", text: () => "The approval is complete but no dispatch number exists. Nothing records that it went out." },
      dispatch_before_final: { title: () => "The dispatch date precedes the approval", text: (d) => `Dispatch ${d.date}, approval ${d.final}. The document left before it was approved.` },
      dispatch_dup: { title: () => "One dispatch number appears twice", text: (d) => `“${d.value}” is attached to ${NF.format(d.n)} documents.` },
      return_no_reason: { title: () => "A return with no reason", text: (d) => `“${d.name || "—"}” returned the document on line ${d.line} with no reason in the note.` },
      return_then_approved: { title: () => "Approved after a return with no re-draft", text: (d) => `An approval follows the return on line ${d.line} without a new draft.` },
    },
    penaltyNote: (d) => `−${d1(d.penalty)} pts · ${NF.format(d.highDocuments)} of ${NF.format(d.documents)} documents carry a high finding`,
    fixLost: (v) => `−${d1(v)} pts`,
    fixEmpty: "No points lost. What remains is checking the signed originals and the dispatch record.",
    fixNote: (n) => `${NF.format(n)} to check`,
    next: {
      order: "Check that the draft is the first step, settle on one approval, and end the line there.",
      rank: "Write the ranks and check that the line rises. Note the reason for an acting approval.",
      time: "Write all times as 2026-12-09 14:30 and compare them with the step order.",
      complete: "Get a person and a signature on every step, and a decision on the final approval.",
      delegate: "Record the reason and the acting approver, and a dated post-approval record for post-approval.",
      concur: "Record a response at concurrence, and resolve a rejection before approving.",
      register: "Write the document number in its format, and add the dispatch number and date after approval.",
      return: "Write the reason for the return, and start a new draft when resubmitting.",
    },
    chartNote: (n) => `${NF.format(n)} documents`,
    flowNote: (n) => `${NF.format(n)} documents`,
    tableNote: (n) => `${NF.format(n)} documents`,
    tableHint: (n) => (n ? `${NF.format(n)} documents shown. “Pending” means no approval step; “check” means the score is under 90.` : "—"),
    verdict: { ok: "ok", check: "check", pending: "pending" },
    band: {
      ready: "A ledger fit to hand over — what remains is checking signed originals",
      partial: "Lines to join — start with the high findings",
      poor: "A ledger that cannot speak of responsibility — approvals and decisions first",
    },
    headers: { doc: "Document", title: "Title", steps: "Steps", final: "Final approver", rank: "Rank", at: "Final at", dispatch: "Dispatch", score: "Score", verdict: "Verdict" },
    report: (r) => {
      const lost = AXES.map((s) => ({ k: s.key, lost: s.max - r.axes[s.key] })).filter((x) => x.lost > 0.05).sort((a, b) => b.lost - a.lost);
      return [
        `${NF.format(r.stats.rows)} approval steps of ${NF.format(r.stats.documents)} documents were judged on eight signals, rules ${r.ruleDate}.`,
        `${NF.format(r.stats.documents - r.stats.pending)} documents are approved and ${NF.format(r.stats.pending)} pending; ${NF.format(r.stats.delegated)} carry an acting or post-approval, ${NF.format(r.stats.returned)} a return, and ${NF.format(r.stats.dispatched)} a dispatch number.`,
        `${NF.format(r.findings.length)} kinds of finding were raised (${NF.format(r.stats.highCount)} high, ${NF.format(r.stats.medCount)} medium, ${NF.format(r.stats.lowCount)} low). From the document average of ${d1(r.stats.rawScore)}, ${d1(r.stats.penalty)} points were deducted for the share of documents with a high finding, leaving ${r.score.toFixed(1)} ${r.grade}.`,
        r.stats.worst ? `The lowest document is ${r.stats.worst.id} “${r.stats.worst.title}” at ${d1(r.stats.worst.score)}; the signals that lost the most are ${lost.slice(0, 3).map((x) => `${AXES.find((s) => s.key === x.k).en} ${d1(x.lost)} pts`).join(" · ") || "none"}.` : "",
        "This tool sees only the values written in the ledger. It cannot verify a signature, the right to approve, the truth of the document, or whether it was actually sent. The rules follow the delegation and acting-approval provisions of the Administrative Work Operation and Innovation Regulation and the signature-line fields of the government electronic document guidance.",
      ].filter(Boolean);
    },
    savedMd: "Markdown saved.",
    savedCsv: "CSV saved.",
    fileBig: "The file is over 2 MB. Paste only the part you need.",
    fileOk: (n) => `Read ${NF.format(n)} rows.`,
    fileError: "Could not read the file.",
  },
};

const t = T[EN ? "en" : "ko"];
const signalName = (key) => t.axes[key] || key;

function renderEmpty() {
  for (const id of ["#score", "#grade"]) $(id).textContent = "—";
  $("#gate").textContent = t.noDoc;
  $("#gate").dataset.pass = "0";
  for (const id of ["#c-high", "#c-med", "#c-low", "#k-docs", "#k-steps", "#k-pending", "#k-dispatched"]) $(id).textContent = "0";
  for (const id of ["#axis-bars", "#findings", "#fix-cards", "#fix-list", "#report-body", "#doc-chart", "#flow"]) $(id).innerHTML = "";
  $("#line-table tbody").innerHTML = "";
  $("#chart-note").textContent = "—";
  $("#flow-note").textContent = "—";
  $("#table-note").textContent = "—";
  $("#table-hint").textContent = "—";
}

function run() {
  state = analyze($("#doc-text").value, {});
  render();
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    if (r && r.error === "header") $("#input-status").textContent = t.badHeader;
    else if (r && r.error === "empty") $("#input-status").textContent = t.emptyTable;
    renderEmpty();
    return;
  }
  $("#input-status").textContent = t.ready(r);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  $("#axes-note").textContent = t.axesNote(r.stats.rawScore);
  $("#penalty-note").textContent = t.penaltyNote(r.stats);
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#c-high").textContent = String(r.stats.highCount);
  $("#c-med").textContent = String(r.stats.medCount);
  $("#c-low").textContent = String(r.stats.lowCount);

  renderAxes(r);
  renderFindings(r);
  renderLine(r);
  renderFixes(r);
  renderReport(r);
}

function renderAxes(r) {
  const box = $("#axis-bars");
  box.innerHTML = "";
  for (const s of AXES) {
    const v = r.axes[s.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v >= s.max * 0.9 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = signalName(s.key);
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v / s.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.toFixed(1)} / ${s.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function findingText(f) {
  const c = t.code[f.code] || { title: () => f.code, text: () => "" };
  return { title: c.title(f.data || {}), text: c.text(f.data || {}) };
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "findings__empty";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.dataset.sev = f.severity;
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    body.className = "finding__body";
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.className = "finding__title";
    h.textContent = title;
    head.appendChild(h);
    if (f.records && f.records.length) {
      const where = document.createElement("span");
      where.className = "finding__line";
      const list2 = f.records.slice(0, 4).join(", ");
      where.textContent = `${list2}${f.records.length > 4 ? ` +${f.records.length - 4}` : ""}`;
      head.appendChild(where);
    }
    const p = document.createElement("p");
    p.className = "finding__text";
    p.textContent = text;
    body.append(head, p);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function renderLine(r) {
  const box = $("#doc-chart");
  box.innerHTML = "";
  $("#chart-note").textContent = t.chartNote(r.documents.length);
  const sorted = [...r.documents].sort((a, b) => a.score - b.score);
  for (const d of sorted) {
    const el = document.createElement("div");
    el.className = "srow";
    el.dataset.status = d.pending ? "tight" : d.score >= 90 ? "ok" : d.score >= 75 ? "watch" : "tight";
    el.title = `${d.id} · ${d.title}`;
    const name = document.createElement("span");
    name.className = "srow__name";
    name.textContent = d.id.replace(/^DOC-\d{4}-/, "");
    const track = document.createElement("span");
    track.className = "srow__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, d.score))}%`;
    track.appendChild(fill);
    const mark = document.createElement("b");
    mark.className = "srow__cap";
    mark.style.left = "90%";
    track.appendChild(mark);
    const val = document.createElement("span");
    val.className = "srow__val";
    val.textContent = d1(d.score);
    el.append(name, track, val);
    box.appendChild(el);
  }

  $("#k-docs").textContent = NF.format(r.stats.documents);
  $("#k-steps").textContent = NF.format(r.stats.rows);
  $("#k-pending").textContent = NF.format(r.stats.pending);
  $("#k-dispatched").textContent = NF.format(r.stats.dispatched);

  const flow = $("#flow");
  flow.innerHTML = "";
  $("#flow-note").textContent = t.flowNote(r.documents.length);
  for (const d of r.documents) {
    const li = document.createElement("li");
    li.className = "flowrow";
    const id = document.createElement("b");
    id.className = "flowrow__id";
    id.textContent = d.id;
    const steps = document.createElement("span");
    steps.className = "flowsteps";
    for (const s of d.steps) {
      const chip = document.createElement("span");
      const variant = s.stage === "return" || s.stage === "unknown" ? "bad" : s.delegate || s.post ? "warn" : s.stage === "final" ? "ok" : "";
      chip.className = "chip";
      chip.dataset.k = variant;
      const st = document.createElement("b");
      st.textContent = stageLabel(s.stage);
      const nm = document.createElement("span");
      nm.textContent = s.name || "—";
      chip.append(st, nm);
      steps.appendChild(chip);
      if (s !== d.steps[d.steps.length - 1]) {
        const arrow = document.createElement("i");
        arrow.className = "flowarrow";
        arrow.setAttribute("aria-hidden", "true");
        arrow.textContent = "→";
        steps.appendChild(arrow);
      }
    }
    const score = document.createElement("span");
    score.className = "flowrow__score";
    score.textContent = d1(d.score);
    li.append(id, steps, score);
    flow.appendChild(li);
  }

  const tb = $("#line-table tbody");
  tb.innerHTML = "";
  $("#table-note").textContent = t.tableNote(r.documents.length);
  $("#table-hint").textContent = t.tableHint(r.documents.length);
  for (const d of r.documents) {
    const verdict = d.pending ? "pending" : d.high ? "check" : d.score >= 90 ? "ok" : "check";
    const tr = document.createElement("tr");
    const cells = [
      [d.id, "num"],
      [d.title, "name"],
      [String(d.rows), "num"],
      [d.finalName || "—", d.finalName ? "" : "bad"],
      [d.finalRank || "—", ""],
      [d.finalAt || "—", ""],
      [d.dispatch || "—", d.dispatch ? "" : "bad"],
      [d1(d.score), "num"],
      [t.verdict[verdict], verdict === "ok" ? "ok" : "bad"],
    ];
    for (const [text, cls] of cells) {
      const td = document.createElement("td");
      td.textContent = text;
      if (cls === "num") td.className = "num";
      else if (cls === "name") td.className = "name";
      else if (cls === "bad") td.dataset.k = "bad";
      else if (cls === "ok") td.dataset.k = "ok";
      tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = AXES.map((s) => ({ s, lost: Math.round((s.max - r.axes[s.key]) * 10) / 10 })).sort((x, y) => y.lost - x.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ s, lost }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = signalName(s.key);
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(lost);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    next.textContent = t.next[s.key];
    card.append(num, h, lostEl, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.textContent = `${title} — ${text}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.findings.length);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function reportText() {
  if (!state || state.ok === false) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = EN ? "Copied." : "복사했습니다.";
  } catch (e) {
    statusEl.textContent = EN ? "Could not copy. Select the text and copy it yourself." : "복사하지 못했습니다. 문장을 골라 직접 복사해 주세요.";
  }
}

function useSample(kind, focus = true) {
  $("#doc-text").value = sample(kind, EN ? "en" : "ko");
  run();
  if (focus) $("#doc-text").focus({ preventScroll: true });
}

function wire() {
  $("#run-btn").addEventListener("click", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    state = null;
    renderEmpty();
    $("#input-status").textContent = t.empty;
    $("#doc-text").focus();
  });
  $("#sample-bad").addEventListener("click", () => useSample("bad"));
  $("#sample-bad-2").addEventListener("click", () => useSample("bad"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));

  $("#file-input").addEventListener("change", async (e) => {
    const file = (e.target.files || [])[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      $("#input-status").textContent = t.fileBig;
      return;
    }
    try {
      const text = await file.text();
      $("#doc-text").value = text;
      $("#input-status").textContent = t.fileOk(text.split(/\r?\n/).filter((l) => l.trim()).length - 1);
      run();
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });

  $$(".seg").forEach((b) => {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      $$(".seg").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderFindings(state);
    });
  });

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-md").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const md = `# ${EN ? "Signature line verdict — Approvalcheck" : "결재선 적합성 판정 — Approvalcheck"}\n\n` + t.report(state).map((l) => `- ${l}`).join("\n") + "\n";
    download("approvalcheck-report.md", md, "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.savedMd;
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("approvalcheck-documents.csv", toCsv(state, EN ? "en" : "ko"), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("bad", false);
