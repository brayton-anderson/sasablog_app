'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { User } from '@supabase/supabase-js'

export default function Navbar({ user }: { user: User | null }) {
  const router = useRouter()
  const supabase = createClient()

  async function handleSignOut() {
    await supabase.auth.signOut()
    router.refresh()
    router.push('/')
  }

  return (
    <nav className="sticky top-0 z-50 backdrop-blur-xl bg-bg/80 border-b border-slate/20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-brand/15 border border-brand/30 flex items-center justify-center
                          group-hover:bg-brand/25 transition-colors">
            <svg className="w-4 h-4 text-brand" viewBox="0 0 24 24" fill="currentColor">
              <path d="M21.362 9.354H12V.396a.396.396 0 0 0-.716-.233L2.203 12.424l-.401.562a1.04 1.04 0 0 0 .836 1.659H12v8.959a.396.396 0 0 0 .716.233l9.081-12.261.401-.562a1.04 1.04 0 0 0-.836-1.66z"/>
            </svg>
          </div>
          <span className="font-bold text-offwhite text-lg tracking-tight">
            Supa<span className="text-brand">Blog</span>
          </span>
        </Link>

        {/* Actions */}
        <div className="flex items-center gap-3">
          {user ? (
            <>
              <Link
                href="/blog/new"
                className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-xl bg-brand text-bg
                           text-sm font-semibold hover:bg-brand-dark transition-all
                           hover:-translate-y-px active:translate-y-0"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Write
              </Link>

              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-brand/20 border border-brand/30 flex items-center
                                justify-center text-brand font-bold text-xs">
                  {(user.email ?? 'U')[0].toUpperCase()}
                </div>
                <span className="hidden md:block text-sm text-muted truncate max-w-[140px]">
                  {user.email}
                </span>
              </div>

              <button
                onClick={handleSignOut}
                className="px-3 py-2 rounded-xl border border-slate/30 text-sm text-muted
                           hover:border-slate/60 hover:text-offwhite transition-all"
              >
                Sign out
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="px-4 py-2 rounded-xl bg-card border border-slate/30 text-sm text-offwhite
                         font-medium hover:border-brand/40 hover:bg-card/80 transition-all"
            >
              Sign in
            </Link>
          )}
        </div>
      </div>
    </nav>
  )
}
