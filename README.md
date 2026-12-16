# JH.LOG

게임 클라이언트, 서버 아키텍처, Linux I/O에 관한 이정훈의 개발 블로그입니다.

## 블로그 운영 가이드

### 새 글 작성과 미리보기

글의 원본은 `posts/` 안의 Markdown 파일입니다. 템플릿을 복사한 다음 내용을
수정하세요.

```bash
cp posts/_template.md.example posts/my-new-post.md
npm run test:blog
npm run build:blog -- --sync-preview
python3 -m http.server 4173 -d _site
```

브라우저에서 `http://localhost:4173`을 열면 실제 배포물과 같은 결과를 확인할 수
있습니다. 글 상세 주소는 `?post=my-new-post` 형식입니다.

파일명에서 `.md`를 뺀 값이 글의 고유한 `slug`가 됩니다. 영문 소문자, 숫자,
하이픈만 사용할 수 있으며 게시 후 파일명을 바꾸면 글 주소와 댓글 연결도
달라지므로 그대로 유지해야 합니다. `_template.md.example`은 확장자가 정확히
`.md`가 아니어서 빌드 대상에 포함되지 않습니다.

### Front matter 필드

- `title`: 글 제목
- `description`: 목록, 검색 결과, RSS에 표시할 요약
- `date`: `YYYY-MM-DD` 형식의 게시일
- `order`: 선택 사항인 같은 날짜 내 표시 순서입니다. `1`부터 `9999`까지의 정수를 사용하며 작은 값이 먼저 표시됩니다. 순서가 없는 글은 순서가 지정된 글 뒤에서 제목순으로 표시됩니다.
- `category`: 필수 대분류 이름
- `subcategory`: 선택 사항인 소분류 이름. 소분류를 사용하지 않으면 빈 문자열로
  둡니다.
- `tags`: 하나 이상의 태그 배열
- `readingTime`: 선택 사항인 예상 읽기 시간. 생략하면 자동 계산됩니다.
- `image`: 선택 사항인 대표 이미지 경로. `assets/...`처럼 저장소 루트 기준의
  상대 경로만 사용할 수 있습니다.
- `featured`: 대표 글 후보 여부. 여러 글이 `true`이면 가장 최근 글이 선택되고,
  하나도 없으면 전체 글 중 가장 최근 글이 선택됩니다.
- `draft`: `true`이면 목록, 검색, 직접 글 데이터, RSS, 사이트맵에서 모두 제외됩니다.
- `aiGenerated`: Agent가 제공된 정보를 바탕으로 작성한 글이면 `true`로 설정합니다.
  이때 글 아래에 `이 글은 Agent가 제공된 정보를 기반으로 작성했습니다.`라는
  문구가 자동으로 표시됩니다. 실제 작성 방식과 일치하도록 정확히 설정하세요.

Markdown 안에서는 HTML이 실행되지 않습니다. 이미지는 먼저 `assets/`에 추가한 뒤
`![설명](assets/파일명.png)` 형식으로 참조하세요.

대분류에만 글을 넣으려면 다음처럼 작성합니다.

```yaml
category: "Development"
subcategory: ""
```

등록된 소분류까지 지정하려면 다음처럼 작성합니다.

```yaml
category: "Development"
subcategory: "Unity"
```

카테고리는 `대분류 → 소분류`의 두 단계까지만 지원합니다. 발행 글에는 대분류가
필수이고 소분류는 선택 사항입니다.

### GitHub에서 게시하기

GitHub 웹 화면에서도 `posts/*.md`를 추가하거나 수정할 수 있습니다. 먼저
`_template.md.example`의 내용을 복사하고, `draft: false`로 바꾼 뒤 `main` 브랜치에
커밋하세요. GitHub Actions의 Pages 워크플로가 테스트와 빌드를 통과한 결과만
`_site/` 배포물로 게시합니다. 로컬에서 만든 `posts.js`, `feed.xml`, `sitemap.xml`은
`--sync-preview`가 갱신하며, 게시 시에도 워크플로가 다시 생성합니다.

### 댓글 관리

방문자는 각 글 아래의 Giscus에서 GitHub 계정으로 댓글과 답글을 남길 수 있습니다.
댓글은 이 저장소의 GitHub Discussions 안 `Blog Comments` 카테고리에 저장되므로
그곳에서 수정, 숨김, 잠금, 삭제 등 관리 작업을 할 수 있습니다. 글 파일을
삭제해도 연결된 Discussion은 자동으로 삭제되지 않으므로 필요하면 GitHub에서
별도로 정리하세요.

---

## JH.LOG 관리자 운영 가이드

공개 사이트는 GitHub Pages의 정적 사이트로 유지되고, `/admin/`은 설정된 HTTPS
`*.workers.dev` 관리자 주소로만 연결됩니다. 글 원본은 계속 `posts/*.md`와 Git
기록에 남습니다.

- 관리자 주소: `https://jh-log-admin.2jeonghoon.workers.dev`
- GitHub App: 비공개 `JH.LOG Admin`, `2jeonghoon/2jeonghoon.github.io`에만 설치
- 권한: Metadata 읽기(필수), Contents 읽기/쓰기, Discussions 읽기(관리자 댓글 조회용)

관리자 페이지의 ‘최근 댓글’에서 댓글·답글을 최신순으로 확인하고 GitHub로 이동해 답글과 관리를 할 수 있습니다.
GitHub App 설정에서 Repository permissions → Discussions를 Read-only로 설정하고 설치 권한 변경을 승인해야 합니다.
댓글 전용 토큰은 Discussions 읽기만 요청하며, 글 관리용 토큰은 기존 Contents 권한을 유지합니다.
새 댓글은 이 브라우저에서 ‘모두 확인’을 마지막으로 누른 시점을 기준으로 표시합니다. 첫 방문에는 표시된 댓글 모두가 새 댓글입니다.
확인 시각만 브라우저에 저장하며, 다른 브라우저와는 동기화하지 않습니다. 새로고침이나 재접속 시 댓글을 다시 조회합니다.
최근 활동한 토론 20개의 댓글과 답글을 페이지별로 조회하고, 최신 100개까지 표시합니다.
한 번에 추가 조회는 최대 100회로 제한합니다. 일부만 조회되거나 표시된 경우 안내가 표시되며, 전체 확인은 GitHub 링크를 이용하세요.
- Webhook과 device flow는 사용하지 않음

### 일상적인 글 관리

1. 북마크한 관리자 주소를 열고 GitHub 소유자 계정으로
   로그인합니다.
2. 새 글은 먼저 `초안 저장`으로 보관합니다. 초안은 공개 글 목록, RSS,
   사이트맵에 포함되지 않습니다.
3. 공개할 때 필수 메타데이터를 채우고 `발행`을 누릅니다. Agent가 제공된 정보를
   기반으로 작성한 글에만 `Agent 작성 글`을 선택합니다.
4. 기존 글은 목록에서 선택해 수정합니다. 다른 탭이나 GitHub에서 먼저 변경되어
   충돌 메시지가 나오면 새로고침 후 최신 내용을 기준으로 다시 편집합니다.
5. 삭제할 때는 확인란에 표시된 슬러그를 정확히 다시 입력합니다. 삭제도 Git
   커밋이므로 복구할 수 있습니다.

### 카테고리 관리

관리자 화면 왼쪽의 `카테고리` 영역에서 대분류를 추가하거나, 기존 대분류를 고른
뒤 그 아래에 소분류를 추가합니다. 카테고리는 저장소 루트의 `categories.json`에
Git 커밋으로 저장됩니다. 글 작성과 수정 화면에서는 대분류를 필수로 선택하고,
선택한 대분류에 속한 소분류를 필요할 때만 추가로 선택합니다. 대분류만 선택한 글도
발행할 수 있으며 카테고리는 두 단계까지만 지원합니다.

기존 Markdown 글에서 이미 사용 중인 대분류와 소분류도 목록에 자동으로 유지됩니다.
현재 관리자 화면은 안전한 추가만 지원하며 이름 변경과 삭제는 GitHub에서
`categories.json`을 직접 수정합니다.

### Google AdSense 준비

글 상세 화면은 제목과 본문 사이에 반응형 광고 영역을 지원합니다. 기본 설정은
비활성 상태이므로 AdSense 스크립트를 내려받거나 빈 광고 공간을 표시하지 않습니다.
AdSense에서 사이트 승인을 받고 반응형 디스플레이 광고 단위를 만든 다음
`blog.config.js`의 값을 채웁니다.

```js
adsense: {
  client: "ca-pub-1234567890123456",
  articleTopSlot: "1234567890"
}
```

게시자 ID를 받으면 AdSense가 제공한 정확한 한 줄을 사이트 루트의 `ads.txt`에
추가합니다. EEA, 영국, 스위스 방문자에게 광고를 제공한다면 AdSense의
`Privacy & messaging`에서 Google 인증 CMP 기반 동의 메시지도 게시합니다.

저장 후 GitHub Actions의 `Deploy blog to Pages`가 성공해야 공개 사이트에
반영됩니다. 실패하면 Actions 로그에서 테스트 또는 빌드 오류를 먼저 확인하고,
글의 front matter와 이미지 경로를 로컬 `npm run test:blog`로 재현합니다.

### 삭제한 글 복구

삭제 전 기록을 찾고 해당 커밋의 부모에서 파일을 복구한 다음 커밋·푸시합니다.

```bash
git log --all -- posts/<slug>.md
git restore --source=<delete-commit>^ -- posts/<slug>.md
git add posts/<slug>.md
git commit -m "blog: restore <slug>"
git push origin main
```

### 배포 및 인증 문제 점검

- Worker 공개 화면은 열리지만 로그인되지 않으면 GitHub App callback URL이
  `https://jh-log-admin.2jeonghoon.workers.dev/auth/callback`과 정확히 같은지 확인합니다.
- 로그인 후 글 목록이 실패하면 App이 대상 저장소에만 설치됐는지, Contents 권한이
  읽기/쓰기인지, 설치 ID와 Worker 비밀 바인딩 이름이 맞는지 확인합니다.
- GitHub에서 내려받은 App 키는 PKCS#1 형식일 수 있습니다. Worker Web Crypto용
  PKCS#8로 임시 변환해 `GITHUB_APP_PRIVATE_KEY`로 올린 뒤 임시 사본을 즉시
  삭제합니다. 원본 `.pem`도 저장소 밖에만 둡니다.
- `npx wrangler tail --config worker/wrangler.toml`로 요청 ID에 대응하는 런타임
  오류를 확인합니다. 비밀값이나 OAuth code를 로그에 출력하지 않습니다.
- 설정 변경 후 `npm run deploy:admin`을 실행하고 `/api/session`, 로그아웃 상태의
  `/api/posts`, 잘못된 OAuth state가 각각 정상 응답, `401`, `403`인지 확인합니다.

### 자격 증명과 접근 권한 관리

Cloudflare에는 `GITHUB_APP_ID`, `GITHUB_APP_CLIENT_ID`,
`GITHUB_APP_CLIENT_SECRET`, `GITHUB_APP_PRIVATE_KEY`,
`SESSION_SIGNING_KEY`를 `wrangler secret put`으로 저장합니다. 값은 코드,
`wrangler.toml`, 브라우저 저장소에 넣지 않습니다.

- App 개인 키: GitHub에서 새 키를 만든 뒤 PKCS#8로 변환해 Worker 비밀값을 먼저
  교체하고 로그인/목록 조회를 확인한 후 이전 GitHub 키를 삭제합니다.
- Client secret: 새 secret을 Worker에 먼저 반영하고 로그인 확인 후 이전 secret을
  폐기합니다.
- Session key: 32바이트 이상의 새 난수로 교체합니다. 기존 관리자 세션은 모두
  즉시 로그아웃됩니다.
- 긴급 차단: GitHub App 설치를 제거하면 저장소 접근이 즉시 중단됩니다. 필요하면
  App의 모든 키와 client secret도 폐기합니다.

### 비공개 조회 통계

공개 블로그에는 `Write`와 `Manage post` 링크가 표시되지 않습니다.
`https://jh-log-admin.2jeonghoon.workers.dev/`를 북마크해 사용하세요.
로그인 전에는 로그인 안내만 전달되며, 소유자 계정으로 로그인하면 기존
글쓰기·카테고리 관리와 조회 통계를 이용할 수 있습니다. 관리자 주소를
알고 있더라도 다른 계정은 관리 API와 통계를 조회할 수 없습니다.

통계는 전체·오늘·최근 30일·페이지별 조회 수를 보여주며 날짜는 한국 시간
기준입니다. 기능을 실제 배포한 이후부터 기록합니다. 과거 조회 수는 복원하지
않습니다. 같은 탭에서 같은 페이지를 30분 이내에 다시 열면 중복 전송을 줄입니다.
다른 탭·기기, 차단 도구, 네트워크 상태에 따라 실제 열람 수와 차이가 있으므로
정확한 방문자 수는 아닙니다. 통계 DB에는 날짜·페이지·조회 수만 저장하며
IP, 방문자 식별자, User-Agent, referrer, URL 쿼리는 저장하지 않습니다.
수집 요청은 관리자 감사 로그에도 남기지 않습니다. 기존 인증/API 감사 로그는
기존 정책을 유지합니다.

#### 최초 DB 연결

현재 `worker/wrangler.toml`에는 운영 DB 연결이 이미 포함되어 있습니다.
같은 계정에 다시 배포할 때 DB를 재생성하거나 바인딩을 중복 추가하지 말고,
아래의 마이그레이션 적용과 `deploy:admin` 명령만 실행합니다.
DB 생성 절차는 새로운 계정이나 환경을 구성할 때 사용합니다.

저장소 루트에서 Cloudflare에 로그인한 뒤 전용 D1 DB를 생성합니다.
Node.js 24가 로컬 테스트와 CI 기준입니다.

```sh
npx wrangler login
npx wrangler d1 create jh-log-analytics --config worker/wrangler.toml
```

생성 결과에 표시된 **실제 database_id**를 사용해 `worker/wrangler.toml`에
아래 바인딩을 추가합니다. 예시 설명문을 UUID 대신 넣으면 안 됩니다.
Wrangler가 설정을 자동 추가했다면 중복 바인딩을 만들지 말고 이름을 확인합니다.

```toml
[[d1_databases]]
binding = "ANALYTICS_DB"
database_name = "jh-log-analytics"
database_id = "생성 결과에 나온 실제 UUID"
migrations_dir = "migrations"
```

```sh
npx wrangler d1 migrations apply ANALYTICS_DB --remote --config worker/wrangler.toml
npm run deploy:admin
npm run validate:blog
```

`deploy:admin`은 발행된 글 목록을 `worker/src/analytics-pages.json`으로 먼저
생성하고 Worker를 배포합니다. 공개 글만 수집 대상으로 허용하므로 **새 글을
발행하거나 삭제한 뒤에는 최신 main을 기준으로 `npm run deploy:admin`을 다시
실행**해야 합니다. 그 전에는 새 글의 조회 수가 기록되지 않거나, 삭제된 글의
기존 slug가 수집 허용 목록에 남을 수 있습니다. 기존 집계는 삭제해도 유지됩니다.
공개 블로그 변경은 main에 반영한 뒤 기존 Pages 배포가 성공해야 적용됩니다.
Worker 배포만으로 공개 페이지가 갱신되지는 않습니다.

DB 미연결·장애 시 공개 글 읽기와 기존 글 관리는 계속 작동합니다. 통계에는
숫자 0 대신 불러오기 실패 안내가 표시됩니다. 복구 후 통계의 새로고침을 누릅니다.
읽기·집계 API는 공개하지 않으며 수집 API에만 공개 블로그 Origin을 허용합니다.
수집은 별도의 `VIEW_RATE_LIMITER`로 주소별 분당 30회로 제한합니다.
Origin과 요청 제한은 자동화된 허위 조회를 완전히 막는 수단은 아닙니다.

배포 후 확인할 항목:

- 로그아웃 상태의 관리자 `/`와 `/index.html`에 편집 폼이 없어야 합니다.
- 로그아웃 상태의 `/api/analytics`는 `401`이어야 합니다.
- 실제 공개 블로그의 홈·글을 연 뒤 본인 관리자 통계에서 증가를 확인합니다.
- 공개 헤더와 글 상세에 관리 링크가 없어야 합니다.

롤백은 이전 Worker 버전을 재배포하고 공개 페이지도 이전 커밋으로 배포합니다.
D1 데이터베이스와 `daily_views` 테이블은 삭제하지 않습니다. 이전 Worker에서
통계를 사용하지 않더라도 집계 데이터는 보존됩니다.

참고: [D1 마이그레이션](https://developers.cloudflare.com/d1/reference/migrations/),
[Worker 우선 실행과 정적 파일 인증](https://developers.cloudflare.com/workers/static-assets/routing/worker-script/).

### 요청 제한과 기존 감사 로그

인증, 읽기, 변경 요청 제한은 `worker/wrangler.toml`의 `[[ratelimits]]`에서
조정합니다. 값을 바꾼 뒤 Worker를 재배포하고 `429` 동작을 확인합니다. 변경 API는
소유자 세션, 정확한 Origin, CSRF 토큰, JSON 형식, 본문 크기, 슬러그, 최신 Git SHA를
모두 검사하며 `posts/<slug>.md` 밖의 경로를 만들 수 없습니다.

Cloudflare의 Rate Limiting API는 위치별·eventually consistent 방식이라 짧은 burst가
설정 수치를 일시적으로 넘을 수 있습니다. 따라서 정확한 사용량 계산이나 인증을
대신하는 장치가 아니라 보조 방어선으로 취급하고, 실제 접근 제어는 위의 세션과
요청 검증에 의존합니다.

Cloudflare 대시보드에서 Worker 요청 수, 오류율, CPU 시간과 무료 사용량을
정기적으로 확인합니다. GitHub에서는 App 설치 범위와 Actions 실패 알림을
확인합니다. 예상치 못한 증가가 있으면 먼저 App 설치를 해제하고 Worker를
일시 중지한 뒤 로그의 요청 ID와 rate-limit 상태를 조사합니다.

---


### 수식 작성

글 본문에 `$A=LU$`처럼 쓰면 문장 안 수식이 됩니다. 독립된 수식은 다음처럼
`$$`를 별도 줄에 놓습니다. 코드 블록 안의 수식은 코드로 그대로 표시됩니다.

```latex
$$
L=\begin{bmatrix}1&0\\2&1\end{bmatrix}
$$
```

공개 글 빌드와 관리자 미리보기는 같은 KaTeX 렌더러를 사용합니다.
CSS와 WOFF2 글꼴은 저장소에 포함되어 외부 CDN 없이 표시됩니다.
KaTeX 버전을 올린 뒤에는 `npm run sync:math-assets`로 두 화면의 정적 파일을
갱신하고 함께 반영합니다. 관리자 CSP의 `style-src-attr`은 KaTeX가 생성하는
수식 배치용 스타일 속성을 허용합니다.

### 선형대수 글 설명 기준

- 새 용어와 수식 기호는 처음 사용하는 문장 근처에서 쉬운 말로 설명합니다. 설명 속에 또 다른 새 용어가 필요하면 그것도 풉니다.
- “왜 필요한가 → 뜻 → 작은 숫자 예제 → 계산 → 결론” 순서로 연결합니다. 용어 목록만 붙여 본문의 설명을 대신하지 않습니다.
- “먼저 확인한다”, “따라서”라고 쓸 때는 그 확인이나 결론이 필요한 이유를 함께 적습니다. 예를 들어 부분공간의 영벡터 조건은 0배를 허용해야 한다는 성질에서 유도합니다.
- 필요한 조건과 충분한 조건을 구분합니다. 영벡터가 있어야 한다는 조건만으로 부분공간이라고 결론내리지 않습니다.
- 앞 장의 개념도 처음 다시 사용할 때 한 문장으로 상기시킵니다. 각 글을 따로 읽어도 핵심 흐름을 따라갈 수 있어야 합니다.
- 계산을 요약할 때 중간 단계를 생략하기 전에 처음 배우는 독자가 직접 이어서 계산할 수 있는지 확인합니다.
