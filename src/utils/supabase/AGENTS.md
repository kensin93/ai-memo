# Supabase 클라이언트 - AI Agent 지침서

## 모듈 역할

서버 전용 Supabase 클라이언트 생성 (`createSupabaseServerClient`). 서버 액션에서만 import 한다.

## 의존성

- `@supabase/supabase-js`
- 환경 변수: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (또는 `SUPABASE_URL`, `SUPABASE_ANON_KEY`)

## 규칙

- 브라우저 번들에 포함하지 않는다 (클라이언트 컴포넌트에서 직접 import 금지).
- 데이터 접근은 `@/app/actions/memos` 서버 액션을 통해 수행한다.
