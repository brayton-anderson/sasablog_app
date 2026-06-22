'use client'

import { useState, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { WordCountResult } from '@/types'

function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    + '-' + Date.now().toString(36)
}

export default function NewPostForm({
  userId,
  userEmail,
}: {
  userId: string
  userEmail: string
}) {
  const router = useRouter()
  const supabase = createClient()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [title, setTitle]           = useState('')
  const [content, setContent]       = useState('')
  const [published, setPublished]   = useState(false)
  const [imageFile, setImageFile]   = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [wordStats, setWordStats]   = useState<WordCountResult | null>(null)
  const [statsLoading, setStatsLoading] = useState(false)
  const [uploading, setUploading]   = useState(false)
  const [error, setError]           = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)

  // ── Word count via Edge Function ─────────────────────────
  async function fetchWordCount(text: string) {
    if (!text.trim()) { setWordStats(null); return }
    setStatsLoading(true)
    try {
      const { data, error } = await supabase.functions.invoke('word-count', {
        body: { content: text },
      })
      if (error) throw error
      setWordStats(data as WordCountResult)
    } catch {
      // silently ignore; word count is non-critical
    } finally {
      setStatsLoading(false)
    }
  }

  // Debounced content change
  const contentChangeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  function handleContentChange(val: string) {
    setContent(val)
    if (contentChangeTimer.current) clearTimeout(contentChangeTimer.current)
    contentChangeTimer.current = setTimeout(() => fetchWordCount(val), 800)
  }

  // ── Image handling ───────────────────────────────────────
  function processFile(file: File) {
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be under 5 MB.')
      return
    }
    setError(null)
    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
  }

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) processFile(file)
  }, [])

  // ── Submit ───────────────────────────────────────────────
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim() || !content.trim()) {
      setError('Title and content are required.')
      return
    }

    setUploading(true)
    setError(null)

    try {
      // 1. Upload image if selected
      let imageUrl: string | undefined
      if (imageFile) {
        const ext  = imageFile.name.split('.').pop()
        const path = `${userId}/${Date.now()}.${ext}`
        const { error: uploadError } = await supabase.storage
          .from('post-images')
          .upload(path, imageFile, { cacheControl: '3600', upsert: false })
        if (uploadError) throw new Error(`Image upload: ${uploadError.message}`)

        const { data: urlData } = supabase.storage
          .from('post-images')
          .getPublicUrl(path)
        imageUrl = urlData.publicUrl
      }

      // 2. Insert post
      const slug = slugify(title)
      const { data: post, error: insertError } = await supabase
        .from('posts')
        .insert({
          user_id:    userId,
          title:      title.trim(),
          slug,
          content:    content.trim(),
          image_url:  imageUrl,
          published,
          word_count: wordStats?.words ?? null,
        })
        .select('slug')
        .single()

      if (insertError) throw new Error(insertError.message)

      router.push(`/blog/${post.slug}`)
      router.refresh()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setUploading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Error */}
      {error && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-danger/10 border border-danger/30 text-danger text-sm">
          <svg className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
          {error}
        </div>
      )}

      {/* Title */}
      <div>
        <label className="block text-sm text-muted mb-2" htmlFor="title">Title</label>
        <input
          id="title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Give your post a great title…"
          maxLength={200}
          className="w-full bg-card border border-slate/30 rounded-xl px-4 py-3 text-offwhite
                     placeholder-muted text-lg font-semibold
                     focus:outline-none focus:border-brand/60 focus:ring-2 focus:ring-brand/20
                     transition-all"
          required
        />
      </div>

      {/* Content */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm text-muted" htmlFor="content">Content</label>
          {/* Word stats from Edge Function */}
          <div className="flex items-center gap-3 text-xs text-muted">
            {statsLoading && (
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 border-2 border-brand/40 border-t-brand rounded-full animate-spin" />
                Counting…
              </span>
            )}
            {wordStats && !statsLoading && (
              <>
                <span className="text-brand font-medium">{wordStats.words.toLocaleString()} words</span>
                <span>{wordStats.characters.toLocaleString()} chars</span>
                <span>~{wordStats.reading_time_minutes} min read</span>
              </>
            )}
          </div>
        </div>
        <textarea
          id="content"
          value={content}
          onChange={(e) => handleContentChange(e.target.value)}
          placeholder="Write your post content here. Markdown-style formatting is supported in the rendered view."
          rows={16}
          className="w-full bg-card border border-slate/30 rounded-xl px-4 py-3 text-offwhite
                     placeholder-muted font-mono text-sm leading-relaxed resize-none
                     focus:outline-none focus:border-brand/60 focus:ring-2 focus:ring-brand/20
                     transition-all"
          required
        />
      </div>

      {/* Image upload */}
      <div>
        <label className="block text-sm text-muted mb-2">Cover Image <span className="text-muted/60">(optional, max 5 MB)</span></label>
        <div
          className={`relative rounded-xl border-2 border-dashed transition-all cursor-pointer
                      ${isDragging ? 'border-brand bg-brand/5' : 'border-slate/30 hover:border-slate/60 bg-card/50'}`}
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && fileInputRef.current?.click()}
          aria-label="Upload cover image"
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && processFile(e.target.files[0])}
          />

          {imagePreview ? (
            <div className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imagePreview}
                alt="Cover preview"
                className="w-full h-48 object-cover rounded-xl"
              />
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  setImageFile(null)
                  setImagePreview(null)
                }}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-bg/80 backdrop-blur-sm
                           border border-slate/30 flex items-center justify-center text-muted
                           hover:text-danger hover:border-danger/30 transition-colors"
                aria-label="Remove image"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
              <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-lg bg-bg/80 backdrop-blur-sm
                              text-xs text-muted border border-slate/20">
                {imageFile?.name}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-10 gap-3">
              <div className="w-12 h-12 rounded-xl bg-card border border-slate/30 flex items-center justify-center">
                <svg className="w-6 h-6 text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <div className="text-center">
                <p className="text-sm text-offwhite font-medium">Drop an image or click to browse</p>
                <p className="text-xs text-muted mt-0.5">PNG, JPG, WebP — up to 5 MB</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Publish toggle + submit */}
      <div className="flex items-center justify-between pt-2">
        <label className="flex items-center gap-3 cursor-pointer group">
          <div className="relative">
            <input
              type="checkbox"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
              className="sr-only"
            />
            <div className={`w-11 h-6 rounded-full transition-colors ${published ? 'bg-brand' : 'bg-slate'}`}>
              <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform
                              ${published ? 'translate-x-5.5' : 'translate-x-0.5'}`}
                style={{ transform: published ? 'translateX(22px)' : 'translateX(2px)' }}
              />
            </div>
          </div>
          <div>
            <span className="text-sm font-medium text-offwhite group-hover:text-brand transition-colors">
              {published ? 'Publish immediately' : 'Save as draft'}
            </span>
            <p className="text-xs text-muted">
              {published ? 'Visible to everyone on the feed' : 'Only you can see this'}
            </p>
          </div>
        </label>

        <button
          type="submit"
          disabled={uploading || !title.trim() || !content.trim()}
          className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-brand text-bg font-semibold text-sm
                     hover:bg-brand-dark transition-all hover:-translate-y-px active:translate-y-0
                     disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none
                     shadow-glow"
        >
          {uploading ? (
            <>
              <span className="w-4 h-4 border-2 border-bg/40 border-t-bg rounded-full animate-spin" />
              {imageFile ? 'Uploading…' : 'Saving…'}
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d={published ? 'M5 13l4 4L19 7' : 'M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4'} />
              </svg>
              {published ? 'Publish post' : 'Save draft'}
            </>
          )}
        </button>
      </div>
    </form>
  )
}
