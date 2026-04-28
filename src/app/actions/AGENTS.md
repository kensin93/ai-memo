# Server Actions (memos) - AI Agent 지침서

## 모듈 역할

Supabase `public.memos` 테이블과 통신하는 서버 액션. 클라이언트 훅·UI는 이 모듈만 통해 DB를 변경한다.

## 파일

- `memos.ts` — `getMemosAction`, `createMemoAction`, `updateMemoAction`, `setMemoSummaryAction`, `deleteMemoAction`, `clearMemosAction`

## 규칙

- 파일 상단에 `'use server'` 유지.
- `@/utils/supabase/server`의 `createSupabaseServerClient()`만 사용.
- 앱 타입 [`Memo`](../../types/memo.ts)와 DB 행 간 변환은 `rowToMemo`에서 수행.
- 메모 ID 생성은 `uuid` v4만 사용.
