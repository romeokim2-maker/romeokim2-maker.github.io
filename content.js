/* =====================================================================
   홈페이지 내용 파일 — 이 파일만 고치면 사이트 내용이 바뀝니다.
   ---------------------------------------------------------------------
   · 글자는 반드시 "따옴표" 안에 씁니다.
   · 항목과 항목 사이에는 쉼표(,)를 넣습니다.
   · 새 자료를 추가하려면 { ... } 한 덩어리를 복사해 붙여넣고 고치면 됩니다.
   · link 에는 구글 드라이브, 패들렛, 유튜브 등 공유 주소를 넣습니다.
   · date 는 "2026-12-07" 처럼 씁니다. (최근 자료 순서에 쓰입니다)
   ===================================================================== */

const SITE = {
  owner: "Grizzly",
  title: "Grizzly's Den",
  intro: "물리 수업, 연구부 업무, 직접 만드는 게임과 도구를 한곳에 모아 두는 Grizzly의 곰굴입니다.",
  footer: "© 2026 Grizzly",

  /* ── 새 소식: 위에 쓸수록 먼저 보입니다 ── */
  news: [
    { date: "2026-12-07", text: "Grizzly's Den 문을 열었습니다. 수업 자료부터 하나씩 옮기는 중입니다." }
  ],

  /* ── 자주 쓰는 바로가기 ── */
  quickLinks: [
    { title: "구글 클래스룸", link: "https://classroom.google.com" },
    { title: "구글 드라이브", link: "https://drive.google.com" },
    { title: "패들렛", link: "https://padlet.com" },
    { title: "PhET 시뮬레이션", link: "https://phet.colorado.edu/ko/" }
  ],

  /* ── 수업: 2026학년도 담당 과목 ── */
  lessons: [
    {
      group: "방과후: 삼성 특채 자기소개서",
      slides: "https://claude.ai/artifact/DUJcwe4PfuTHyHSJKUKPYk",
      note: "18차시 (2027년 1월 4일~15일)",
      items: [
        { title: "자기소개서 작성·제출하기", desc: "7개 항목을 글자 수를 보며 작성하고 제출합니다. 학번·이름으로 내 제출본과 선생님 의견을 불러올 수 있어요.", type: "제출", link: "https://script.google.com/macros/s/AKfycbyc6NRmgfTXLK2dqkCrELUNm6FBx-gRR_-quJaLyApclrgqdjevt9n3XI22c1u4BNrq/exec", date: "2026-12-20", tags: ["방과후", "자기소개서", "삼성"] },
        { title: "첨삭지·경험 목록 출력 (교사용)", desc: "교사 암호로 들어가 학생 제출본을 A4 첨삭지(1인 2쪽)로, 경험 목록 10개를 A4 1쪽으로 확인·출력합니다.", type: "교사용", link: "https://romeokim2-maker.github.io/samsung/teacher/", date: "2026-12-23", tags: ["방과후", "첨삭", "출력"] },
        { title: "반도체 단원별 퀴즈 (OX·단답형)", desc: "학번과 이름을 쓰고 1단원부터 차례대로 OX와 단답형을 풀어요. 한 단원을 끝내면 다음 단원이 열려요. 틀린 문제는 교과서 쪽수를 보고 다시 풀 수 있어요.", type: "퀴즈", link: "https://romeokim2-maker.github.io/quiz/", date: "2026-12-23", tags: ["방과후", "반도체", "퀴즈"] },
        { title: "반도체 퀴즈 진도 현황 (교사용)", desc: "교사 암호로 들어가 학생마다 몇 단원까지 공부했는지, 단원별 점수와 틀린 문제를 봅니다. 문제지·정답지도 여기서 인쇄합니다.", type: "교사용", link: "https://romeokim2-maker.github.io/quiz/teacher/", date: "2026-12-23", tags: ["방과후", "반도체", "진도"] }
      ]
    },
    {
      group: "고2 물리학",
      note: "2026학년도 1학기",
      items: [
      ]
    },
    {
      group: "고1 통합과학2",
      note: "2026학년도 2학기",
      items: [
      ]
    },
    {
      group: "고2 전자기와 양자",
      note: "2026학년도 2학기",
      items: [
      ]
    }
  ],

  /* ── 연구부 업무: 업무 폴더 구조를 바탕으로 정리. link 에 공유 링크를 넣으세요.
     ※ 공개 사이트이므로 내부 공문·개인정보가 담긴 파일은 링크하지 마세요. ── */
  research: [
    {
      group: "연구기획 · 교육과정",
      note: "운영계획, 편제표, 부서 운영",
      items: [
      ]
    },
    {
      group: "평가 · 학업성적관리",
      note: "평가계획, 정기시험, 성적처리",
      items: [
      ]
    },
    {
      group: "기초학력 · 최소성취수준",
      note: "진단과 보장지도",
      items: [
      ]
    },
    {
      group: "연수 · 장학 · 전학공",
      note: "교원 연수, 수업 공개, 전문적 학습공동체",
      items: [
      ]
    },
    {
      group: "학교평가 · 사업 · 예산",
      note: "학교평가, 공모 사업, 자율예산, 물품",
      items: [
      ]
    },
    {
      group: "과학업무 · 기타",
      note: "과학 업무, 각종 공문, 인수인계",
      items: [
      ]
    }
  ],

  /* ── 개인 프로젝트: progress 는 0~100 (진행률 %) ── */
  projects: [
    { title: "어린이 놀이터", desc: "아이들을 위한 게임 모음 앱. 동물·바다·과일 십자말 풀이와 그림-낱말(한글·영어) 짝 맞추기 기억력 게임.", status: "완료", progress: 100, date: "2026-12-01", tags: ["게임", "어린이", "웹앱"],
      /* 비밀번호로 잠근 링크. 링크나 비밀번호를 바꾸려면 Claude에게 요청하세요. */
      secret: { salt: "VmJVos7HhcbkcyEwv2e1GQ==", iv: "h7z3sxZHqks7FUoe", data: "Qr3/L5kExWuoSwkPAmAqc3Mctneag2J3w1rQe7fkkYub8ymI34fbRJVOXtnOqho5" } }
  ]
};
