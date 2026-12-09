#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Approvalcheck 영문 사전을 만든다(키 = 화면에 보이는 한국어 그대로).

  python3 scripts/build_dict.py     → data/i18n-ko-en.json
"""
from __future__ import annotations

import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1]

DICT = {
    "__title_en": "Approvalcheck — did this approval follow its line",
    "__meta": {
        "og:locale": "en_US",
        "og:title": "Did this approval follow its line",
        "og:description": "Paste an approval ledger and Approvalcheck judges each document on stage order, rank ascending, timeline, completion, delegation, concurrence, registration and returns on eight signals — with the broken lines pointed out by row. The ledger is never sent.",
        "twitter:title": "Approvalcheck — did this approval follow its line",
        "twitter:description": "Where a signature line broke, by row. In the browser only.",
        "description": "Judge an approval ledger on stage order, rank ascending, timeline, completion, delegation, concurrence, registration and returns, and see broken signature lines by row. The ledger never leaves the browser.",
    },
    "__css": "",
    # ── 머리말 · 내비 ─────────────────────────────────────────────
    "대장 넣기로 바로 가기": "Skip to the ledger",
    "결재선 판정": "Signature line check",
    "주요 섹션": "Main sections",
    "대장": "Ledger",
    "판정": "Verdict",
    "결재선": "Signature line",
    "할 일": "To do",
    "보고서": "Report",
    "기준": "Rules",
    "Approvalcheck 홈": "Approvalcheck home",
    # ── 히어로 ───────────────────────────────────────────────────
    "이 결재는": "Did this approval",
    "순서대로 갔나": "follow its line",
    "기안·검토·협조·결재의 대장을 그대로 넣으면 문서마다 여덟 신호 — 단계 순서, 직급 상향, 일시, 결재 완결, 대결과 후결, 협조, 등록과 시행, 반려 — 을 견주어 결재선이 끊긴 자리를 행 번호로 짚습니다. 결재란의 이름과 시각이 서로를 받쳐 주지 않으면 그 문서는 누구의 책임으로도 남지 않습니다. 대장은 저장되지도 전송되지도 않습니다.":
        "Paste an approval ledger as it is: for each document eight signals — stage order, rank ascending, the timeline, completion, acting and post-approval, concurrence, registration and dispatch, and returns — are compared, and the places where the signature line broke are pointed out by row. If the names and times on the approval boxes do not hold each other up, the document stays with no one's responsibility. The ledger is neither stored nor sent.",
    "바로 판정하기": "Judge the sample",
    "내 대장 넣기": "Try my own ledger",
    "판정 기준": "How it judges",
    "판정 신호": "judging signals",
    "표본 문서": "sample documents",
    "결재 단계": "approval steps",
    "전송": "sent",
    "표본 · 한빛공단 2026년 결재 대장": "Sample · Hanbit Corporation 2026 approval ledger",
    "13문서 · 37단계": "13 documents · 37 steps",
    "지적 21건": "21 findings",
    "단계 순서": "Stage order",
    "직급 상향": "Rank ascending",
    "결재 완결": "Completion",
    "등록·시행": "Registration",
    "문서": "Documents",
    "결재 없음": "no approval",
    "대결 사유 없음": "no reason",
    "결재 두 번": "two approvals",
    "미결": "Pending",
    "대결·후결": "Acting & post",
    "높음": "High",
    "표본 결재 대장 판정 요약": "Sample approval ledger verdict summary",
    "여덟 신호 가운데 넷": "Four of the eight signals",
    # ── 01 입력 ─────────────────────────────────────────────────
    "01 — 대장": "01 — Ledger",
    "결재 대장을 그대로 넣으세요": "Paste the approval ledger as it is",
    "머리글 한 줄과 결재 단계마다 한 줄이면 됩니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 그대로 붙여넣어도 됩니다. 문서번호가 같은 줄끼리 한 문서의 결재선으로 묶어 순번 차례로 읽습니다. 대장은 브라우저 안에서만 읽습니다.":
        "One header line and one line per approval step is enough. Commas and tabs both work, and a table copied from a spreadsheet pastes as is. Lines with the same document number are read as one signature line in step order. The ledger is read in the browser only.",
    "문서 결재 대장": "Document approval ledger",
    "대장 파일 고르기": "Choose a ledger file",
    "표본 — 선이 끊긴 대장": "Sample — a ledger with broken lines",
    "표본 — 순서대로 간 대장": "Sample — a ledger that followed its lines",
    "판정하기": "Judge",
    "비우기": "Clear",
    "머리글 예 — 문서번호, 제목, 순번, 단계, 담당자, 직위, 일시, 서명, 처리, 시행번호, 시행일, 비고. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.":
        "Header example — document, title, step, stage, approver, rank, date, sign, result, dispatch, dispatch date, note. Column names may differ slightly; absent columns are skipped.",
    # ── 02 판정 ─────────────────────────────────────────────────
    "02 — 판정": "02 — Verdict",
    "결재선은 한 줄로 이어졌는가": "Did the signature line stay one line",
    "신호별 점수는 문서별 충족 비율의 평균입니다. 여기에 높은 지적이 있는 문서의 비율만큼 감점을 적용합니다 — 결재가 없거나 두 번 있는 문서가 하나라도 있으면 평균이 높아도 그 대장은 책임을 말해 주지 못하기 때문입니다. 점수와 별도로, 높은 지적은 등록·시행 전에 반드시 고칩니다.":
        "Each signal score is the average of the per-document pass rate. A deduction is then applied for the share of documents carrying a high finding — a ledger with even one document that has no approval, or two, cannot speak of responsibility, however high the average. Apart from the score, every high finding must be fixed before registration or dispatch.",
    "결재선 적합성 점수": "Signature line score",
    "보통": "Medium",
    "낮음": "Low",
    "여덟 신호": "Eight signals",
    "발견한 것": "What was found",
    "전체": "All",
    "심각도 필터": "Severity filter",
    # ── 03 결재선 ───────────────────────────────────────────────
    "03 — 결재선": "03 — Signature line",
    "어느 문서의 선이 끊겼나": "Which document's line broke",
    "문서 하나가 결재선 하나입니다. 칸의 순서가 곧 결재의 순서이고, 칸 아래 이름이 그 단계에 서명한 사람입니다. 결재가 없으면 선은 기안에서 멈추고, 결재가 두 번이면 마지막 사람 뒤에 책임이 하나 더 남습니다. 점수가 낮은 문서부터 손보면 대장 전체가 가장 빨리 올라갑니다.":
        "One document is one signature line. The order of the boxes is the order of approval, and the name under each box is the person who signed that step. Without an approval the line stops at the draft; with two approvals one more responsibility sits behind the last name. Fixing the lowest-scoring document first raises the whole ledger fastest.",
    "시행": "Dispatched",
    "문서별 점수": "Score by document",
    "90점 이상": "90 or above",
    "75–90점": "75–90",
    "75점 미만": "under 75",
    "문서별 최종 결재": "Final approval by document",
    "문서번호": "Document",
    "제목": "Title",
    "단계": "Steps",
    "최종 결재자": "Final approver",
    "직위": "Rank",
    "최종 일시": "Final at",
    "시행번호": "Dispatch",
    "점수": "Score",
    # ── 04 할 일 ─────────────────────────────────────────────────
    "04 — 할 일": "04 — To do",
    "이번에 이을 세 선": "Three lines to join now",
    "점수를 가장 많이 잃은 신호부터 정합니다. 결재가 없는 문서는 결재를 받아 선을 끝내고, 두 번 있는 문서는 어느 쪽이 실제 결재인지 가립니다. 고친 뒤 같은 대장을 다시 넣어 점수와 미결 문서 수가 어떻게 움직이는지 남기세요.":
        "Start with the signal that lost the most points. For a document without an approval, obtain it and end the line; for one with two, decide which is the actual approval. After fixing, put the same ledger in again and record how the score and the pending count moved.",
    "확인 목록": "Checklist",
    # ── 05 보고서 ────────────────────────────────────────────────
    "05 — 보고서": "05 — Report",
    "숫자에 조건을 붙여": "Numbers with their conditions",
    "문장마다 그 숫자가 나온 조건(문서 수, 결재 단계 수, 적용한 규칙과 그 근거)을 함께 적습니다. 이 보고서는 결재를 대신하지 않고, 감사와 인수인계 회의에 올릴 근거만 남깁니다.":
        "Every sentence carries the conditions that produced the number — document count, step count, the rules applied and their source. This report does not replace the approval; it leaves the evidence to bring to an audit or handover meeting.",
    "문장 복사": "Copy sentences",
    "Markdown 저장": "Save Markdown",
    "CSV 저장": "Save CSV",
    "인쇄 · PDF": "Print · PDF",
    # ── 06 기준 ─────────────────────────────────────────────────
    "06 — 기준": "06 — Rules",
    "무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
    "결재는 한 줄로, 위로 간다": "Approval runs in one line, upward",
    "「행정업무의 운영 및 혁신에 관한 규정」 제8조(문서의 기안)·제9조(문서의 검토 및 협조)·제10조(문서의 결재)는 기안과 검토·협조를 거쳐 결재권자가 서명으로 결재하도록 하고, 제10조 제3항은 결재할 수 없는 사유가 있을 때 직무를 대리하는 사람이 대결하며 중요한 문서는 사후에 보고하도록 합니다. 이 도구는 한 문서의 단계를 순번대로 놓고, 기안이 첫 단계인지, 결재가 하나인지, 마지막 결재 뒤에 다른 단계가 없는지, 직위가 내려가지 않는지를 봅니다. 대결과 후결은 직위가 낮아도 되는 예외로 두되, 사유와 사후 기록을 함께 요구합니다.":
        "Articles 8 (drafting), 9 (review and concurrence) and 10 (approval) of the Administrative Work Operation and Innovation Regulation require a document to pass through drafting and review or concurrence before the approver signs it, and Article 10(3) lets the person acting for an absent approver approve on their behalf, with important documents reported afterwards. This tool lays a document's steps in step order and checks whether the draft is first, whether there is one approval, whether any step follows the final approval, and whether the rank ever falls. Acting approval and post-approval are allowed to be lower, but only with a reason and a later record.",
    "서명과 시각이 서로를 받쳐야 한다": "Signature and time must hold each other up",
    "모든 단계에 담당자와 서명이 있어야 하고, 일시는 순번을 따라가야 하며 미래일 수 없습니다. 결재 뒤에 시행번호를 붙이고 시행일을 남겨야 그 문서가 세상으로 나간 시점을 알 수 있습니다. 협조 단계에 응답이 없거나 반려한 협조를 지나 결재가 나면, 그 문서는 협조를 받은 것으로 읽히지 않습니다.":
        "Every step needs a person and a signature; times must follow the step order and cannot be in the future. The dispatch number and dispatch date after approval tell when the document left. If a concurrence step has no response, or an approval follows a rejected concurrence, the document does not read as having been concurred.",
    "대장은 남지 않는다": "The ledger does not stay",
    "붙여넣은 대장은 브라우저 안에서만 읽고, 판정이 끝나면 아무것도 저장하지 않습니다. 내려받는 보고서·CSV는 사용자가 직접 저장할 때만 만들어집니다. 표본은 모두 가상 기관의 가상 문서와 가상 인물입니다.":
        "The pasted ledger is read in the browser only, and nothing is stored when the judgment ends. Downloaded reports and CSV files are created only when the user saves them. All samples are fictional documents and people of a fictional institution.",
    "이 도구는 대장에 적힌 값만 봅니다. 서명이 실제로 본인 것인지, 결재권을 가진 사람인지, 문서의 내용이 사실인지, 시행문이 실제로 발송되었는지는 확인하지 못합니다. 기관의 전자문서 처리 규정이 이 기준과 다르면 기관 규정을 먼저 따르세요.":
        "This tool sees only the values written in the ledger. It cannot verify that a signature is the person's own, that the approver held the right to approve, that the document is true, or that it was actually sent. If your institution's electronic document rules differ, follow them first.",
    "기안·검토·협조·결재의 결재 대장을 단계 순서·직급 상향·일시·완결·대결과 후결·협조·등록과 시행·반려의 여덟 신호로 판정하고, 결재선이 끊긴 자리를 행 번호로 짚는 정적 페이지입니다. 대장을 저장하거나 어디로 보내지 않습니다.":
        "A static page that judges an approval ledger on eight signals — stage order, rank ascending, timeline, completion, acting and post-approval, concurrence, registration and dispatch, and returns — and points at broken signature lines by row. It neither stores nor sends the ledger.",
    # ── 바닥글 ───────────────────────────────────────────────────
    "바닥글 링크": "Footer links",
    "GitHub 저장소": "GitHub repository",
    "사용 안내": "How to use",
    "MIT 라이선스": "MIT licence",
    "만든 사람": "Made by",
    "© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Song Chang-gi · MIT License · no personal data (no server)",
    "버전": "Version",
    "· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
    "이 도구는 브라우저에서 대장을 셉니다. JavaScript를 켜 주세요.": "This tool counts the ledger in your browser. Please turn on JavaScript.",
    # ── 메타 ─────────────────────────────────────────────────────
    "기안·검토·협조·결재의 결재 대장을 붙여넣으면 문서마다 단계 순서·직급 상향·일시·결재 완결·대결과 후결·협조·등록과 시행·반려를 여덟 신호로 견주어 결재선이 끊긴 자리를 행 번호로 짚어 줍니다. 대장은 브라우저를 떠나지 않습니다.":
        "Paste an approval ledger and each document is judged on eight signals — stage order, rank ascending, timeline, completion, acting and post-approval, concurrence, registration and dispatch, and returns — with broken signature lines pointed out by row. The ledger never leaves the browser.",
    "이 결재는 순서대로 갔나": "Did this approval follow its line",
    "단계 순서·직급 상향·일시·완결·대결·협조·시행·반려를 여덟 신호로. 대장은 전송되지 않습니다.":
        "Stage order, rank, time, completion, acting approval, concurrence, dispatch and returns on eight signals. The ledger is never sent.",
    "Approvalcheck 화면 — 문서별 결재선과 점수": "Approvalcheck screen — signature lines and scores",
    "Approvalcheck — 이 결재는 순서대로 갔나": "Approvalcheck — did this approval follow its line",
    "끊긴 결재선을 행 번호로. 브라우저 안에서만.": "Broken signature lines, by row. In the browser only.",
}


def main() -> None:
    out = ROOT / "data" / "i18n-ko-en.json"
    out.write_text(json.dumps(DICT, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{len(DICT) - 3} keys → {out.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
