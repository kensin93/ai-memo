'use client'

import { useCallback, useEffect, useId, useState } from 'react'
import { Memo, MEMO_CATEGORIES } from '@/types/memo'
import MarkdownViewer from '@/components/MarkdownViewer'

interface MemoViewerProps {
  isOpen: boolean
  memo: Memo | null
  onClose: () => void
  onUpdateSummary: (id: string, summary: string) => void
  onEdit: (memo: Memo) => void
  onDelete: (id: string) => void
}

export default function MemoViewer({
  isOpen,
  memo,
  onClose,
  onUpdateSummary,
  onEdit,
  onDelete,
}: MemoViewerProps) {
  const titleId = useId()
  const [summaryLoading, setSummaryLoading] = useState(false)
  const [summaryError, setSummaryError] = useState<string | null>(null)

  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  useEffect(() => {
    if (!isOpen) return
    setSummaryLoading(false)
    setSummaryError(null)
  }, [isOpen, memo?.id])

  const handleGenerateSummary = useCallback(async () => {
    if (summaryLoading) return
    if (!memo) return

    setSummaryLoading(true)
    setSummaryError(null)

    try {
      const res = await fetch('/api/memos/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: memo.title, content: memo.content }),
      })

      const data = (await res.json()) as { summary?: unknown; error?: unknown }
      if (!res.ok) {
        const message =
          typeof data.error === 'string'
            ? data.error
            : '요약 생성에 실패했습니다.'
        setSummaryError(message)
        return
      }

      const summary = typeof data.summary === 'string' ? data.summary.trim() : ''
      if (!summary) {
        setSummaryError('요약 생성에 실패했습니다.')
        return
      }

      onUpdateSummary(memo.id, summary)
    } catch {
      setSummaryError('요약 생성에 실패했습니다.')
    } finally {
      setSummaryLoading(false)
    }
  }, [memo, onUpdateSummary, summaryLoading])

  if (!isOpen || !memo) return null

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const handleOverlayMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) onClose()
  }

  const handleDelete = () => {
    if (window.confirm('정말로 이 메모를 삭제하시겠습니까?')) {
      onDelete(memo.id)
    }
  }

  return (
    <div
      className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50"
      onMouseDown={handleOverlayMouseDown}
      data-testid="memo-viewer-overlay"
    >
      <div
        className="bg-[color:var(--surface)] rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-[color:var(--border)]"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <div className="p-6">
          {/* 헤더 */}
          <div className="flex justify-between items-start gap-4 mb-6">
            <div className="flex-1 min-w-0">
              <h2
                id={titleId}
                className="text-xl font-semibold text-[color:var(--foreground)] mb-2 break-words"
              >
                {memo.title}
              </h2>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2 py-1 rounded-full text-xs font-medium bg-[color:var(--surface-muted)] text-[color:var(--foreground)] border border-[color:var(--border)]">
                  {MEMO_CATEGORIES[
                    memo.category as keyof typeof MEMO_CATEGORIES
                  ] || memo.category}
                </span>
                <span className="text-xs text-[color:var(--muted-foreground)]">
                  {formatDate(memo.updatedAt)}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => onEdit(memo)}
                className="px-3 py-2 text-sm bg-blue-600 text-white hover:bg-blue-700 rounded-lg transition-colors"
                data-testid="memo-viewer-edit"
              >
                편집
              </button>
              <button
                onClick={handleDelete}
                className="px-3 py-2 text-sm bg-red-600 text-white hover:bg-red-700 rounded-lg transition-colors"
                data-testid="memo-viewer-delete"
              >
                삭제
              </button>
              <button
                onClick={onClose}
                className="p-2 text-[color:var(--muted-foreground)] hover:text-[color:var(--foreground)] hover:bg-[color:var(--surface-muted)] rounded-lg transition-colors"
                aria-label="닫기"
                data-testid="memo-viewer-close"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
          </div>

          {/* 내용 */}
          <div className="mb-6">
            <MarkdownViewer content={memo.content} />
          </div>

          {/* 요약 */}
          <div className="mb-6">
            <div className="flex items-center justify-between gap-3 mb-2">
              <h3 className="text-sm font-semibold text-[color:var(--foreground)]">
                요약
              </h3>
              <button
                onClick={handleGenerateSummary}
                disabled={summaryLoading}
                className="px-3 py-2 text-sm bg-[color:var(--surface-muted)] text-[color:var(--foreground)] hover:bg-[color:var(--surface-muted)]/80 border border-[color:var(--border)] rounded-lg transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                data-testid="memo-viewer-summarize"
              >
                {memo.summary ? '다시 요약' : '요약 생성'}
              </button>
            </div>

            {summaryError && (
              <div className="text-sm text-red-600 mb-2">{summaryError}</div>
            )}

            {memo.summary ? (
              <div className="p-4 rounded-lg bg-[color:var(--surface-muted)] border border-[color:var(--border)] text-sm text-[color:var(--foreground)] whitespace-pre-wrap">
                {memo.summary}
              </div>
            ) : (
              <div className="p-4 rounded-lg bg-[color:var(--surface-muted)] border border-[color:var(--border)] text-sm text-[color:var(--muted-foreground)]">
                {summaryLoading
                  ? '요약을 생성하는 중입니다...'
                  : '아직 요약이 없습니다. 버튼을 눌러 생성해보세요.'}
              </div>
            )}
          </div>

          {/* 태그 */}
          {memo.tags.length > 0 && (
            <div className="flex gap-2 flex-wrap">
              {memo.tags.map(tag => (
                <span
                  key={tag}
                  className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-md"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

