'use client'

import { useEffect, useState } from 'react'
import { useTheme } from 'next-themes'

export default function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const isDark = mounted && resolvedTheme === 'dark'

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-[color:var(--border)] bg-[color:var(--surface)] text-sm hover:bg-[color:var(--surface-muted)] transition-colors"
      aria-label={isDark ? '라이트 모드로 전환' : '다크 모드로 전환'}
      data-testid="theme-toggle"
    >
      <span className="text-[color:var(--muted-foreground)]">
        {mounted ? (isDark ? '다크' : '라이트') : '테마'}
      </span>
      <span className="font-medium">전환</span>
    </button>
  )
}

