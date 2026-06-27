import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { createClient } from '@/lib/supabase/server'
import Navbar from '@/components/Navbar'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })

export const metadata: Metadata = {
  title: 'SupaBlog — Full-Stack Next.js + Supabase',
  description: 'A realtime, authenticated blog built with Next.js 14 and Supabase.',
  openGraph: {
    title: 'SupaBlog',
    description: 'Write, publish, and connect — powered by Supabase.',
    type: 'website',
  },
}

export default async function RootLayout({  
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  return (
    <html lang="en" className={inter.variable}>
      <body className="bg-bg text-offwhite antialiased min-h-screen">
        {/* Ambient background glows */}
        <div className="fixed inset-0 pointer-events-none" aria-hidden>
          <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-brand/10 blur-3xl" />
          <div className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full bg-accent/8 blur-3xl" />
        </div>

        <div className="relative z-10">
          <Navbar user={user} />
          <main className="min-h-[calc(100vh-64px)]">{children}</main>
          <footer className="border-t border-slate/30 py-8 text-center text-sm text-muted">
            <p>
              Built with{' '}
              <span className="text-brand font-medium">Supabase</span> &{' '}
              <span className="text-accent font-medium">Next.js 14</span>
            </p>
          </footer>
        </div>
      </body>
    </html>
  )
}
