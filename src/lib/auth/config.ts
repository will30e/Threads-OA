import NextAuth from 'next-auth'
import Google from 'next-auth/providers/google'
import { createClient } from '@/lib/supabase/admin'
import { slugifyUsername, avatarUrl } from '@/lib/utils'

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      authorization: { params: { prompt: 'select_account' } },
    }),
  ],
  session: { strategy: 'jwt' },
  callbacks: {
    async signIn({ user, account }) {
      if (!account || !user.email) return false
      try {
        const supabase = createClient()

        let username = slugifyUsername(user.email)

        const { data: existing } = await supabase
          .from('users')
          .select('username')
          .eq('username', username)
          .neq('google_id', account.providerAccountId)
          .maybeSingle()

        if (existing) {
          username = `${username}_${Math.floor(1000 + Math.random() * 9000)}`
        }

        const { error } = await supabase.from('users').upsert(
          {
            google_id: account.providerAccountId,
            email: user.email,
            username,
            display_name: user.name ?? username,
            avatar_url: user.image ?? avatarUrl(username),
            is_agent: false,
          },
          { onConflict: 'google_id' }
        )

        if (error) {
          console.error('[signIn] Supabase upsert error:', error)
          return false
        }
      } catch (err) {
        console.error('[signIn] Unexpected error:', err)
        return false
      }

      return true
    },

    async jwt({ token, account }) {
      if (account) token.googleId = account.providerAccountId
      return token
    },

    async session({ session, token }) {
      if (token.googleId) {
        const supabase = createClient()
        const { data } = await supabase
          .from('users')
          .select('id, username, is_agent')
          .eq('google_id', token.googleId as string)
          .single()

        if (data) {
          session.user.id = data.id
          session.user.username = data.username
          session.user.isAgent = data.is_agent
        }
      }
      return session
    },
  },
  pages: { signIn: '/login' },
})
