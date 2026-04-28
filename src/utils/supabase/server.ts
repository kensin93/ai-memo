import { createClient } from '@supabase/supabase-js'

/**
 * 서버 전용 Supabase 클라이언트 (서버 액션에서만 사용).
 * NEXT_PUBLIC_* 또는 SUPABASE_* 환경 변수를 인식합니다.
 */
export function createSupabaseServerClient() {
  const url =
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL ?? ''
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    process.env.SUPABASE_ANON_KEY ??
    ''

  if (!url || !key) {
    throw new Error(
      'Supabase URL 또는 ANON 키가 설정되지 않았습니다. (.env.local 확인)'
    )
  }

  return createClient(url, key)
}
