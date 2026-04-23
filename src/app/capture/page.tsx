'use client'

export const dynamic = 'force-dynamic'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase, type Category, CATEGORY_LABELS } from '@/lib/supabase'

const CATEGORIES: Category[] = ['idea', 'goal', 'learning', 'client', 'general']

export default function CapturePage() {
  const router = useRouter()
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [category, setCategory] = useState<Category>('idea')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function save() {
    if (!content.trim()) { setError('Write something first.'); return }
    setSaving(true)
    setError('')

    const { data, error: err } = await supabase
      .from('ideas')
      .insert({
        title: title.trim() || null,
        content: content.trim(),
        category,
        pinned: false,
      })
      .select()
      .single()

    if (err || !data) {
      setError('Failed to save. Try again.')
      setSaving(false)
      return
    }

    router.push(`/idea/${data.id}`)
  }

  return (
    <main className="min-h-dvh px-4 pt-12 pb-28 max-w-md mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/" className="text-zinc-400 text-2xl">←</Link>
        <h1 className="text-2xl font-bold text-white">Capture</h1>
      </div>

      {/* Category picker */}
      <div className="flex gap-2 flex-wrap mb-4">
        {CATEGORIES.map(c => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`text-sm px-3 py-1.5 rounded-full border transition-colors ${
              category === c
                ? 'bg-amber-500 text-black border-amber-500 font-semibold'
                : 'bg-zinc-900 text-zinc-400 border-zinc-800'
            }`}
          >
            {CATEGORY_LABELS[c]}
          </button>
        ))}
      </div>

      {/* Title (optional) */}
      <input
        type="text"
        value={title}
        onChange={e => setTitle(e.target.value)}
        placeholder="Title (optional)"
        className="w-full bg-zinc-900 text-white rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-amber-500 placeholder:text-zinc-600 mb-3"
      />

      {/* Content */}
      <textarea
        value={content}
        onChange={e => setContent(e.target.value)}
        placeholder="What's on your mind? Dump everything here — raw ideas, half-formed thoughts, things you don't want to lose..."
        rows={12}
        autoFocus
        className="w-full bg-zinc-900 text-white rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-amber-500 placeholder:text-zinc-600 resize-none mb-4"
      />

      {error && <p className="text-red-400 text-sm mb-3">{error}</p>}

      <button
        onClick={save}
        disabled={saving || !content.trim()}
        className="w-full bg-amber-500 hover:bg-amber-400 active:bg-amber-600 disabled:bg-zinc-700 disabled:text-zinc-500 text-black font-bold py-4 rounded-2xl transition-colors"
      >
        {saving ? 'Saving...' : 'Save to Vault'}
      </button>

      <nav className="fixed bottom-0 left-0 right-0 bg-zinc-950 border-t border-zinc-800 flex safe-bottom">
        <Link href="/" className="flex-1 py-4 flex flex-col items-center gap-1 text-zinc-400">
          <span className="text-xl">🔐</span>
          <span className="text-xs">Vault</span>
        </Link>
        <Link href="/capture" className="flex-1 py-4 flex flex-col items-center gap-1 text-amber-400">
          <span className="text-xl">✏️</span>
          <span className="text-xs">Capture</span>
        </Link>
      </nav>
    </main>
  )
}
