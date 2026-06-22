import Link from 'next/link'
import Image from 'next/image'
import type { Post } from '@/types'

export default function PostCard({ post }: { post: Post }) {
  const commentCount = post.comments?.[0]?.count ?? 0
  const readTime = post.word_count ? Math.ceil(post.word_count / 200) : null
  const excerpt = post.content.slice(0, 120).trim() + (post.content.length > 120 ? '…' : '')
  const authorLabel = post.author?.display_name ?? post.author?.email?.split('@')[0] ?? 'Anonymous'
  const formattedDate = new Date(post.created_at).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  })

  return (
    <Link href={`/blog/${post.slug}`} className="group block">
      <article className="h-full flex flex-col bg-card border border-slate/20 rounded-2xl overflow-hidden
                          card-hover hover:border-brand/30">
        {/* Cover image */}
        {post.image_url ? (
          <div className="relative aspect-[16/9] overflow-hidden">
            <Image
              src={post.image_url}
              alt={post.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-500"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-card/60 to-transparent" />
          </div>
        ) : (
          <div className="aspect-[16/9] bg-gradient-to-br from-brand/10 via-card to-accent/10
                          flex items-center justify-center text-4xl">
            ✍️
          </div>
        )}

        {/* Body */}
        <div className="flex flex-col flex-1 p-5">
          <h2 className="font-bold text-offwhite text-lg leading-snug mb-2
                         group-hover:text-brand transition-colors line-clamp-2">
            {post.title}
          </h2>
          <p className="text-muted text-sm leading-relaxed line-clamp-2 mb-4 flex-1">
            {excerpt}
          </p>

          {/* Footer meta */}
          <div className="flex items-center justify-between pt-4 border-t border-slate/20 mt-auto">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-6 h-6 rounded-full bg-brand/20 flex items-center justify-center
                               text-brand font-bold text-[10px] flex-shrink-0">
                {authorLabel[0].toUpperCase()}
              </span>
              <span className="text-xs text-muted truncate">{authorLabel}</span>
            </div>

            <div className="flex items-center gap-3 text-xs text-muted flex-shrink-0">
              {readTime && <span>{readTime}m read</span>}
              {commentCount > 0 && (
                <span className="flex items-center gap-1">
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                  {commentCount}
                </span>
              )}
              <span>{formattedDate}</span>
            </div>
          </div>
        </div>
      </article>
    </Link>
  )
}
