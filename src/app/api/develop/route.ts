import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { createClient } from '@supabase/supabase-js'

export async function POST(req: NextRequest) {
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
  try {
    const { idea_id, idea_content, idea_title, message, history } = await req.json()

    const systemPrompt = `You are a sharp, direct thinking partner helping develop an idea. The user has captured this idea:

${idea_title ? `Title: ${idea_title}\n` : ''}Content: ${idea_content}

Help them think it through. Be concrete, ask good questions, push them to go deeper. Keep responses focused and conversational — 2-4 sentences max unless they ask for more. No fluff.`

    const priorMessages = (history || []).map((m: { role: string; content: string }) => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    }))

    const response = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      system: systemPrompt,
      messages: [...priorMessages, { role: 'user', content: message }],
    })

    const reply = response.content[0].type === 'text' ? response.content[0].text : ''

    // Persist both messages
    await supabase.from('messages').insert([
      { idea_id, role: 'user', content: message },
      { idea_id, role: 'assistant', content: reply },
    ])

    return NextResponse.json({ reply })
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : 'Failed'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
