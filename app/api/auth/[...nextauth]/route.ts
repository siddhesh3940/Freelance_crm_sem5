import NextAuth from 'next-auth'
import GoogleProvider from 'next-auth/providers/google'
import CredentialsProvider from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { db } from '@/lib/db'

const handler = NextAuth({
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || 'demo-client-id',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || 'demo-client-secret',
      authorization: {
        params: {
          prompt: "consent",
          access_type: "offline",
          response_type: "code"
        }
      }
    }),
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null

        try {
          // Demo credentials
          if (credentials.email === 'admin@demo.com' && credentials.password === 'password') {
            return {
              id: 'demo-user-id',
              email: 'admin@demo.com',
              name: 'Demo User',
            }
          }

          // Check database for real user
          const user = await db.user.findUnique({
            where: { email: credentials.email }
          })

          if (user && user.password) {
            const isValid = await bcrypt.compare(credentials.password, user.password)
            if (isValid) {
              return {
                id: user.id,
                email: user.email,
                name: user.name,
              }
            }
          }

          return null
        } catch (error) {
          console.error('Auth error:', error)
          return null
        }
      }
    })
  ],
  session: { strategy: 'jwt' },
  pages: {
    signIn: '/login',
  },
  callbacks: {
    async signIn({ user, account, profile }) {
      console.log('SignIn callback:', { user, account, profile })
      
      // Handle Google OAuth
      if (account?.provider === 'google') {
        try {
          // For demo mode, allow Google OAuth without database
          if (process.env.GOOGLE_CLIENT_ID === 'demo-client-id') {
            console.log('Demo mode: Allowing Google OAuth')
            return true
          }

          // Check if user exists
          const existingUser = await db.user.findUnique({
            where: { email: user.email! }
          })

          if (!existingUser) {
            // Create new user
            await db.user.create({
              data: {
                name: user.name!,
                email: user.email!,
                emailVerified: new Date(),
                // No password for OAuth users
              }
            })
          }
        } catch (error) {
          console.error('Error creating user:', error)
          // In demo mode, still allow sign in
          if (process.env.GOOGLE_CLIENT_ID === 'demo-client-id') {
            return true
          }
          return false
        }
      }
      
      return true
    },
    async redirect({ url, baseUrl }) {
      console.log('Redirect callback:', { url, baseUrl })
      if (url.startsWith('/')) return `${baseUrl}${url}`
      else if (new URL(url).origin === baseUrl) return url
      return `${baseUrl}/dashboard`
    },
    async jwt({ token, user, account }) {
      if (user) {
        token.id = user.id
      }
      return token
    },
    async session({ session, token }) {
      if (token && session.user) {
        (session.user as any).id = token.id as string
      }
      return session
    }
  },
  debug: process.env.NODE_ENV === 'development',
  secret: process.env.NEXTAUTH_SECRET
})

export { handler as GET, handler as POST }