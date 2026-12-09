/*!
 * findaid.js — 다계층 기록물 기술(목록)의 판정 셈.
 * 화면(app.js)은 이 파일의 analyze·toCsv·AXES 만 쓴다. 서버·외부 요청 없음.
 *
 * 기준의 출처는 「공공기록물 관리에 관한 법률」 제20조(기록물의 정리)·제21조(기록물의 기술),
 * 같은 법 시행령 제26조(정리·기술의 원칙), 국가기록원 「기록물 기술 규칙」의
 * 계층별 기술 항목(식별자·제목·생산자·범위와 내용·연도·접근조건·수량)이다.
 * 이 파일은 목록에 적힌 값만 본다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-09";

export const AXES = [
  { key: "hier", ko: "계층", en: "Hierarchy", max: 18 },
  { key: "ident", ko: "식별자", en: "Identifiers", max: 14 },
  { key: "title", ko: "제목", en: "Titles", max: 13 },
  { key: "dates", ko: "연도 범위", en: "Date range", max: 14 },
  { key: "creator", ko: "생산자", en: "Creator", max: 12 },
  { key: "scope", ko: "범위와 내용", en: "Scope & content", max: 14 },
  { key: "access", ko: "접근조건", en: "Access", max: 9 },
  { key: "extent", ko: "수량·완결", en: "Extent & closure", max: 6 },
];

export const LEVELS = [
  { rank: 0, ko: "총류", en: "Fonds", aliases: ["총류", "기록군", "펀드", "전체", "fonds", "collection", "recordgroup", "record group"] },
  { rank: 1, ko: "계열", en: "Series", aliases: ["계열", "시리즈", "series"] },
  { rank: 2, ko: "철", en: "File", aliases: ["철", "파일", "file", "folder"] },
  { rank: 3, ko: "건", en: "Item", aliases: ["건", "아이템", "낱건", "item", "piece"] },
];

const COLS = {
  id: ["식별자", "목록번호", "기술번호", "기록물번호", "id", "identifier", "refcode", "ref", "code"],
  level: ["계층", "계층수준", "수준", "기술수준", "level", "hierarchy", "levelofdescription"],
  parent: ["상위식별자", "상위", "상위번호", "모식별자", "parent", "parentid", "parent_id", "parentref"],
  title: ["제목", "표제", "명칭", "기술제목", "title", "heading", "name"],
  creator: ["생산자", "출처", "작성자", "생산기관", "creator", "author", "originatingagency"],
  scope: ["범위와내용", "범위내용", "범위", "내용", "내용기술", "scope", "scopecontent", "scopeandcontent", "description"],
  start: ["시작연도", "시작년도", "시작", "시작일", "start", "startyear", "from"],
  end: ["종료연도", "종료년도", "종료", "종료일", "end", "endyear", "to"],
  access: ["접근조건", "공개여부", "공개구분", "접근", "열람조건", "access", "accessconditions", "closure"],
  extent: ["수량", "분량", "물량", "extent", "quantity", "size"],
  note: ["비고", "사유", "근거", "note", "remarks", "remark"],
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

export function levelRank(s) {
  const v = keyOf(s);
  if (!v) return null;
  for (const l of LEVELS) {
    if (l.aliases.some((a) => keyOf(a) === v)) return l.rank;
  }
  // tolerate a number written as the level (0–3)
  if (/^[0-3]$/.test(v)) return Number(v);
  return null;
}

export function parseTable(text) {
  const lines = splitLines(text);
  if (!lines.length) return { ok: false, error: "empty" };
  const delim = detectDelim(lines[0]);
  const header = parseCsvLine(lines[0], delim);
  const map = mapHeader(header);
  if (map.id === undefined) return { ok: false, error: "header" };
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i], delim);
    if (cells.every((c) => c === "")) continue;
    const pick = (k) => (map[k] === undefined ? "" : norm(cells[map[k]]));
    rows.push({
      i: rows.length + 1,
      line: i + 1,
      id: pick("id"),
      levelRaw: pick("level"),
      level: levelRank(pick("level")),
      parent: pick("parent"),
      title: pick("title"),
      creator: pick("creator"),
      scope: pick("scope"),
      startRaw: pick("start"),
      endRaw: pick("end"),
      access: pick("access"),
      extent: pick("extent"),
      note: pick("note"),
    });
  }
  return { ok: true, rows, header, map, has: { level: map.level !== undefined, parent: map.parent !== undefined } };
}

/* ── 값 읽기 ────────────────────────────────────────────────── */
export function parseYear(s) {
  const m = String(s || "").match(/(\d{4})/);
  if (!m) return null;
  const y = Number(m[1]);
  if (y < 1000 || y > 2999) return null;
  return y;
}

const normTitle = (s) => keyOf(s).replace(/[「」『』"'“”‘’().·,]/g, "");
const PLACEHOLDER = /^(미정|미상|제목\s*없음|무제|없음|해당\s*없음|tbd|untitled|n\/?a|none|blank|-+|—+)$/i;
const EMPTY_ACCESS = /^(|없음|-|—|미정|tbd|n\/?a)$/i;
const ACCESS_RANK = (s) => {
  const v = keyOf(s);
  if (!v) return null;
  if (/(비공개|비밀|제한|closed|restricted|secret|withheld)/.test(v)) return 0;
  if (/(부분|일부|조건부|partial|conditional)/.test(v)) return 1;
  if (/(공개|열람|open|public|available)/.test(v)) return 2;
  return null;
};
const BASIS = /(사유|근거|공개\s*예정|비공개|제한|개인정보|법령|조항|년|reason|basis|review|until|restricted|contain)/i;
const SCOPE_MIN = 20;

const countOf = (s) => {
  const m = String(s || "").match(/\d+/);
  return m ? Number(m[0]) : null;
};

/* ── 판정 ───────────────────────────────────────────────────── */
export function analyze(text, opts = {}) {
  const parsed = parseTable(text);
  if (parsed.ok === false) return parsed;
  const rows = parsed.rows;
  if (!rows.length) return { ok: false, error: "empty" };

  const maxYear = (() => {
    const d = opts.today ? new Date(opts.today) : new Date("2026-12-09T23:59:59+09:00");
    const y = d instanceof Date && !Number.isNaN(d.getTime()) ? d.getFullYear() : 2026;
    return y + 1;
  })();

  const byId = new Map();
  const idCount = new Map();
  for (const r of rows) {
    const k = keyOf(r.id);
    idCount.set(k, (idCount.get(k) || 0) + 1);
    if (!byId.has(k)) byId.set(k, r);
  }
  // resolve parent objects
  for (const r of rows) {
    r.parentRow = r.parent ? byId.get(keyOf(r.parent)) || null : null;
    if (r.parent && r.parentRow === r) r.parentRow = null;
  }

  const childrenOf = (r) => rows.filter((x) => x.parentRow === r);
  const findings = [];
  const add = (code, severity, ids, data = {}) => findings.push({ code, severity, records: [...new Set(ids)], data });

  /* 전역: 최상위가 없다 */
  if (parsed.has.level) {
    const tops = rows.filter((r) => r.level === 0);
    if (!tops.length) add("no_top", "med", rows.map((r) => r.id));
  }

  /* 중복 식별자 */
  for (const [k, n] of idCount) {
    if (n > 1) add("id_dup", "high", rows.filter((r) => keyOf(r.id) === k).map((r) => r.id), { n, id: byId.get(k)?.id || k });
  }

  const siblingKey = (r) => (r.parentRow ? keyOf(r.parentRow.id) : "·root");
  const bySiblingTitle = new Map();
  for (const r of rows) {
    if (!r.title || PLACEHOLDER.test(r.title)) continue;
    const k = `${siblingKey(r)}|${normTitle(r.title)}`;
    if (!bySiblingTitle.has(k)) bySiblingTitle.set(k, []);
    bySiblingTitle.get(k).push(r);
  }
  const dupTitleRows = new Set();
  for (const list of bySiblingTitle.values()) {
    if (list.length > 1) list.forEach((r) => dupTitleRows.add(r));
  }

  const bySiblingScope = new Map();
  for (const r of rows) {
    const s = keyOf(r.scope);
    if (!s || r.scope.length < SCOPE_MIN) continue;
    const k = `${siblingKey(r)}|${s}`;
    if (!bySiblingScope.has(k)) bySiblingScope.set(k, []);
    bySiblingScope.get(k).push(r);
  }
  const copyScopeRows = new Set();
  for (const list of bySiblingScope.values()) {
    if (list.length > 1) list.forEach((r) => copyScopeRows.add(r));
  }

  /* 조상 도우미 */
  function ancestry(r) {
    const out = [];
    let cur = r.parentRow;
    let guard = 0;
    while (cur && guard < 12) {
      out.push(cur);
      cur = cur.parentRow;
      guard++;
    }
    return out;
  }
  function pathOk(r) {
    let cur = r;
    let guard = 0;
    const seen = new Set();
    while (cur.parentRow && guard < 12) {
      if (seen.has(cur)) return false;
      seen.add(cur);
      cur = cur.parentRow;
      guard++;
    }
    return cur.level === 0;
  }

  const records = [];
  for (const r of rows) {
    const bad = { hier: 0, ident: 0, title: 0, dates: 0, creator: 0, scope: 0, access: 0, extent: 0 };
    const checks = { hier: 0, ident: 0, title: 0, dates: 0, creator: 0, scope: 0, access: 0, extent: 0 };
    const ancestors = ancestry(r);
    const parent = r.parentRow;
    const rank = r.level;
    const kids = childrenOf(r);

    /* 계층 */
    const cH = [
      rank !== null,
      rank === 0 ? !r.parent : Boolean(parent) || !parsed.has.parent,
      rank === 0 ? true : Boolean(parent) && parent.level !== null && parent.level === rank - 1,
      pathOk(r),
    ];
    cH.forEach((pass) => { checks.hier++; if (!pass) bad.hier++; });
    if (rank === null) add("level_unknown", "high", [r.id], { value: r.levelRaw });
    if (rank !== 0 && r.parent && !parent) add("parent_missing", "high", [r.id], { parent: r.parent, line: r.line });
    if (rank !== 0 && parent && parent.level !== null && parent.level !== rank - 1) {
      add("parent_level_skip", "high", [r.id], { parent: parent.id, parentLevel: LEVELS[parent.level].ko, level: LEVELS[rank].ko });
    }
    if (rank !== 0 && !pathOk(r)) add("path_broken", "high", [r.id], {});

    /* 식별자 */
    const needPrefix = Boolean(parent) && rank !== null;
    const own = keyOf(r.id);
    const pref = needPrefix && parent ? keyOf(parent.id) : "";
    const cI = [
      Boolean(r.id),
      (idCount.get(own) || 0) === 1,
      !needPrefix || !pref || own.startsWith(pref),
    ];
    cI.forEach((pass) => { checks.ident++; if (!pass) bad.ident++; });
    if (!r.id) add("id_missing", "high", [r.id || `—`], { line: r.line });
    if (needPrefix && pref && !own.startsWith(pref)) add("id_prefix", "low", [r.id], { parent: parent.id });

    /* 제목 */
    const titleBad = !r.title || PLACEHOLDER.test(r.title);
    const cT = [Boolean(r.title), Boolean(r.title) && !PLACEHOLDER.test(r.title), !dupTitleRows.has(r)];
    cT.forEach((pass) => { checks.title++; if (!pass) bad.title++; });
    if (!r.title) add("title_missing", "high", [r.id], { line: r.line });
    else if (PLACEHOLDER.test(r.title)) add("title_placeholder", "high", [r.id], { value: r.title });
    if (dupTitleRows.has(r) && !titleBad) add("title_dup", "med", [r.id], { value: r.title, parent: parent?.id || "" });

    /* 연도 */
    const s = parseYear(r.startRaw);
    const e = parseYear(r.endRaw);
    const hasRange = s !== null && e !== null;
    const inParent = (() => {
      if (!hasRange || !parent) return true;
      const ps = parseYear(parent.startRaw);
      const pe = parseYear(parent.endRaw);
      if (ps === null || pe === null || ps > pe) return true;
      return s >= ps && e <= pe;
    })();
    const cD = [
      s !== null && e !== null,
      hasRange ? s <= e : false,
      (s === null || (s >= 1800 && s <= maxYear)) && (e === null || (e >= 1800 && e <= maxYear)),
      inParent,
    ];
    cD.forEach((pass) => { checks.dates++; if (!pass) bad.dates++; });
    if (s === null && e === null) add("date_missing", "low", [r.id], { line: r.line });
    else if (s === null || e === null) add("date_unparsable", "med", [r.id], { value: s === null ? r.startRaw : r.endRaw, line: r.line });
    if (hasRange && s > e) add("date_reverse", "high", [r.id], { start: s, end: e });
    if ((s !== null && s > maxYear) || (e !== null && e > maxYear)) add("date_future", "high", [r.id], { start: s, end: e });
    if (!inParent) add("date_outside_parent", "med", [r.id], { parent: parent.id, start: s, end: e });

    /* 생산자 */
    const inherited = ancestors.find((a) => a.creator && !PLACEHOLDER.test(a.creator));
    const maker = r.creator || inherited?.creator || "";
    const diff = Boolean(r.creator && parent && parent.creator && keyOf(r.creator) !== keyOf(parent.creator));
    const explained = diff ? BASIS.test(r.note || "") : true;
    const cC = [Boolean(maker), Boolean(maker) && !PLACEHOLDER.test(maker), explained];
    cC.forEach((pass) => { checks.creator++; if (!pass) bad.creator++; });
    if (!maker) add("creator_missing", "med", [r.id], { line: r.line });
    else if (PLACEHOLDER.test(maker)) add("creator_placeholder", "med", [r.id], { value: maker });
    if (diff && !explained) add("creator_diff", "low", [r.id], { value: r.creator, parent: parent.creator });

    /* 범위와 내용 */
    const scopeBad = !r.scope;
    const cS = [!scopeBad, !scopeBad && r.scope.length >= SCOPE_MIN, !copyScopeRows.has(r)];
    cS.forEach((pass) => { checks.scope++; if (!pass) bad.scope++; });
    if (!r.scope) add("scope_missing", "high", [r.id], { line: r.line });
    else if (r.scope.length < SCOPE_MIN) add("scope_short", "med", [r.id], { n: r.scope.length, value: r.scope });
    if (copyScopeRows.has(r)) add("scope_copy", "high", [r.id], { value: r.scope.slice(0, 28), n: bySiblingScope.get(`${siblingKey(r)}|${keyOf(r.scope)}`)?.length || 2 });

    /* 접근조건 */
    const aRank = ACCESS_RANK(r.access);
    const closed = aRank !== null && aRank <= 1;
    const accessYear = /((19|20)\d{2})\s*(년|\.)?\s*(공개|개방|open|release|declassif)/i.test(r.access);
    const hasBasis = BASIS.test(r.note || "") || accessYear;
    const parentARank = parent ? ACCESS_RANK(parent.access) : null;
    const leak = parentARank !== null && aRank !== null && aRank > parentARank;
    const cA = [
      Boolean(r.access) && !EMPTY_ACCESS.test(r.access),
      aRank !== null,
      leak || !closed || hasBasis,
    ];
    cA.forEach((pass) => { checks.access++; if (!pass) bad.access++; });
    if (!r.access || EMPTY_ACCESS.test(r.access)) add("access_missing", "high", [r.id], { line: r.line });
    else if (aRank === null) add("access_unknown", "med", [r.id], { value: r.access });
    if (closed && !hasBasis) add("access_closed_no_basis", "high", [r.id], { value: r.access });
    if (leak) add("access_leak", "high", [r.id], { value: r.access, parent: parent.access });

    /* 수량·완결 */
    const needExtent = rank === 2 || rank === 1;
    const ext = countOf(r.extent);
    const mismatch = rank === 2 && ext !== null && kids.length > 0 && ext !== kids.length;
    const emptyBranch = (rank === 0 || rank === 1 || rank === 2) && kids.length === 0;
    const cE = [
      !needExtent || ext !== null,
      !mismatch,
      !emptyBranch,
    ];
    cE.forEach((pass) => { checks.extent++; if (!pass) bad.extent++; });
    if (needExtent && ext === null) add("extent_missing", "low", [r.id], { value: r.extent, line: r.line });
    if (mismatch) add("extent_mismatch", "med", [r.id], { stated: ext, actual: kids.length });
    if (emptyBranch) add("empty_branch", "med", [r.id], { level: LEVELS[rank].ko });

    const axes = {};
    for (const a of AXES) axes[a.key] = cut(a.max * (1 - bad[a.key] / Math.max(1, checks[a.key])), a.max);

    records.push({
      id: r.id,
      title: r.title || r.id,
      level: rank,
      levelName: rank === null ? r.levelRaw || "—" : LEVELS[rank].ko,
      parent: r.parent,
      orphan: Boolean(r.parent) && !r.parentRow,
      start: s,
      end: e,
      access: r.access,
      score: cut(Object.values(axes).reduce((x, y) => x + y, 0), 100),
      axes,
      children: kids.length,
      depth: (() => {
        let d = 0;
        let cur = parent;
        while (cur && d < 10) { d++; cur = cur.parentRow; }
        return d;
      })(),
      row: r,
    });
  }

  for (const rec of records) {
    rec.high = findings.some((f) => f.severity === "high" && f.records.includes(rec.id));
    rec.med = findings.some((f) => f.severity === "med" && f.records.includes(rec.id));
  }

  /* 트리 순서: 부모 다음에 자식 */
  const byRec = new Map(records.map((x) => [keyOf(x.id), x]));
  const ordered = [];
  const seen = new Set();
  const walk = (rec, depth) => {
    if (!rec || seen.has(rec)) return;
    seen.add(rec);
    rec.depth = depth;
    ordered.push(rec);
    for (const r of records) {
      if (r.parent && keyOf(r.parent) === keyOf(rec.id) && r !== rec) walk(r, depth + 1);
    }
  };
  for (const rec of records) {
    if (!rec.parent || !byRec.has(keyOf(rec.parent)) || byRec.get(keyOf(rec.parent)) === rec) walk(rec, 0);
  }
  for (const rec of records) walk(rec, rec.depth);

  const average = (key) => cut(records.reduce((a, r) => a + r.axes[key], 0) / records.length, 100);
  const axes = {};
  for (const a of AXES) axes[a.key] = average(a.key);

  const rawScore = cut(Object.values(axes).reduce((a, b) => a + b, 0), 100);
  const highRecords = new Set(findings.filter((f) => f.severity === "high").flatMap((f) => f.records)).size;
  const penalty = cut(72 * (highRecords / records.length), 72);
  const score = cut(Math.max(0, rawScore - penalty), 100);
  const grade = score >= 90 ? "A" : score >= 80 ? "B" : score >= 70 ? "C" : score >= 60 ? "D" : "F";
  const band = score >= 90 && findings.every((f) => f.severity !== "high") ? "ready" : score >= 75 ? "partial" : "poor";

  const orphans = records.filter((r) => r.parent && !byRec.has(keyOf(r.parent))).length;
  const maxDepth = records.reduce((a, r) => Math.max(a, r.depth), 0);
  const closed = records.filter((r) => (ACCESS_RANK(r.access) ?? 2) <= 1).length;
  const stats = {
    records: records.length,
    levelCounts: LEVELS.map((l) => records.filter((r) => r.level === l.rank).length),
    rawScore,
    highRecords,
    penalty,
    orphans,
    maxDepth,
    closed,
    creators: new Set(records.map((r) => r.row.creator).filter(Boolean)).size,
    highCount: findings.filter((f) => f.severity === "high").length,
    medCount: findings.filter((f) => f.severity === "med").length,
    lowCount: findings.filter((f) => f.severity === "low").length,
    avgRecord: cut(records.reduce((a, r) => a + r.score, 0) / records.length, 100),
    worst: records.reduce((a, r) => (r.score < (a?.score ?? 101) ? r : a), null),
  };

  return { ok: true, score, grade, band, axes, findings, records: ordered, stats, ruleDate: RULE_DATE, version: VERSION, has: parsed.has };
}

/* ── 내보내기 ───────────────────────────────────────────────── */
export function toCsv(r, lang = "ko") {
  const head = lang === "en"
    ? ["identifier", "level", "title", "parent", "start", "end", "access", "children", "score", "verdict"]
    : ["식별자", "계층", "제목", "상위식별자", "시작연도", "종료연도", "접근조건", "하위", "점수", "판정"];
  const rows = r.records.map((rec) => [
    rec.id, rec.levelName, rec.title, rec.parent, rec.start ?? "", rec.end ?? "", rec.access, rec.children,
    rec.score.toFixed(1), rec.score >= 90 ? (lang === "en" ? "ok" : "정상") : (lang === "en" ? "check" : "확인"),
  ]);
  const esc = (v) => {
    const s = String(v == null ? "" : v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [head, ...rows].map((r2) => r2.map(esc).join(",")).join("\n") + "\n";
}
