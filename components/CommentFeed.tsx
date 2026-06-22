'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Comment } from '@/types'

interface CurrentUser { id: string; email: string }

interface Props {
  postId: string
  initialComments: Comment[]
  currentUser: CurrentUser | null
}

export default function CommentFeed({ postId, initialComments, currentUser }: Props) {
  const supabase = createClient()
  const [comments, setComments] = useState<Comment[]>(initialComments)
  const [body, setBody]         = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError]       = useState<string | null>(null)
  const bottomRef               = useRef<HTMLDivElement>(null)
  const isFirstRender           = useRef(true)

  // ── Realtime subscription ─────────────────────────────────
  useEffect(() => {
    const channel = supabase
      .channel(`comments:${postId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'comments', filter: `post_id=eq.${postId}` },
        async (payload) => {
          // Fetch the full comment with author info
          const { data } = await supabase
            .from('comments')
            .select('*, author:user_id ( email, display_name )')
            .eq('id', payload.new.id)
            .single()

          if (data) {
            setComments((prev) => {
              // Deduplicate (optimistic + realtime may both fire)
              if (prev.some((c) => c.id === data.id)) return prev
              return [...prev, data as unknown as Comment]
            })
          }
        }
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [postId]) // eslint-disable-line react-hooks/exhaustive-deps

  // Scroll to new comment (skip on first mount)
  useEffect(() => {
    if (isFirstRender.current) { isFirstRender.current = false; return }
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [comments.length])

  // ── Submit comment ────────────────────────────────────────
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!body.trim() || !currentUser) return
    setSubmitting(true)
    setError(null)

    const optimistic: Comment = {
      id:         `optimistic-${Date.now()}`,
      post_id:    postId,
      user_id:    currentUser.id,
      body:       body.trim(),
      created_at: new Date().toISOString(),
      author:     { email: currentUser.email },
    }

    setComments((prev) => [...prev, optimistic])
    setBody('')

    const { error: insertError } = await supabase
      .from('comments')
      .insert({ post_id: postId, user_id: currentUser.id, body: body.trim() })

    if (insertError) {
      setError(insertError.message)
      // Roll back optimistic update
      setComments((prev) => prev.filter((c) => c.id !== optimistic.id))
      setBody(optimistic.body)
    }

    setSubmitting(false)
  }

  const authorLabel = (c: Comment) =>
    c.author?.display_name ?? c.author?.email?.split('@')[0] ?? 'Anonymous'

  return (
    <section aria-label="Comments">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <h2 className="text-xl font-bold text-offwhite">
          {comments.length > 0 ? `${comments.length} Comment${comments.length !== 1 ? 's' : ''}` : 'Comments'}
        </h2>
        {/* Live indicator */}
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand/10 border border-brand/20">
          <span className="w-1.5 h-1.5 rounded-full bg-brand animate-pulse-soft" />
          <span className="text-xs text-brand font-medium">Live</span>
        </div>
      </div>

      {/* Comment list */}
      <div className="space-y-4 mb-8">
        {comments.length === 0 ? (
          <div className="py-12 text-center rounded-2xl border border-slate/20 bg-card/30">
            <p className="text-3xl mb-3">💬</p>
            <p className="text-muted text-sm">No comments yet — be the first.</p>
          </div>
        ) : (
          comments.map((c) => (
            <div
              key={c.id}
              className={`flex gap-3 p-4 rounded-xl border bg-card/40 transition-all
                         ${c.id.startsWith('optimistic') ? 'border-brand/20 opacity-70' : 'border-slate/20'}`}
            >
              {/* Avatar */}
              <div className="w-8 h-8 rounded-full bg-brand/15 border border-brand/25 flex-shrink-0
                              flex items-center justify-center text-brand font-bold text-xs">
                {authorLabel(c)[0].toUpperCase()}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-baseline gap-2 mb-1">
                  <span className="text-sm font-semibold text-offwhite">{authorLabel(c)}</span>
                  <time className="text-xs text-muted" dateTime={c.created_at}>
                    {new Date(c.created_at).toLocaleDateString('en-US', {
                      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
                    })}
                  </time>
                  {c.id.startsWith('optimistic') && (
                    <span className="text-xs text-brand/70">Sending…</span>
                  )}
                </div>
                <p className="text-sm text-offwhite/85 leading-relaxed whitespace-pre-wrap break-words">
                  {c.body}
                </p>
              </div>
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>

      {/* Comment form */}
      {currentUser ? (
        <form onSubmit={handleSubmit}>
          {error && (
            <p className="text-sm text-danger mb-3 flex items-center gap-2">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              {error}
            </p>
          )}

          <div className="flex gap-3">
            {/* User avatar */}
            <div className="w-8 h-8 rounded-full bg-brand/15 border border-brand/25 flex-shrink-0
                            flex items-center justify-center text-brand font-bold text-xs mt-2">
              {currentUser.email[0].toUpperCase()}
            </div>

            <div className="flex-1">
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Leave a comment…"
                rows={3}
                maxLength={2000}
                className="w-full bg-card border border-slate/30 rounded-xl px-4 py-3 text-offwhite
                           placeholder-muted text-sm resize-none
                           focus:outline-none focus:border-brand/60 focus:ring-2 focus:ring-brand/20
                           transition-all"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleSubmit(e as unknown as React.FormEvent)
                }}
              />
              <div className="flex items-center justify-between mt-2">
                <span className="text-xs text-muted">Cmd+Enter to submit</span>
                <button
                  type="submit"
                  disabled={submitting || !body.trim()}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-brand text-bg text-sm
                             font-semibold hover:bg-brand-dark transition-all
                             disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitting ? (
                    <span className="w-3.5 h-3.5 border-2 border-bg/40 border-t-bg rounded-full animate-spin" />
                  ) : (
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                    </svg>
                  )}
                  {submitting ? 'Posting…' : 'Post'}
                </button>
              </div>
            </div>
          </div>
        </form>
      ) : (
        <div className="text-center py-8 rounded-2xl border border-slate/20 bg-card/30">
          <p className="text-muted text-sm mb-4">Sign in to leave a comment</p>
          <a
            href="/login"
            className="px-5 py-2 rounded-xl bg-brand text-bg text-sm font-semibold
                       hover:bg-brand-dark transition-colors"
          >
            Sign in
          </a>
        </div>
      )}
    </section>
  )
}
