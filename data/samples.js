/*!
 * samples.js — Approvalcheck 표본 결재 대장. 한빛공단의 가상 문서다. 가상 기관·가상 인물.
 * 모든 이름·문서번호는 지어낸 것이다.
 */

const HEAD = "문서번호,제목,순번,단계,담당자,직위,일시,서명,처리,시행번호,시행일,비고";

const KO_BAD = HEAD + `
DOC-2026-101,예산 집행 계획,1,기안,김서연,주무관,2026-03-02 09:10,서명,기안,,
DOC-2026-101,,2,검토,박정우,팀장,2026-03-02 14:00,서명,승인,,
DOC-2026-101,,3,결재,이도현,과장,2026-03-03 10:00,서명,승인,시행-2026-0412,2026-03-03,
DOC-2026-102,시설 보수 계획,1,기안,김서연,주무관,2026-04-01 09:00,서명,기안,,
DOC-2026-102,,2,검토,박정우,팀장,2026-04-01 15:00,서명,승인,,
DOC-2026-102,,3,결재,최민지,주무관,2026-04-02 10:00,서명,승인,시행-2026-0501,2026-04-02,
DOC-2026-103,민원 회신,1,기안,김서연,주무관,2026-04-10 09:00,서명,기안,,
DOC-2026-103,,2,검토,박정우,팀장,2026-04-10 11:00,서명,승인,,
DOC-2026-104,연구 용역 협조,1,기안,김서연,주무관,2026-05-04 09:00,서명,기안,,
DOC-2026-104,,2,협조,정하늘,사무관,2026-05-04 13:00,서명,반려,,
DOC-2026-104,,3,결재,이도현,과장,2026-05-05 10:00,서명,승인,시행-2026-0601,2026-05-05,
DOC-2026-105,출장 중 대결,1,기안,김서연,주무관,2026-05-12 09:00,서명,기안,,
DOC-2026-105,,2,검토,박정우,팀장,2026-05-12 11:00,서명,승인,,
DOC-2026-105,,3,대결,최민지,서기관,2026-05-13 09:00,서명,승인,시행-2026-0630,2026-05-13,
DOC-2026-106,긴급 후결,1,기안,김서연,주무관,2026-05-20 09:00,서명,기안,,
DOC-2026-106,,2,후결,이도현,과장,2026-05-20 18:00,서명,승인,시행-2026-0701,2026-05-20,
DOC-2026-107,행사 결과 보고,1,기안,김서연,주무관,2026-06-01 09:00,서명,기안,,
DOC-2026-107,,2,검토,박정우,팀장,2026-06-01 10:00,서명,승인,,
DOC-2026-107,,3,결재,이도현,과장,2026-06-03 10:00,서명,승인,시행-2026-0412,2026-06-02,
DOC-2026-108,예산 변경 요청,1,기안,김서연,주무관,2026-06-10 09:00,서명,기안,,
DOC-2026-108,,2,반려,이도현,과장,2026-06-10 15:00,서명,,,,
DOC-2026-109,규정 개정,1,검토,박정우,팀장,2026-07-01 09:00,서명,승인,,
DOC-2026-109,,2,기안,김서연,주무관,2026-07-01 10:00,서명,기안,,
DOC-2026-109,,3,결재,이도현,과장,2026-07-02 10:00,서명,승인,시행-2026-0801,2026-07-02,
DOC-2026-109,,4,결재,최민지,서기관,2026-07-02 15:00,서명,승인,,
DOC-2026-110,연말 계획,1,기안,김서연,주무관,2026-08-01 09:00,서명,기안,,
DOC-2026-110,,2,검토,박정우,팀장,2026-08-01 10:00,서명,승인,,
DOC-2026-110,,3,결재,이도현,과장,2027-01-05 10:00,서명,승인,시행-2026-0901,2026-08-02,
DOC-2026-111,장비 구입,1,기안,김서연,주무관,2026-08-10 09:00,서명,기안,,
DOC-2026-111,,2,검토,박정우,팀장,2026-08-10 11:00,서명,승인,,
DOC-2026-111,,3,결재,이도현,과장,2026-08-11 10:00,,,시행-2026-0902,2026-08-11,
DOC-2026-112,교육 훈련 협조,1,기안,김서연,주무관,2026-09-01 09:00,서명,기안,,
DOC-2026-112,,2,협조,정하늘,사무관,2026-09-01 11:00,서명,,,
DOC-2026-112,,3,결재,이도현,과장,2026-09-02 10:00,서명,승인,시행-2026-1001,2026-09-02,
가안,임시 계획,1,기안,김서연,주무관,2026-09-10 09:00,서명,기안,,
가안,,2,검토,박정우,팀장,2026-09-10 10:00,서명,승인,,
가안,,3,결재,이도현,과장,2026-09-11 10:00,서명,승인,시행-2026-1002,2026-09-11,`;

const KO_CLEAN = HEAD + `
DOC-2026-201,기록관리 교육 계획,1,기안,김서연,주무관,2026-10-01 09:10,서명,기안,,
DOC-2026-201,,2,검토,박정우,팀장,2026-10-01 14:00,서명,승인,,
DOC-2026-201,,3,결재,이도현,과장,2026-10-02 10:00,서명,승인,시행-2026-1101,2026-10-02,
DOC-2026-202,기관 방문 협조,1,기안,김서연,주무관,2026-10-06 09:00,서명,기안,,
DOC-2026-202,,2,검토,박정우,팀장,2026-10-06 11:00,서명,승인,,
DOC-2026-202,,3,협조,정하늘,사무관,2026-10-06 15:00,서명,동의,,
DOC-2026-202,,4,결재,이도현,과장,2026-10-07 10:00,서명,승인,시행-2026-1102,2026-10-07,
DOC-2026-203,출장 중 대결 문서,1,기안,김서연,주무관,2026-10-12 09:00,서명,기안,,
DOC-2026-203,,2,검토,박정우,팀장,2026-10-12 11:00,서명,승인,,
DOC-2026-203,,3,대결,최민지,서기관,2026-10-13 09:00,서명,승인,시행-2026-1103,2026-10-13,과장 출장으로 대결
DOC-2026-204,긴급 후결 문서,1,기안,김서연,주무관,2026-10-20 09:00,서명,기안,,
DOC-2026-204,,2,후결,이도현,과장,2026-10-20 18:00,서명,승인,시행-2026-1104,2026-10-21,사후 승인 2026-10-21
DOC-2026-205,예산 변경 요청,1,기안,김서연,주무관,2026-11-02 09:00,서명,기안,,
DOC-2026-205,,2,반려,이도현,과장,2026-11-02 15:00,서명,반려,,,예산 근거가 부족하여 반려
DOC-2026-206,연말 정산 계획,1,기안,김서연,주무관,2026-11-10 09:00,서명,기안,,
DOC-2026-206,,2,검토,박정우,팀장,2026-11-10 13:00,서명,승인,,
DOC-2026-206,,3,결재,이도현,과장,2026-11-11 10:00,서명,승인,시행-2026-1106,2026-11-11,`;

const EN_BAD = `document,title,step,stage,approver,rank,date,sign,result,dispatch,dispatch date,note
DOC-2026-101,Budget execution plan,1,Draft,Seoyeon Kim,Staff officer,2026-03-02 09:10,signed,draft,,
DOC-2026-101,,2,Review,Jungwoo Park,Team leader,2026-03-02 14:00,signed,approved,,
DOC-2026-101,,3,Approval,Dohyun Lee,Division head,2026-03-03 10:00,signed,approved,2026-D-0412,2026-03-03,
DOC-2026-102,Facility repair plan,1,Draft,Seoyeon Kim,Staff officer,2026-04-01 09:00,signed,draft,,
DOC-2026-102,,2,Review,Jungwoo Park,Team leader,2026-04-01 15:00,signed,approved,,
DOC-2026-102,,3,Approval,Minji Choi,Staff officer,2026-04-02 10:00,signed,approved,2026-D-0501,2026-04-02,
DOC-2026-103,Civil complaint reply,1,Draft,Seoyeon Kim,Staff officer,2026-04-10 09:00,signed,draft,,
DOC-2026-103,,2,Review,Jungwoo Park,Team leader,2026-04-10 11:00,signed,approved,,
DOC-2026-104,Research service concurrence,1,Draft,Seoyeon Kim,Staff officer,2026-05-04 09:00,signed,draft,,
DOC-2026-104,,2,Concurrence,Haneul Jung,Manager,2026-05-04 13:00,signed,rejected,,
DOC-2026-104,,3,Approval,Dohyun Lee,Division head,2026-05-05 10:00,signed,approved,2026-D-0601,2026-05-05,
DOC-2026-105,Acting approval while away,1,Draft,Seoyeon Kim,Staff officer,2026-05-12 09:00,signed,draft,,
DOC-2026-105,,2,Review,Jungwoo Park,Team leader,2026-05-12 11:00,signed,approved,,
DOC-2026-105,,3,Acting approval,Minji Choi,Deputy director,2026-05-13 09:00,signed,approved,2026-D-0630,2026-05-13,
DOC-2026-106,Urgent post-approval,1,Draft,Seoyeon Kim,Staff officer,2026-05-20 09:00,signed,draft,,
DOC-2026-106,,2,Post-approval,Dohyun Lee,Division head,2026-05-20 18:00,signed,approved,2026-D-0701,2026-05-20,
DOC-2026-107,Event result report,1,Draft,Seoyeon Kim,Staff officer,2026-06-01 09:00,signed,draft,,
DOC-2026-107,,2,Review,Jungwoo Park,Team leader,2026-06-01 10:00,signed,approved,,
DOC-2026-107,,3,Approval,Dohyun Lee,Division head,2026-06-03 10:00,signed,approved,2026-D-0412,2026-06-02,
DOC-2026-108,Budget change request,1,Draft,Seoyeon Kim,Staff officer,2026-06-10 09:00,signed,draft,,
DOC-2026-108,,2,Returned,Dohyun Lee,Division head,2026-06-10 15:00,signed,,,,
DOC-2026-109,Rule revision,1,Review,Jungwoo Park,Team leader,2026-07-01 09:00,signed,approved,,
DOC-2026-109,,2,Draft,Seoyeon Kim,Staff officer,2026-07-01 10:00,signed,draft,,
DOC-2026-109,,3,Approval,Dohyun Lee,Division head,2026-07-02 10:00,signed,approved,2026-D-0801,2026-07-02,
DOC-2026-109,,4,Approval,Minji Choi,Deputy director,2026-07-02 15:00,signed,approved,,
DOC-2026-110,Year-end plan,1,Draft,Seoyeon Kim,Staff officer,2026-08-01 09:00,signed,draft,,
DOC-2026-110,,2,Review,Jungwoo Park,Team leader,2026-08-01 10:00,signed,approved,,
DOC-2026-110,,3,Approval,Dohyun Lee,Division head,2027-01-05 10:00,signed,approved,2026-D-0901,2026-08-02,
DOC-2026-111,Equipment purchase,1,Draft,Seoyeon Kim,Staff officer,2026-08-10 09:00,signed,draft,,
DOC-2026-111,,2,Review,Jungwoo Park,Team leader,2026-08-10 11:00,signed,approved,,
DOC-2026-111,,3,Approval,Dohyun Lee,Division head,2026-08-11 10:00,,,2026-D-0902,2026-08-11,
DOC-2026-112,Training concurrence,1,Draft,Seoyeon Kim,Staff officer,2026-09-01 09:00,signed,draft,,
DOC-2026-112,,2,Concurrence,Haneul Jung,Manager,2026-09-01 11:00,signed,,,
DOC-2026-112,,3,Approval,Dohyun Lee,Division head,2026-09-02 10:00,signed,approved,2026-D-1001,2026-09-02,
Draft,Temporary plan,1,Draft,Seoyeon Kim,Staff officer,2026-09-10 09:00,signed,draft,,
Draft,,2,Review,Jungwoo Park,Team leader,2026-09-10 10:00,signed,approved,,
Draft,,3,Approval,Dohyun Lee,Division head,2026-09-11 10:00,signed,approved,2026-D-1002,2026-09-11,`;

const EN_CLEAN = `document,title,step,stage,approver,rank,date,sign,result,dispatch,dispatch date,note
DOC-2026-201,Records training plan,1,Draft,Seoyeon Kim,Staff officer,2026-10-01 09:10,signed,draft,,
DOC-2026-201,,2,Review,Jungwoo Park,Team leader,2026-10-01 14:00,signed,approved,,
DOC-2026-201,,3,Approval,Dohyun Lee,Division head,2026-10-02 10:00,signed,approved,2026-D-1101,2026-10-02,
DOC-2026-202,Agency visit concurrence,1,Draft,Seoyeon Kim,Staff officer,2026-10-06 09:00,signed,draft,,
DOC-2026-202,,2,Review,Jungwoo Park,Team leader,2026-10-06 11:00,signed,approved,,
DOC-2026-202,,3,Concurrence,Haneul Jung,Manager,2026-10-06 15:00,signed,agreed,,
DOC-2026-202,,4,Approval,Dohyun Lee,Division head,2026-10-07 10:00,signed,approved,2026-D-1102,2026-10-07,
DOC-2026-203,Acting approval document,1,Draft,Seoyeon Kim,Staff officer,2026-10-12 09:00,signed,draft,,
DOC-2026-203,,2,Review,Jungwoo Park,Team leader,2026-10-12 11:00,signed,approved,,
DOC-2026-203,,3,Acting approval,Minji Choi,Deputy director,2026-10-13 09:00,signed,approved,2026-D-1103,2026-10-13,Acting because the division head is on a trip
DOC-2026-204,Urgent post-approval document,1,Draft,Seoyeon Kim,Staff officer,2026-10-20 09:00,signed,draft,,
DOC-2026-204,,2,Post-approval,Dohyun Lee,Division head,2026-10-20 18:00,signed,approved,2026-D-1104,2026-10-21,Post-approval recorded on 2026-10-21
DOC-2026-205,Budget change request,1,Draft,Seoyeon Kim,Staff officer,2026-11-02 09:00,signed,draft,,
DOC-2026-205,,2,Returned,Dohyun Lee,Division head,2026-11-02 15:00,signed,rejected,,,Returned for lack of a budget basis
DOC-2026-206,Year-end settlement plan,1,Draft,Seoyeon Kim,Staff officer,2026-11-10 09:00,signed,draft,,
DOC-2026-206,,2,Review,Jungwoo Park,Team leader,2026-11-10 13:00,signed,approved,,
DOC-2026-206,,3,Approval,Dohyun Lee,Division head,2026-11-11 10:00,signed,approved,2026-D-1106,2026-11-11,`;

export function sample(kind, lang = "ko") {
  const en = lang === "en";
  if (kind === "clean") return en ? EN_CLEAN : KO_CLEAN;
  return en ? EN_BAD : KO_BAD;
}
