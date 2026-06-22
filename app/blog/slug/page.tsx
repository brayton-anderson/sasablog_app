import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import CommentFeed from '@/components/CommentFeed'
import type { Post, Comment } from '@/types'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const supabase = await createClient()
  const { data: post } = await supabase
    .from('posts')
    .select('title, content')
    .eq('slug', slug)
    .single()

  if (!post) return { title: 'Post not found' }
  return {
    title: `${post.title} — SupaBlog`,
    description: post.content.slice(0, 150),
  }
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const supabase = await createClient()

  const { data: post, error } = await supabase
    .from('posts')
    .select(`
      *, author:user_id ( email, display_name )
    `)
    .eq('slug', slug)
    .eq('published', true)
    .single()

  if (error || !post) notFound()

  const typedPost = post as unknown as Post

  // Fetch initial comments (server-side for fast render)
  const { data: initialComments } = await supabase
    .from('comments')
    .select(`*, author:user_id ( email, display_name )`)
    .eq('post_id', post.id)
    .order('created_at', { ascending: true })

  // Get current user for comment form
  const { data: { user } } = await supabase.auth.getUser()

  const formattedDate = new Date(post.created_at).toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric',
  })

  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      {/* Back link */}
      <a href="/" className="inline-flex items-center gap-2 text-sm text-muted hover:text-brand
                             transition-colors mb-8">
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        All posts
      </a>

      {/* Post header */}
      <header className="mb-8">
        {typedPost.image_url && (
          <div className="relative aspect-[16/9] rounded-2xl overflow-hidden mb-8 border border-slate/20">
            <Image
              src={typedPost.image_url}
              alt={typedPost.title}
              fill
              className="object-cover"
              priority
            />
          </div>
        )}

        <h1 className="text-4xl font-bold text-offwhite mb-4 leading-tight">
          {typedPost.title}
        </h1>

        <div className="flex flex-wrap items-center gap-4 text-sm text-muted">
          <span className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-full bg-brand/20 flex items-center justify-center
                             text-brand font-bold text-xs">
              {(typedPost.author?.display_name ?? typedPost.author?.email ?? '?')[0].toUpperCase()}
            </span>
            {typedPost.author?.display_name ?? typedPost.author?.email?.split('@')[0]}
          </span>
          <span>·</span>
          <time dateTime={typedPost.created_at}>{formattedDate}</time>
          {typedPost.word_count && (
            <>
              <span>·</span>
              <span>{typedPost.word_count.toLocaleString()} words</span>
              <span>·</span>
              <span>{Math.ceil(typedPost.word_count / 200)} min read</span>
            </>
          )}
        </div>
      </header>

      {/* Divider */}
      <div className="h-px bg-gradient-to-r from-transparent via-slate/40 to-transparent mb-8" />

      {/* Post content */}
      <div className="prose-blog text-lg whitespace-pre-wrap">
        {typedPost.content}
      </div>

      {/* Divider */}
      <div className="h-px bg-gradient-to-r from-transparent via-slate/40 to-transparent mt-12 mb-10" />

      {/* Comments — client component with realtime */}
      <CommentFeed
        postId={typedPost.id}
        initialComments={(initialComments ?? []) as unknown as Comment[]}
        currentUser={user ? { id: user.id, email: user.email ?? '' } : null}
      />
    </article>
  )
}
