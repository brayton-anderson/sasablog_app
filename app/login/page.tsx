import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import AuthForm from '@/components/AuthForm'

export const metadata = { title: 'Sign in — SupaBlog' }

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirectTo?: string }>
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const params = await searchParams

  if (user) redirect(params.redirectTo ?? '/')

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-20">
      {/* Background glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px]
                      bg-brand/5 rounded-full blur-3xl pointer-events-none" />

      <div className="relative w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl
                          bg-brand/10 border border-brand/30 mb-4">
            <svg className="w-7 h-7 text-brand" viewBox="0 0 24 24" fill="currentColor">
              <path d="M21.362 9.354H12V.396a.396.396 0 0 0-.716-.233L2.203 12.424l-.401.562a1.04 1.04 0 0 0 .836 1.659H12v8.959a.396.396 0 0 0 .716.233l9.081-12.261.401-.562a1.04 1.04 0 0 0-.836-1.66z"/>
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-offwhite">Welcome to SupaBlog</h1>
          <p className="text-muted mt-1.5 text-sm">Sign in to write and publish your posts</p>
        </div>

        {/* Auth card */}
        <div className="bg-card border border-slate/30 rounded-2xl p-8 shadow-card">
          <AuthForm redirectTo={params.redirectTo} />
        </div>

        <p className="text-center text-xs text-muted mt-6">
          By signing in you agree to our terms. Your data is secured by Supabase RLS.
        </p>
      </div>
    </div>
  )
}
