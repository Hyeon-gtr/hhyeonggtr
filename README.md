# HYEON Portfolio

HYEON의 개인 기타리스트 프로필, 세션 문의 페이지, 링크-in-bio 허브로 쓰기 위한 정적 웹사이트입니다. 최신 작업물은 Instagram을 메인 라이브 포트폴리오로 연결하고, 이 사이트는 프로필/문의 허브 역할을 합니다. 백엔드 없이 GitHub + Vercel에 배포할 수 있고, 일반 내용은 Admin Mode에서 수정한 뒤 `data.json`으로 내보내는 방식입니다.

## 1. 로컬에서 실행하기

`index.html`을 더블클릭해서 열면 `data.json`을 읽지 못할 수 있습니다. 아래처럼 로컬 서버로 여는 방식을 권장합니다.

```bash
cd "프로젝트 폴더 경로"
python3 -m http.server 8010
```

`cd`한 폴더 안에 `index.html`, `style.css`, `app.js`, `data.json`, `README.md`, `assets/`가 바로 보여야 합니다. 압축을 풀었을 때 `hyeon_portfolio_full_photo_fixed/` 폴더가 생기면 그 폴더 안에서 서버를 실행하세요.

브라우저에서 엽니다.

```text
http://localhost:8010
```

VS Code를 쓴다면 Live Server 확장으로 열어도 됩니다.

## 2. Admin Mode 열기

사이트 상단 또는 푸터의 `Admin` 버튼을 누릅니다.

단축키:

```text
Ctrl + Shift + A
```

Mac:

```text
Command + Shift + A
```

기본 비밀번호:

```text
akxoddl104
```

이 비밀번호는 강한 보안 기능이 아닙니다. 정적 사이트에서 로컬 편집 화면을 열기 위한 간단한 도구입니다.

## 3. Admin Mode에서 할 수 있는 일

Admin은 탭으로 나뉘어 있습니다.

- `Site / Header`: 사이트 이름, 로고, 이미지 경로, 기본 테마, 섹션 제목
- `Hero`: 첫 화면 문구, 버튼, 짧은 태그
- `Banners`: 공지 배너 추가/삭제/숨김
- `About`: 소개 문단
- `Strengths`: 강점 카드 추가/삭제/숨김
- `Gear`: 장비 카드 추가/삭제/숨김
- `Playing Style`: 사운드 설명, 장르/톤/셋업 태그
- `Teams / Projects`: 팀/프로젝트 추가/삭제/링크 관리
- `Instagram`: embed/manual 모드, 계정, 프로필 URL, embed 코드
- `Gallery`: 사진 카드 관리
- `Contact / Inquiry Form`: 연락처 링크와 사이트 문의 폼 관리
- `Footer`: 슬로건, 저작권
- `Advanced JSON`: 백업용 전체 JSON 편집

일반 수정은 앞쪽 탭의 입력칸을 사용하세요. `Advanced JSON`은 고급 수정이나 백업 확인용입니다.

## 4. 다국어 텍스트 수정

다국어 입력은 언어별로 나뉘어 있습니다.

- `KR`: 한국어
- `EN`: English
- `JP`: 日本語
- `中文`: Chinese

섹션 제목, 히어로 문구, 소개 문단, 카드 설명, 갤러리 캡션, 문의 폼 문구 등을 각 언어별로 수정할 수 있습니다.

## 5. 섹션 제목 바꾸기

`Site / Header` 탭의 `Section Labels`에서 큰 섹션 제목과 editorial label을 바꿀 수 있습니다.

예시:

- `ISSUE`
- `PROFILE NOTES`
- `GEAR INDEX`
- `SOUND INDEX`
- `SESSION NOTES`
- `PROJECT DIRECTORY`
- `FIELD ARCHIVE`
- `PRESS CONTACT`

HTML을 직접 수정하지 않아도 됩니다.

## 6. 이미지 추가 방법

이미지 파일은 아래 폴더 중 하나에 넣습니다.

```text
assets/logo/
assets/images/
assets/gallery/
assets/instagram/
```

Admin Mode의 이미지 경로 입력칸에는 상대 경로를 입력합니다.

```text
assets/gallery/live-01.jpg
assets/images/profile.jpg
assets/logo/hyeon-logo.png
```

사용하지 말아야 할 예:

```text
/Users/name/Desktop/photo.jpg
```

이미지 파일이 없거나 경로가 비어 있으면 `HERO IMAGE PENDING`, `GEAR PHOTO PENDING`, `TEAM IMAGE PENDING` 같은 placeholder가 표시됩니다.

이미지 정리가 어렵다면 ChatGPT/Codex에게 “이 이미지를 assets/gallery에 넣고 data.json 경로를 맞춰줘”라고 요청해도 됩니다.

## 7. 이미지 업데이트 흐름

1. 이미지를 `assets/` 안의 알맞은 폴더에 넣습니다.
2. Admin Mode에서 상대 경로를 입력합니다.
3. 화면에서 placeholder가 실제 이미지로 바뀌는지 확인합니다.
4. `Download data.json`으로 수정본을 저장합니다.
5. 이미지 파일과 새 `data.json`을 GitHub에 올립니다.
6. Vercel이 다시 배포합니다.

## 8. Teams / Projects 관리

`Teams / Projects` 탭에서 팀이나 프로젝트를 추가할 수 있습니다.

각 항목은 아래를 수정할 수 있습니다.

- 이름
- 역할
- 설명
- 이미지/로고 경로
- 태그
- 링크
- 표시 여부

이미지가 없으면 `TEAM IMAGE PENDING`이 표시됩니다.

## 9. Gear 관리

`Gear` 탭에서 장비 카드를 추가하거나 숨길 수 있습니다.

각 항목은 아래를 수정할 수 있습니다.

- 장비 이름
- 카테고리
- 설명
- 이미지 경로
- 태그
- 표시 여부

이미지가 없으면 `GEAR PHOTO PENDING`이 표시됩니다.

## 10. Instagram 사용법

추천 방식은 `embed` 모드입니다. Behold, Elfsight, LightWidget 같은 외부 Instagram feed widget 서비스를 쓰고, 그 embed 코드를 Admin의 `Instagram` 탭에 붙여 넣습니다.

기본 계정:

```text
@hhyeon_0302
```

프로필 URL:

```text
https://www.instagram.com/hhyeon_0302/
```

embed 코드는 로컬 미리보기보다 Vercel 배포 후 더 잘 작동하는 경우가 있습니다. embed 코드가 비어 있어도 `Instagram에서 포트폴리오 보기` 버튼은 항상 보입니다.

manual 모드는 fallback입니다. 외부 위젯을 쓰지 않을 때만 postcard 카드를 직접 관리하세요.

## 11. 사이트 문의 폼

Contact 섹션에는 사이트 안에서 작성하는 문의 폼이 있습니다.

기본 수신 이메일:

```text
kevin104@naver.com
```

현재 기본 모드는 `formsubmit`입니다. 방문자가 폼을 제출하면 사이트 안에서 FormSubmit AJAX 엔드포인트로 전송됩니다. 방문자의 메일 앱을 열지 않습니다.

- Name
- Email or Instagram
- Project Type
- Deadline
- Message

파일 업로드는 넣지 않았습니다. 정적 사이트라 서버에 파일을 받을 수 없기 때문입니다.

첫 FormSubmit 전송 시 `kevin104@naver.com` 메일함에서 FormSubmit 확인 메일을 승인해야 할 수 있습니다.

현재 `formsubmit` 모드에서는 Resend API key나 Vercel 환경 변수가 필요하지 않습니다.

`api/contact.js`는 나중에 Resend 방식으로 다시 전환할 가능성을 위해 남겨둔 파일입니다. 나중에 Resend로 되돌리려면 `contactForm.formMode`를 `api`로 바꾸고 Vercel 환경 변수에 아래 값을 설정한 뒤 다시 배포하세요.

```text
RESEND_API_KEY=Resend에서 발급한 API key
CONTACT_FROM_EMAIL=HYEON Portfolio <인증된_발신주소>
CONTACT_TO_EMAIL=kevin104@naver.com
```

`python3 -m http.server 8010`으로도 화면과 FormSubmit 제출 흐름을 확인할 수 있습니다. 실제 메일 수신 여부는 배포 후 FormSubmit 확인 메일 승인 상태에 따라 달라질 수 있습니다.

## 12. 외부 폼 모드

나중에 Google Form, Tally, Formspree 같은 외부 폼 서비스를 쓰고 싶다면 `Contact / Inquiry Form` 탭에서 설정할 수 있습니다.

- `Form mode`: `external`
- `External form action URL`: 외부 폼 action URL

URL이 없거나 유효하지 않으면 현재 기본 FormSubmit 방식이 사용됩니다.

## 13. 테마 설정

공개 사이트 상단의 `LIGHT / DARK / SYS` 버튼으로 테마를 바꿀 수 있습니다.

- `LIGHT`: 밝은 종이 느낌
- `DARK`: 어두운 빈티지 편집지 느낌
- `SYS`: 운영체제 설정을 따름

선택한 테마는 브라우저에 저장됩니다. 기본 테마는 Admin의 `Site / Header` 탭에서 바꿀 수 있습니다.

## 14. data.json 내보내기

Admin에서 수정한 내용은 자동으로 GitHub에 저장되지 않습니다. 아래 버튼을 사용해야 합니다.

- `Copy JSON`: 현재 데이터를 복사
- `Download data.json`: 새 `data.json` 다운로드
- `Import JSON`: 기존 JSON 가져오기
- `Reset`: 처음 불러온 상태로 되돌리기

보통 흐름:

1. 로컬 사이트 실행
2. Admin Mode에서 수정
3. `Download data.json`
4. 기존 `data.json` 교체
5. GitHub에 업로드
6. Vercel 재배포 확인

## 15. Vercel 배포

1. 프로젝트 폴더를 GitHub 저장소에 올립니다.
2. Vercel에서 `New Project`를 선택합니다.
3. GitHub 저장소를 연결합니다.
4. Framework Preset은 `Other` 또는 기본 정적 사이트 설정을 사용합니다.
5. Build Command는 비워둡니다.
6. Output Directory도 비워둡니다.
7. Deploy를 누릅니다.

GitHub/Vercel에 올릴 주요 파일:

- `index.html`
- `style.css`
- `app.js`
- `data.json`
- `README.md`
- `assets/`
- `api/contact.js`는 현재 FormSubmit 모드에서는 사용하지 않지만, 나중에 Resend 방식으로 바꿀 수 있도록 남겨도 됩니다.

올리지 않아도 되는 파일:

- `.env.local`
- `.DS_Store`
- `__MACOSX/`
- `._*`

## 16. 평소에 수정할 파일

대부분은 Admin Mode로 수정하고, 결과물인 `data.json`을 교체하면 됩니다.

자주 바꾸는 것:

- `data.json`
- `assets/logo/`
- `assets/images/`
- `assets/gallery/`
- `assets/instagram/`

가급적 직접 수정하지 않는 것:

- `index.html`
- `style.css`
- `app.js`

디자인이나 기능 자체를 바꿀 때만 수정하세요.
