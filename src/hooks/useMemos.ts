'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'

import {
  clearMemosAction,
  createMemoAction,
  deleteMemoAction,
  getMemosAction,
  setMemoSummaryAction,
  updateMemoAction,
} from '@/app/actions/memos'
import { Memo, MemoFormData } from '@/types/memo'

export const useMemos = () => {
  const [memos, setMemos] = useState<Memo[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')

  useEffect(() => {
    let cancelled = false

    const load = async () => {
      setLoading(true)
      try {
        const { data, error } = await getMemosAction()
        if (cancelled) return
        if (error) {
          console.error('Failed to load memos:', error)
          setMemos([])
          return
        }
        setMemos(data ?? [])
      } catch (error) {
        if (!cancelled) {
          console.error('Failed to load memos:', error)
          setMemos([])
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [])

  const createMemo = useCallback(async (formData: MemoFormData): Promise<Memo | null> => {
    const { data, error } = await createMemoAction(formData)
    if (error) {
      console.error('Failed to create memo:', error)
      return null
    }
    if (data) {
      setMemos(prev => [data, ...prev])
    }
    return data
  }, [])

  const updateMemo = useCallback(
    async (id: string, formData: MemoFormData): Promise<void> => {
      const { data, error } = await updateMemoAction(id, formData)
      if (error) {
        console.error('Failed to update memo:', error)
        return
      }
      if (data) {
        setMemos(prev => prev.map(memo => (memo.id === id ? data : memo)))
      }
    },
    []
  )

  const setMemoSummary = useCallback(
    async (id: string, summary: string): Promise<void> => {
      const { data, error } = await setMemoSummaryAction(id, summary)
      if (error) {
        console.error('Failed to save summary:', error)
        return
      }
      if (data) {
        setMemos(prev => prev.map(memo => (memo.id === id ? data : memo)))
      }
    },
    []
  )

  const deleteMemo = useCallback(async (id: string): Promise<void> => {
    const { error } = await deleteMemoAction(id)
    if (error) {
      console.error('Failed to delete memo:', error)
      return
    }
    setMemos(prev => prev.filter(memo => memo.id !== id))
  }, [])

  const searchMemos = useCallback((query: string): void => {
    setSearchQuery(query)
  }, [])

  const filterByCategory = useCallback((category: string): void => {
    setSelectedCategory(category)
  }, [])

  const getMemoById = useCallback(
    (id: string): Memo | undefined => memos.find(memo => memo.id === id),
    [memos]
  )

  const filteredMemos = useMemo(() => {
    let filtered = memos

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(memo => memo.category === selectedCategory)
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        memo =>
          memo.title.toLowerCase().includes(query) ||
          memo.content.toLowerCase().includes(query) ||
          memo.tags.some(tag => tag.toLowerCase().includes(query))
      )
    }

    return filtered
  }, [memos, selectedCategory, searchQuery])

  const clearAllMemos = useCallback(async (): Promise<void> => {
    const { error } = await clearMemosAction()
    if (error) {
      console.error('Failed to clear memos:', error)
      return
    }
    setMemos([])
    setSearchQuery('')
    setSelectedCategory('all')
  }, [])

  const stats = useMemo(() => {
    const totalMemos = memos.length
    const categoryCounts = memos.reduce(
      (acc, memo) => {
        acc[memo.category] = (acc[memo.category] || 0) + 1
        return acc
      },
      {} as Record<string, number>
    )

    return {
      total: totalMemos,
      byCategory: categoryCounts,
      filtered: filteredMemos.length,
    }
  }, [memos, filteredMemos])

  return {
    memos: filteredMemos,
    allMemos: memos,
    loading,
    searchQuery,
    selectedCategory,
    stats,

    createMemo,
    updateMemo,
    setMemoSummary,
    deleteMemo,
    getMemoById,

    searchMemos,
    filterByCategory,

    clearAllMemos,
  }
}
