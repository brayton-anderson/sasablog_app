import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import NewPostForm from '@/components/NewPostForm'

export const metadata = { title: 'Write a post — SupaBlog' }

export default async function NewPostPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login?redirectTo=/blog/new')

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-offwhite">New Post</h1>
        <p className="text-muted mt-1.5">Write something worth reading.</p>
      </div>
      <NewPostForm userId={user.id} userEmail={user.email ?? ''} />
    </div>
  )
}
