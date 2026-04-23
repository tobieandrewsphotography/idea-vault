import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co',
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder'
)

export type Category = 'idea' | 'goal' | 'learning' | 'client' | 'general'

export type Idea = {
  id: string
  title: string
  content: string
  category: Category
  pinned: boolean
  created_at: string
  updated_at: string
}

export type Message = {
  id: string
  idea_id: string
  role: 'user' | 'assistant'
  content: string
  created_at: string
}

export const CATEGORY_LABELS: Record<Category, string> = {
  idea: '💡 Idea',
  goal: '🎯 Goal',
  learning: '📚 Learning',
  client: '🤝 Client',
  general: '📝 General',
}

export const CATEGORY_COLORS: Record<Category, string> = {
  idea: 'bg-yellow-900/40 text-yellow-300 border-yellow-800',
  goal: 'bg-red-900/40 text-red-300 border-red-800',
  learning: 'bg-blue-900/40 text-blue-300 border-blue-800',
  client: 'bg-emerald-900/40 text-emerald-300 border-emerald-800',
  general: 'bg-zinc-800 text-zinc-300 border-zinc-700',
}
