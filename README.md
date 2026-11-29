# OfChurch.github.io

오브처치(_of Church) 웹사이트: https://ofchurch.github.io/

빌드 과정 없는 정적 사이트예요. `main` 브랜치에 push하면 GitHub Pages가 1–2분 안에 반영합니다.

## 페이지

| 주소 | 파일 | 내용 |
|---|---|---|
| `/` | `index.html` | 홈. 로고, 말씀, 사역 신청과 소개 버튼, 팀원 지원, 유튜브, 인스타그램, 문의 |
| `/about/` | `about/index.html` | 소개. About OF CHURCH, 대표, 찬양 사역 신청 안내 |
| `/apply/` | `apply/index.html` | 찬양 사역 신청 안내. 유의 사항, 신청 방법 |
| `/join/` | `join/index.html` | 팀원 지원. 지원 분야, 지원 방법 |
| (없는 주소) | `404.html` | 안내 페이지. 경로는 모두 `/`로 시작하는 절대경로여야 해요 |

각 페이지는 `<section class="screen">` 단위로 나뉘어 있어요. 섹션 하나가 폰 한 화면(헤더 아래 전체)을 채워요.
- PC(마우스·트랙패드): 휠 한 번에 한 섹션씩 넘어가고 헤더 밑선에 맞춰 멈춰요.
- 폰(터치): 평소 웹페이지처럼 자유롭게 밀려요. 아래 가운데 버튼을 누르면 다음 섹션으로 넘어가요.

공통 스타일은 `css/site.css`, 복사·공유·섹션 넘기기·인앱 브라우저 안내는 `js/site.js`에 있어요.
CSS나 JS를 고치면 각 HTML의 `?v=20261130a` 값을 바꿔 주세요. 그래야 방문자 브라우저 캐시가 갱신돼요.

## 팝업 (`js/popup-config.js`)

홈에 들어오면 뜨는 안내 팝업이에요. 이 파일 하나만 고치면 돼요.

| 하고 싶은 것 | 고칠 곳 |
|---|---|
| 팝업 끄기 | `enabled: false` |
| 정해진 날까지만 띄우기 | `until: "2027-02-28"` (비우면 계속) |
| 다른 페이지에서도 띄우기 | `pages: ["/", "/about/"]`, 전체는 `["*"]` |
| 문구·버튼 바꾸기 | `title`, `body`, `button`, `link`. `*별표*`로 감싼 말은 파란색 강조, 줄바꿈은 `\n` |
| 내용을 새로 바꿨을 때 | `id`도 새 값으로. "오늘 하루 보지 않기"를 누른 사람에게도 다시 보여요 |
| 로고의 빛 멈추기 | `motion: false` |

- 미리 보기: 주소 끝에 `?popup=1`을 붙이면 꺼 둔 상태에서도, 이미 닫았어도 보여요.
- 닫으면 그 방문 동안은 다시 뜨지 않고, "오늘 하루 보지 않기"는 그날 자정까지예요.
- 이 파일을 고친 뒤 실제 사이트에 반영되기까지 최대 10분쯤 걸릴 수 있어요(브라우저 캐시).
- 팝업 화면과 동작은 `js/popup.js`, 스타일은 `css/site.css`의 `.pop` 부분에 있어요.

## 자주 바꾸는 것

- **대표 사진**: 두 가지 크롭이 들어가 있어요. 바꿀 때는 같은 이름과 비율로 덮어쓰면 돼요.
  - `img/photos/pastor-800.jpg`, `pastor-1200.jpg`(흑백, 세로 4:5): PC와 가로로 눕힌 태블릿의 반반 화면용
  - `img/photos/pastor-wide-800.jpg`, `pastor-wide-1600.jpg`(흑백, 가로 3:2): 폰용. 상반신과 강대상이 함께 보이는 넓은 컷
- **현장 사진**: `img/photos/`에 흑백으로 들어 있어요(이름-land-1600/2400: PC용 16:9, 이름-port-720/1080: 폰용 9:16). 바꿀 때는 같은 이름과 크기로 덮어쓰면 돼요. 사진 화면은 각 페이지의 `photo-screen` 섹션이에요.
  - `hall`: 홈(링크 칸 배경), `lyrics`: 소개, `above`: 사역 신청, `frame`·`band`: 팀원 지원
  - `notes-phone`(3:2), `notes-wide`(3:1): 사역 신청 `[유의 사항]` 글 아래에서 올라오는 사진(`foot-photo`). 화면에 남는 높이만큼만 보여요.
  - `together`: 소개 마지막 화면("함께 교회를 세워갑시다!")의 배경. 폰용(port)과 PC용(land)이 서로 다른 사진이고, 글자가 아래쪽 어두운 부분에 놓이도록 잘라 둔 거예요.
- **신청서**: 구글 드라이브에 올린 원본 .docx로 연결돼 있어요.
  - 다운로드 버튼: `drive.google.com/uc?export=download&id=<ID>` (드라이브의 원본 파일을 그 이름 그대로 받음)
  - 구글 문서로 보기: `docs.google.com/document/d/<ID>/edit?usp=sharing`
  - 사역신청서 `1lxzZpa4qqPn2FT4kalMSdUuEhFbglf8D` (`_of.church(오브처치)사역신청서_00교회.docx`)
  - 팀원 신청서 `1NvpsRl_UygKZEUzV0hh_688gD_7J-Fc_` (`_of.church_팀원_신청서.docx`)
  - 신청서를 새 파일로 바꾸면 이 ID를 `apply/index.html`, `join/index.html`에서 바꿔 주세요.
  - 두 문서의 공유 설정은 **"링크가 있는 모든 사용자"**로 유지해 주세요. 제한으로 바꾸면 카카오톡이나 인스타그램 안에서 열 때 로그인 화면에 막혀요.
- **영문 제목 서체(Archivo)**: 실제로 쓰는 글자만 받아오도록 `text=` 값으로 잘라 두었어요(`ABCDFHILORUbotu‘’`). 영문 제목에 새 글자를 쓰면 이 값에도 추가해 주세요.

## 로고 파일 (`img/brand/`)

인스타그램 프로필 로고를 원본에 맞춰 벡터로 다시 그린 파일이에요.
O·C는 원, F·H는 사각형과 슬릿으로 측정해 만들었고, O 안의 "BUILD A CHURCH"는 Jost(OFL) 글꼴을 윤곽선으로 바꾼 거예요.

| 파일 | 용도 |
|---|---|
| `ofch.svg` | 흰 로고, 어두운 배경용 |
| `ofch-black.svg` | 검정 로고, 밝은 배경용 |
| `ofch-solid.svg` | O 속 글자 없는 버전, 아주 작은 크기용 |
| `ofch-badge.svg` | 검정 원형 프로필 |
| `ofch-1080.png` | 인스타그램 프로필 업로드용 1080px |
| `favicon.svg`, `/favicon.ico`, `/img/apple-touch-icon.png` | 브라우저 아이콘 |

공유 미리보기 이미지는 `img/og.jpg`(1200×630)예요.
