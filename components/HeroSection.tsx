export default function HeroSection({ postCount }: { postCount: number }) {
  return (
    <div className="mb-16 text-center">
      {/* Badge */}
      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full
                      bg-brand/10 border border-brand/25 text-brand text-xs font-medium mb-6">
        <span className="w-1.5 h-1.5 rounded-full bg-brand animate-pulse-soft" />
        Realtime · Authenticated · Open Source
      </div>

      <h1 className="text-5xl sm:text-6xl font-bold text-offwhite mb-4 leading-tight">
        Ideas worth{' '}
        <span className="text-gradient-brand">publishing.</span>
      </h1>
      <p className="text-lg text-muted max-w-xl mx-auto mb-8">
        A full-stack blog built with Next.js 14 and Supabase. Write, publish,
        and watch comments appear in real time — no refresh needed.
      </p>

      <div className="flex items-center justify-center gap-6">
        <a
          href="/blog/new"
          className="px-6 py-3 rounded-xl bg-brand text-bg font-semibold text-sm
                     hover:bg-brand-dark transition-all hover:-translate-y-0.5 shadow-glow"
        >
          Write a post
        </a>
        <a
          href="#posts"
          className="px-6 py-3 rounded-xl border border-slate/30 text-sm text-offwhite
                     hover:border-slate/60 transition-all"
        >
          Browse {postCount > 0 ? `${postCount} post${postCount !== 1 ? 's' : ''}` : 'posts'}
        </a>
      </div>

      {/* Tech stack badges */}
      <div className="flex flex-wrap items-center justify-center gap-2 mt-10">
        {['Supabase', 'Next.js 14', 'TypeScript', 'Tailwind CSS', 'Vercel'].map((t) => (
          <span
            key={t}
            className="px-2.5 py-1 rounded-md bg-card border border-slate/20 text-xs text-muted"
          >
            {t}
          </span>
        ))}
      </div>
    </div>
  )
}
