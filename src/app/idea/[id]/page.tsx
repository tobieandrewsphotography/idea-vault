'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase, type Idea, type Message, CATEGORY_LABELS, CATEGORY_COLORS } from '@/lib/supabase'

export default function IdeaPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [idea, setIdea] = useState<Idea | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [loading, setLoading] = useState(true)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    async function load() {
      const [{ data: ideaData }, { data: msgData }] = await Promise.all([
        supabase.from('ideas').select('*').eq('id', id).single(),
        supabase.from('messages').select('*').eq('idea_id', id).order('created_at'),
      ])
      if (ideaData) setIdea(ideaData)
      setMessages(msgData || [])
      setLoading(false)
    }
    load()
  }, [id])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function send() {
    if (!input.trim() || sending || !idea) return
    const userMsg = input.trim()
    setInput('')
    setSending(true)

    const optimistic: Message = {
      id: crypto.randomUUID(),
      idea_id: id,
      role: 'user',
      content: userMsg,
      created_at: new Date().toISOString(),
    }
    setMessages(prev => [...prev, optimistic])

    const res = await fetch('/api/develop', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idea_id: id, idea_content: idea.content, idea_title: idea.title, message: userMsg, history: messages }),
    })

    const data = await res.json()
    if (res.ok) {
      setMessages(prev => [...prev, { id: crypto.randomUUID(), idea_id: id, role: 'assistant', content: data.reply, created_at: new Date().toISOString() }])
    }
    setSending(false)
  }

  async function togglePin() {
    if (!idea) return
    const { data } = await supabase.from('ideas').update({ pinned: !idea.pinned }).eq('id', id).select().single()
    if (data) setIdea(data)
  }

  async function deleteIdea() {
    if (!confirm('Delete this idea?')) return
    await supabase.from('ideas').delete().eq('id', id)
    router.push('/')
  }

  if (loading) return (
    <div className="min-h-dvh flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  if (!idea) return (
    <div className="min-h-dvh flex items-center justify-center text-zinc-400">
      Idea not found. <Link href="/" className="text-amber-400 ml-2">Go back</Link>
    </div>
  )

  const hasChat = messages.length > 0

  return (
    <main className="min-h-dvh flex flex-col max-w-md mx-auto">
      {/* Header */}
      <div className="px-4 pt-10 pb-4 flex items-center justify-between">
        <Link href="/" className="text-zinc-400 text-2xl">←</Link>
        <div className="flex gap-3">
          <button onClick={togglePin} className={idea.pinned ? 'text-amber-400' : 'text-zinc-600'}>📌</button>
          <button onClick={deleteIdea} className="text-zinc-600 text-sm">Delete</button>
        </div>
      </div>

      {/* Idea content */}
      <div className="px-4 mb-4">
        <span className={`text-xs px-2 py-0.5 rounded-full border ${CATEGORY_COLORS[idea.category]}`}>
          {CATEGORY_LABELS[idea.category]}
        </span>
        {idea.title && <h1 className="text-xl font-bold text-white mt-3 mb-1">{idea.title}</h1>}
        <p className="text-zinc-300 leading-relaxed whitespace-pre-wrap">{idea.content}</p>
        <div className="text-zinc-600 text-xs mt-2">
          {new Date(idea.created_at).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </div>
      </div>

      <div className="border-t border-zinc-800 mx-4 mb-4" />

      {/* Claude develop section */}
      <div className="px-4 mb-2">
        <p className="text-zinc-500 text-sm font-medium">
          {hasChat ? 'Continue developing this idea' : '✨ Ask Claude to help develop this idea'}
        </p>
      </div>

      {/* Chat history */}
      <div className="flex-1 px-4 overflow-y-auto space-y-3 pb-4">
        {!hasChat && (
          <div className="grid grid-cols-2 gap-2">
            {[
              'What are the next steps?',
              'What problems does this solve?',
              'How could I monetize this?',
              'What are the biggest risks?',
            ].map(prompt => (
              <button
                key={prompt}
                onClick={() => { setInput(prompt); }}
                className="bg-zinc-900 border border-zinc-800 text-zinc-400 text-xs p-3 rounded-xl text-left hover:border-amber-600 transition-colors"
              >
                {prompt}
              </button>
            ))}
          </div>
        )}

        {messages.map(msg => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
              msg.role === 'user'
                ? 'bg-amber-500 text-black rounded-br-sm'
                : 'bg-zinc-800 text-zinc-100 rounded-bl-sm'
            }`}>
              {msg.content}
            </div>
          </div>
        ))}

        {sending && (
          <div className="flex justify-start">
            <div className="bg-zinc-800 px-4 py-3 rounded-2xl rounded-bl-sm">
              <div className="flex gap-1">
                <span className="w-2 h-2 bg-zinc-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-2 h-2 bg-zinc-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-2 h-2 bg-zinc-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input bar */}
      <div className="px-4 pb-6 pt-2 border-t border-zinc-800 safe-bottom">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && send()}
            placeholder="Ask Claude anything about this idea..."
            className="flex-1 bg-zinc-900 text-white rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-amber-500 placeholder:text-zinc-600 text-sm"
          />
          <button
            onClick={send}
            disabled={sending || !input.trim()}
            className="bg-amber-500 disabled:bg-zinc-700 text-black disabled:text-zinc-500 px-4 rounded-xl font-bold transition-colors"
          >
            →
          </button>
        </div>
      </div>
    </main>
  )
}
