# Blog API

Node.js / Express / PostgreSQL 기반의 블로그 REST API입니다. 게시글(posts), 댓글(comments), 태그(tags) 기능과 JWT 기반 인증·인가, Prisma ORM, Jest 테스트를 포함합니다.

## 주요 기능

- 회원가입 / 로그인 (bcrypt 비밀번호 해싱 + JWT 발급)
- 게시글 CRUD (작성자 본인만 수정·삭제 가능)
- 댓글 CRUD (작성자 본인만 수정·삭제 가능)
- 게시글-태그 다대다(N:M) 연결/해제
- Prisma ORM으로 데이터베이스 접근
- Jest + Supertest를 이용한 API 테스트

## 기술 스택

- Node.js, Express 5
- PostgreSQL
- Prisma ORM (+ `@prisma/adapter-pg` 드라이버 어댑터)
- JWT (`jsonwebtoken`), `bcrypt`
- Jest, Supertest

## 데이터베이스 구조

- `users` — 회원 정보
- `posts` — 게시글 (1:N — 한 유저가 여러 게시글 작성)
- `comments` — 댓글 (1:N — 한 게시글에 여러 댓글, 한 유저가 여러 댓글 작성)
- `tags` — 태그
- `posts_tags` — 게시글-태그 연결 테이블 (N:M)

## 실행 방법

```bash
npm install

# .env 파일 생성 후 DATABASE_URL 설정
echo 'DATABASE_URL="postgresql://사용자이름@localhost:5432/blog_api?schema=public"' > .env

npx prisma generate
node server.js
```

## 테스트

```bash
npm test
```

## API 엔드포인트

### 인증

| Method | Endpoint | 설명 | 인증 필요 |
|---|---|---|---|
| POST | `/signup` | 회원가입 | X |
| POST | `/login` | 로그인 (토큰 발급) | X |

### 게시글

| Method | Endpoint | 설명 | 인증 필요 |
|---|---|---|---|
| GET | `/posts` | 전체 게시글 조회 | X |
| GET | `/posts/:id` | 게시글 상세 조회 | X |
| POST | `/posts` | 게시글 작성 | O |
| PUT | `/posts/:id` | 게시글 수정 (본인만) | O |
| DELETE | `/posts/:id` | 게시글 삭제 (본인만) | O |
| GET | `/posts/:id/tags` | 게시글에 연결된 태그 조회 | X |
| POST | `/posts/:id/tags` | 게시글에 태그 연결 (본인만) | O |
| DELETE | `/posts/:id/tags/:tagId` | 게시글-태그 연결 해제 (본인만) | O |

### 댓글

| Method | Endpoint | 설명 | 인증 필요 |
|---|---|---|---|
| GET | `/comments` | 전체 댓글 조회 | X |
| GET | `/comments/:postId` | 특정 게시글의 댓글 조회 | X |
| POST | `/comments` | 댓글 작성 | O |
| PUT | `/comments/:id` | 댓글 수정 (본인만) | O |
| DELETE | `/comments/:id` | 댓글 삭제 (본인만) | O |

### 태그

| Method | Endpoint | 설명 | 인증 필요 |
|---|---|---|---|
| GET | `/tags` | 전체 태그 조회 | X |
| POST | `/tags` | 태그 생성 | O |

인증이 필요한 요청은 `Authorization: Bearer <토큰>` 헤더를 포함해야 합니다.
