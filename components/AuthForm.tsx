'use client'

import { Auth } from '@supabase/auth-ui-react'
import { ThemeSupa } from '@supabase/auth-ui-shared'
import { createClient } from '@/lib/supabase/client'

export default function AuthForm({ redirectTo }: { redirectTo?: string }) {
  const supabase = createClient()
  const origin = typeof window !== 'undefined' ? window.location.origin : ''
  const callbackUrl = `${origin}/auth/callback${redirectTo ? `?redirectTo=${redirectTo}` : ''}`

  return (
    <Auth
      supabaseClient={supabase}
      appearance={{
        theme: ThemeSupa,
        variables: {
          default: {
            colors: {
              brand:           '#3ECF8E',
              brandAccent:     '#26A870',
              brandButtonText: '#0F1117',
              inputBackground: '#1A1F2E',
              inputBorder:     '#334155',
              inputText:       '#F0F4F8',
              inputPlaceholder:'#94A3B8',
              messageText:     '#EF4444',
              anchorTextColor: '#3ECF8E',
              dividerBackground:'#334155',
            },
            fonts: {
              bodyFontFamily: 'Inter, system-ui, sans-serif',
              buttonFontFamily:'Inter, system-ui, sans-serif',
              inputFontFamily: 'Inter, system-ui, sans-serif',
            },
            radii: {
              borderRadiusButton: '10px',
              buttonBorderRadius: '10px',
              inputBorderRadius:  '10px',
            },
          },
        },
        style: {
          button: {
            fontWeight: '600',
            fontSize: '14px',
          },
          input: {
            fontSize: '14px',
          },
          label: {
            fontSize: '13px',
            color: '#94A3B8',
            marginBottom: '6px',
          },
        },
      }}
      providers={['github', 'google']}
      redirectTo={callbackUrl}
      localization={{
        variables: {
          sign_in: {
            email_label: 'Email address',
            password_label: 'Password',
            button_label: 'Sign in',
            social_provider_text: 'Continue with {{provider}}',
          },
          sign_up: {
            email_label: 'Email address',
            password_label: 'Create a password',
            button_label: 'Create account',
            social_provider_text: 'Continue with {{provider}}',
          },
        },
      }}
    />
  )
}
