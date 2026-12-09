/*!
 * i18n.template.js v2.1 — KO/EN bilingual overlay, zero network requests.
 *
 *   <script src="./i18n.js" data-base="ko" data-slot=".topbar__inner" data-theme="light" defer></script>
 *
 * Language resolution, highest priority first:
 *   1. URL            ?lang=ko | ?lang=en      (explicit; remembered for this browser)
 *   2. localStorage   i18n-lang                (the visitor pressed KO | EN)
 *   3. automatic      timezone Asia/Seoul or navigator.language "ko*" → ko, else en
 * Search/preview bots are left on the base language so the Korean original stays indexed.
 *
 * The KO/EN control sits in the header (data-slot); on ≤640px, or inside a header that
 * has backdrop-filter/transform, it moves to <body> as a fixed 44×44 pill (a fixed child
 * of a filtered element would be positioned by that element, not the viewport).
 * <html lang> and data-lang are set synchronously so hub-nav.js (which watches them)
 * follows without extra wiring.
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Inline markup (<em>, <b>, <a>) is allowed in values.
 */
(function () {
  'use strict';

  var DICT = {
"01 — 대장": "01 — Ledger",
"02 — 판정": "02 — Verdict",
"03 — 결재선": "03 — Signature line",
"04 — 할 일": "04 — To do",
"05 — 보고서": "05 — Report",
"06 — 기준": "06 — Rules",
"13문서 · 37단계": "13 documents · 37 steps",
"75–90점": "75–90",
"75점 미만": "under 75",
"90점 이상": "90 or above",
"Approvalcheck — 이 결재는 순서대로 갔나": "Approvalcheck — did this approval follow its line",
"Approvalcheck 홈": "Approvalcheck home",
"Approvalcheck 화면 — 문서별 결재선과 점수": "Approvalcheck screen — signature lines and scores",
"CSV 저장": "Save CSV",
"GitHub 저장소": "GitHub repository",
"MIT 라이선스": "MIT licence",
"Markdown 저장": "Save Markdown",
"© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Song Chang-gi · MIT License · no personal data (no server)",
"· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
"「행정업무의 운영 및 혁신에 관한 규정」 제8조(문서의 기안)·제9조(문서의 검토 및 협조)·제10조(문서의 결재)는 기안과 검토·협조를 거쳐 결재권자가 서명으로 결재하도록 하고, 제10조 제3항은 결재할 수 없는 사유가 있을 때 직무를 대리하는 사람이 대결하며 중요한 문서는 사후에 보고하도록 합니다. 이 도구는 한 문서의 단계를 순번대로 놓고, 기안이 첫 단계인지, 결재가 하나인지, 마지막 결재 뒤에 다른 단계가 없는지, 직위가 내려가지 않는지를 봅니다. 대결과 후결은 직위가 낮아도 되는 예외로 두되, 사유와 사후 기록을 함께 요구합니다.": "Articles 8 (drafting), 9 (review and concurrence) and 10 (approval) of the Administrative Work Operation and Innovation Regulation require a document to pass through drafting and review or concurrence before the approver signs it, and Article 10(3) lets the person acting for an absent approver approve on their behalf, with important documents reported afterwards. This tool lays a document's steps in step order and checks whether the draft is first, whether there is one approval, whether any step follows the final approval, and whether the rank ever falls. Acting approval and post-approval are allowed to be lower, but only with a reason and a later record.",
"결재 단계": "approval steps",
"결재 대장을 그대로 넣으세요": "Paste the approval ledger as it is",
"결재 두 번": "two approvals",
"결재 없음": "no approval",
"결재 완결": "Completion",
"결재는 한 줄로, 위로 간다": "Approval runs in one line, upward",
"결재선": "Signature line",
"결재선 적합성 점수": "Signature line score",
"결재선 판정": "Signature line check",
"결재선은 한 줄로 이어졌는가": "Did the signature line stay one line",
"기안·검토·협조·결재의 결재 대장을 단계 순서·직급 상향·일시·완결·대결과 후결·협조·등록과 시행·반려의 여덟 신호로 판정하고, 결재선이 끊긴 자리를 행 번호로 짚는 정적 페이지입니다. 대장을 저장하거나 어디로 보내지 않습니다.": "A static page that judges an approval ledger on eight signals — stage order, rank ascending, timeline, completion, acting and post-approval, concurrence, registration and dispatch, and returns — and points at broken signature lines by row. It neither stores nor sends the ledger.",
"기안·검토·협조·결재의 결재 대장을 붙여넣으면 문서마다 단계 순서·직급 상향·일시·결재 완결·대결과 후결·협조·등록과 시행·반려를 여덟 신호로 견주어 결재선이 끊긴 자리를 행 번호로 짚어 줍니다. 대장은 브라우저를 떠나지 않습니다.": "Paste an approval ledger and each document is judged on eight signals — stage order, rank ascending, timeline, completion, acting and post-approval, concurrence, registration and dispatch, and returns — with broken signature lines pointed out by row. The ledger never leaves the browser.",
"기안·검토·협조·결재의 대장을 그대로 넣으면 문서마다 여덟 신호 — 단계 순서, 직급 상향, 일시, 결재 완결, 대결과 후결, 협조, 등록과 시행, 반려 — 을 견주어 결재선이 끊긴 자리를 행 번호로 짚습니다. 결재란의 이름과 시각이 서로를 받쳐 주지 않으면 그 문서는 누구의 책임으로도 남지 않습니다. 대장은 저장되지도 전송되지도 않습니다.": "Paste an approval ledger as it is: for each document eight signals — stage order, rank ascending, the timeline, completion, acting and post-approval, concurrence, registration and dispatch, and returns — are compared, and the places where the signature line broke are pointed out by row. If the names and times on the approval boxes do not hold each other up, the document stays with no one's responsibility. The ledger is neither stored nor sent.",
"기준": "Rules",
"끊긴 결재선을 행 번호로. 브라우저 안에서만.": "Broken signature lines, by row. In the browser only.",
"낮음": "Low",
"내 대장 넣기": "Try my own ledger",
"높음": "High",
"단계": "Steps",
"단계 순서": "Stage order",
"단계 순서·직급 상향·일시·완결·대결·협조·시행·반려를 여덟 신호로. 대장은 전송되지 않습니다.": "Stage order, rank, time, completion, acting approval, concurrence, dispatch and returns on eight signals. The ledger is never sent.",
"대결 사유 없음": "no reason",
"대결·후결": "Acting & post",
"대장": "Ledger",
"대장 넣기로 바로 가기": "Skip to the ledger",
"대장 파일 고르기": "Choose a ledger file",
"대장은 남지 않는다": "The ledger does not stay",
"등록·시행": "Registration",
"만든 사람": "Made by",
"머리글 예 — 문서번호, 제목, 순번, 단계, 담당자, 직위, 일시, 서명, 처리, 시행번호, 시행일, 비고. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.": "Header example — document, title, step, stage, approver, rank, date, sign, result, dispatch, dispatch date, note. Column names may differ slightly; absent columns are skipped.",
"머리글 한 줄과 결재 단계마다 한 줄이면 됩니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 그대로 붙여넣어도 됩니다. 문서번호가 같은 줄끼리 한 문서의 결재선으로 묶어 순번 차례로 읽습니다. 대장은 브라우저 안에서만 읽습니다.": "One header line and one line per approval step is enough. Commas and tabs both work, and a table copied from a spreadsheet pastes as is. Lines with the same document number are read as one signature line in step order. The ledger is read in the browser only.",
"모든 단계에 담당자와 서명이 있어야 하고, 일시는 순번을 따라가야 하며 미래일 수 없습니다. 결재 뒤에 시행번호를 붙이고 시행일을 남겨야 그 문서가 세상으로 나간 시점을 알 수 있습니다. 협조 단계에 응답이 없거나 반려한 협조를 지나 결재가 나면, 그 문서는 협조를 받은 것으로 읽히지 않습니다.": "Every step needs a person and a signature; times must follow the step order and cannot be in the future. The dispatch number and dispatch date after approval tell when the document left. If a concurrence step has no response, or an approval follows a rejected concurrence, the document does not read as having been concurred.",
"무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
"문서": "Documents",
"문서 결재 대장": "Document approval ledger",
"문서 하나가 결재선 하나입니다. 칸의 순서가 곧 결재의 순서이고, 칸 아래 이름이 그 단계에 서명한 사람입니다. 결재가 없으면 선은 기안에서 멈추고, 결재가 두 번이면 마지막 사람 뒤에 책임이 하나 더 남습니다. 점수가 낮은 문서부터 손보면 대장 전체가 가장 빨리 올라갑니다.": "One document is one signature line. The order of the boxes is the order of approval, and the name under each box is the person who signed that step. Without an approval the line stops at the draft; with two approvals one more responsibility sits behind the last name. Fixing the lowest-scoring document first raises the whole ledger fastest.",
"문서번호": "Document",
"문서별 점수": "Score by document",
"문서별 최종 결재": "Final approval by document",
"문장 복사": "Copy sentences",
"문장마다 그 숫자가 나온 조건(문서 수, 결재 단계 수, 적용한 규칙과 그 근거)을 함께 적습니다. 이 보고서는 결재를 대신하지 않고, 감사와 인수인계 회의에 올릴 근거만 남깁니다.": "Every sentence carries the conditions that produced the number — document count, step count, the rules applied and their source. This report does not replace the approval; it leaves the evidence to bring to an audit or handover meeting.",
"미결": "Pending",
"바닥글 링크": "Footer links",
"바로 판정하기": "Judge the sample",
"발견한 것": "What was found",
"버전": "Version",
"보고서": "Report",
"보통": "Medium",
"붙여넣은 대장은 브라우저 안에서만 읽고, 판정이 끝나면 아무것도 저장하지 않습니다. 내려받는 보고서·CSV는 사용자가 직접 저장할 때만 만들어집니다. 표본은 모두 가상 기관의 가상 문서와 가상 인물입니다.": "The pasted ledger is read in the browser only, and nothing is stored when the judgment ends. Downloaded reports and CSV files are created only when the user saves them. All samples are fictional documents and people of a fictional institution.",
"비우기": "Clear",
"사용 안내": "How to use",
"서명과 시각이 서로를 받쳐야 한다": "Signature and time must hold each other up",
"순서대로 갔나": "follow its line",
"숫자에 조건을 붙여": "Numbers with their conditions",
"시행": "Dispatched",
"시행번호": "Dispatch",
"신호별 점수는 문서별 충족 비율의 평균입니다. 여기에 높은 지적이 있는 문서의 비율만큼 감점을 적용합니다 — 결재가 없거나 두 번 있는 문서가 하나라도 있으면 평균이 높아도 그 대장은 책임을 말해 주지 못하기 때문입니다. 점수와 별도로, 높은 지적은 등록·시행 전에 반드시 고칩니다.": "Each signal score is the average of the per-document pass rate. A deduction is then applied for the share of documents carrying a high finding — a ledger with even one document that has no approval, or two, cannot speak of responsibility, however high the average. Apart from the score, every high finding must be fixed before registration or dispatch.",
"심각도 필터": "Severity filter",
"어느 문서의 선이 끊겼나": "Which document's line broke",
"여덟 신호": "Eight signals",
"여덟 신호 가운데 넷": "Four of the eight signals",
"이 결재는": "Did this approval",
"이 결재는 순서대로 갔나": "Did this approval follow its line",
"이 도구는 대장에 적힌 값만 봅니다. 서명이 실제로 본인 것인지, 결재권을 가진 사람인지, 문서의 내용이 사실인지, 시행문이 실제로 발송되었는지는 확인하지 못합니다. 기관의 전자문서 처리 규정이 이 기준과 다르면 기관 규정을 먼저 따르세요.": "This tool sees only the values written in the ledger. It cannot verify that a signature is the person's own, that the approver held the right to approve, that the document is true, or that it was actually sent. If your institution's electronic document rules differ, follow them first.",
"이 도구는 브라우저에서 대장을 셉니다. JavaScript를 켜 주세요.": "This tool counts the ledger in your browser. Please turn on JavaScript.",
"이번에 이을 세 선": "Three lines to join now",
"인쇄 · PDF": "Print · PDF",
"전송": "sent",
"전체": "All",
"점수": "Score",
"점수를 가장 많이 잃은 신호부터 정합니다. 결재가 없는 문서는 결재를 받아 선을 끝내고, 두 번 있는 문서는 어느 쪽이 실제 결재인지 가립니다. 고친 뒤 같은 대장을 다시 넣어 점수와 미결 문서 수가 어떻게 움직이는지 남기세요.": "Start with the signal that lost the most points. For a document without an approval, obtain it and end the line; for one with two, decide which is the actual approval. After fixing, put the same ledger in again and record how the score and the pending count moved.",
"제목": "Title",
"주요 섹션": "Main sections",
"지적 21건": "21 findings",
"직급 상향": "Rank ascending",
"직위": "Rank",
"최종 결재자": "Final approver",
"최종 일시": "Final at",
"판정": "Verdict",
"판정 기준": "How it judges",
"판정 신호": "judging signals",
"판정하기": "Judge",
"표본 · 한빛공단 2026년 결재 대장": "Sample · Hanbit Corporation 2026 approval ledger",
"표본 — 선이 끊긴 대장": "Sample — a ledger with broken lines",
"표본 — 순서대로 간 대장": "Sample — a ledger that followed its lines",
"표본 결재 대장 판정 요약": "Sample approval ledger verdict summary",
"표본 문서": "sample documents",
"할 일": "To do",
"확인 목록": "Checklist"
};
  var RULES = [];
  var TITLE_EN = "Approvalcheck — did this approval follow its line";
  var META_EN = {"og:locale": "en_US", "og:title": "Did this approval follow its line", "og:description": "Paste an approval ledger and Approvalcheck judges each document on stage order, rank ascending, timeline, completion, delegation, concurrence, registration and returns on eight signals — with the broken lines pointed out by row. The ledger is never sent.", "twitter:title": "Approvalcheck — did this approval follow its line", "twitter:description": "Where a signature line broke, by row. In the browser only.", "description": "Judge an approval ledger on stage order, rank ascending, timeline, completion, delegation, concurrence, registration and returns, and see broken signature lines by row. The ledger never leaves the browser."};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
