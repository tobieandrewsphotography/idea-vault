'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase, type Idea, type Category, CATEGORY_LABELS, CATEGORY_COLORS } from '@/lib/supabase'

const CATEGORIES: { value: Category | 'all'; label: string }[] = [
  { value: 'all', label: '✦ All' },
  { value: 'idea', label: '💡 Ideas' },
  { value: 'goal', label: '🎯 Goals' },
  { value: 'learning', label: '📚 Learning' },
  { value: 'client', label: '🤝 Clients' },
  { value: 'general', label: '📝 General' },
]

export default function HomePage() {
  const [ideas, setIdeas] = useState<Idea[]>([])
  const [filter, setFilter] = useState<Category | 'all'>('all')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      let query = supabase
        .from('ideas')
        .select('*')
        .order('pinned', { ascending: false })
        .order('created_at', { ascending: false })

      if (filter !== 'all') query = query.eq('category', filter)
      if (search.trim()) query = query.ilike('content', `%${search.trim()}%`)

      const { data } = await query.limit(100)
      setIdeas(data || [])
      setLoading(false)
    }
    load()
  }, [filter, search])

  const filtered = ideas

  return (
    <main className="min-h-dvh pb-28 max-w-md mx-auto">
      {/* Header */}
      <div className="px-4 pt-12 pb-4">
        <h1 className="text-3xl font-bold text-white">Idea Vault 🔐</h1>
        <p className="text-zinc-400 mt-1">Capture everything. Lose nothing.</p>
      </div>

      {/* Search */}
      <div className="px-4 mb-3">
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search your ideas..."
          className="w-full bg-zinc-900 text-white rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-amber-500 placeholder:text-zinc-600"
        />
      </div>

      {/* Category filter */}
      <div className="flex gap-2 px-4 mb-4 overflow-x-auto pb-1 scrollbar-hide">
        {CATEGORIES.map(c => (
          <button
            key={c.value}
            onClick={() => setFilter(c.value)}
            className={`shrink-0 text-xs font-medium px-3 py-1.5 rounded-full border transition-colors ${
              filter === c.value
                ? 'bg-amber-500 text-black border-amber-500'
                : 'bg-zinc-900 text-zinc-400 border-zinc-800'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Ideas list */}
      <div className="px-4 space-y-3">
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-zinc-900 rounded-2xl p-8 text-center">
            <div className="text-4xl mb-3">🔐</div>
            <div className="text-white font-medium mb-1">Nothing here yet</div>
            <div className="text-zinc-400 text-sm mb-4">
              Tap the + button to capture your first idea.
            </div>
            <Link href="/capture" className="inline-block bg-amber-500 text-black px-6 py-3 rounded-xl font-semibold text-sm">
              Capture an idea
            </Link>
          </div>
        ) : (
          filtered.map(idea => (
            <Link
              key={idea.id}
              href={`/idea/${idea.id}`}
              className="block bg-zinc-900 rounded-2xl p-4 active:bg-zinc-800 transition-colors"
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <span className={`text-xs px-2 py-0.5 rounded-full border ${CATEGORY_COLORS[idea.category]}`}>
                  {CATEGORY_LABELS[idea.category]}
                </span>
                {idea.pinned && <span className="text-amber-400 text-sm">📌</span>}
              </div>
              {idea.title && (
                <div className="font-semibold text-white mb-1">{idea.title}</div>
              )}
              <p className="text-zinc-400 text-sm line-clamp-2">{idea.content}</p>
              <div className="text-zinc-600 text-xs mt-2">
                {new Date(idea.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              </div>
            </Link>
          ))
        )}
      </div>

      {/* FAB */}
      <Link
        href="/capture"
        className="fixed bottom-24 right-4 w-14 h-14 bg-amber-500 rounded-full flex items-center justify-center text-black text-2xl shadow-lg active:scale-95 transition-transform"
      >
        +
      </Link>

      {/* Bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 bg-zinc-950 border-t border-zinc-800 flex safe-bottom">
        <Link href="/" className="flex-1 py-4 flex flex-col items-center gap-1 text-amber-400">
          <span className="text-xl">🔐</span>
          <span className="text-xs">Vault</span>
        </Link>
        <Link href="/capture" className="flex-1 py-4 flex flex-col items-center gap-1 text-zinc-400">
          <span className="text-xl">✏️</span>
          <span className="text-xs">Capture</span>
        </Link>
      </nav>
    </main>
  )
}
