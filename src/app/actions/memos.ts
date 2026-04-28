'use server'

import { v4 as uuidv4 } from 'uuid'

import type { Memo, MemoFormData } from '@/types/memo'
import { createSupabaseServerClient } from '@/utils/supabase/server'

/** DB 컬럼명과 Memo 인터페이스 필드명을 맞춘 행 타입 */
type MemoRow = {
  id: string
  title: string
  content: string
  summary: string | null
  category: string
  tags: string[] | null
  createdAt: string
  updatedAt: string
}

function rowToMemo(row: MemoRow): Memo {
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    summary: row.summary ?? undefined,
    category: row.category,
    tags: row.tags ?? [],
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  }
}

export async function getMemosAction(): Promise<{
  data: Memo[] | null
  error: string | null
}> {
  try {
    const supabase = createSupabaseServerClient()
    const { data, error } = await supabase
      .from('memos')
      .select('*')
      .order('createdAt', { ascending: false })

    if (error) {
      return { data: null, error: error.message }
    }

    const rows = (data ?? []) as MemoRow[]
    return { data: rows.map(rowToMemo), error: null }
  } catch (e) {
    const message = e instanceof Error ? e.message : '메모 목록을 불러오지 못했습니다.'
    return { data: null, error: message }
  }
}

export async function createMemoAction(
  formData: MemoFormData
): Promise<{ data: Memo | null; error: string | null }> {
  try {
    const supabase = createSupabaseServerClient()
    const id = uuidv4()
    const now = new Date().toISOString()

    const insertRow = {
      id,
      title: formData.title,
      content: formData.content,
      summary: null as string | null,
      category: formData.category,
      tags: formData.tags,
      createdAt: now,
      updatedAt: now,
    }

    const { data, error } = await supabase
      .from('memos')
      .insert(insertRow)
      .select()
      .single()

    if (error) {
      return { data: null, error: error.message }
    }

    return { data: rowToMemo(data as MemoRow), error: null }
  } catch (e) {
    const message = e instanceof Error ? e.message : '메모 생성에 실패했습니다.'
    return { data: null, error: message }
  }
}

export async function updateMemoAction(
  id: string,
  formData: MemoFormData
): Promise<{ data: Memo | null; error: string | null }> {
  try {
    const supabase = createSupabaseServerClient()
    const now = new Date().toISOString()

    const { data, error } = await supabase
      .from('memos')
      .update({
        title: formData.title,
        content: formData.content,
        category: formData.category,
        tags: formData.tags,
        updatedAt: now,
      })
      .eq('id', id)
      .select()
      .single()

    if (error) {
      return { data: null, error: error.message }
    }

    return { data: rowToMemo(data as MemoRow), error: null }
  } catch (e) {
    const message = e instanceof Error ? e.message : '메모 수정에 실패했습니다.'
    return { data: null, error: message }
  }
}

export async function setMemoSummaryAction(
  id: string,
  summary: string
): Promise<{ data: Memo | null; error: string | null }> {
  try {
    const supabase = createSupabaseServerClient()
    const now = new Date().toISOString()

    const { data, error } = await supabase
      .from('memos')
      .update({
        summary,
        updatedAt: now,
      })
      .eq('id', id)
      .select()
      .single()

    if (error) {
      return { data: null, error: error.message }
    }

    return { data: rowToMemo(data as MemoRow), error: null }
  } catch (e) {
    const message =
      e instanceof Error ? e.message : '요약 저장에 실패했습니다.'
    return { data: null, error: message }
  }
}

export async function deleteMemoAction(
  id: string
): Promise<{ error: string | null }> {
  try {
    const supabase = createSupabaseServerClient()
    const { error } = await supabase.from('memos').delete().eq('id', id)

    if (error) {
      return { error: error.message }
    }

    return { error: null }
  } catch (e) {
    const message = e instanceof Error ? e.message : '메모 삭제에 실패했습니다.'
    return { error: message }
  }
}

export async function clearMemosAction(): Promise<{ error: string | null }> {
  try {
    const supabase = createSupabaseServerClient()
    // RLS 하에서 모든 행 삭제: 항상 참인 필터 필요
    const { error } = await supabase
      .from('memos')
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000')

    if (error) {
      return { error: error.message }
    }

    return { error: null }
  } catch (e) {
    const message =
      e instanceof Error ? e.message : '전체 삭제에 실패했습니다.'
    return { error: message }
  }
}
