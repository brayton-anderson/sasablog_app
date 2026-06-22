import { createClient } from '@/lib/supabase/server'
import PostCard from '@/components/PostCard'
import HeroSection from '@/components/HeroSection'
import type { Post } from '@/types'

export const revalidate = 0 // always fresh

export default async function HomePage() {
  const supabase = await createClient()

  const { data: posts, error } = await supabase
    .from('posts')
    .select(`
      id, title, slug, content, image_url, published,
      word_count, created_at, user_id,
      author:user_id ( email, display_name ),
      comments ( count )
    `)
    .eq('published', true)
    .order('created_at', { ascending: false })
    .limit(20)

  if (error) {
    console.error('Feed error:', error.message)
  }

  const typedPosts = (posts ?? []) as unknown as Post[]

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
      <HeroSection postCount={typedPosts.length} />

      {typedPosts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-32 text-center">
          <div className="w-20 h-20 rounded-2xl bg-card border border-slate/30 flex items-center justify-center mb-6 text-4xl">
            ✍️
          </div>
          <h2 className="text-xl font-semibold text-offwhite mb-2">No posts yet</h2>
          <p className="text-muted max-w-sm">
            Be the first to publish something. Sign in and write your first post.
          </p>
          <a
            href="/blog/new"
            className="mt-6 px-6 py-2.5 rounded-xl bg-brand text-bg font-semibold text-sm
                       hover:bg-brand-dark transition-colors"
          >
            Write a post
          </a>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {typedPosts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </div>
  )
}
