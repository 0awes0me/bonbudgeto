import type { NextAuthConfig } from "next-auth";

/**
 * @summary NextAuth configuration shared between the full auth setup and
 * the Edge-compatible middleware. Kept separate from auth.ts to avoid
 * importing Prisma/bcrypt in the Edge Runtime.
 */
export const authConfig = {
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  providers: [], // Providers added in auth.ts (credentials requires Node runtime)
  callbacks: {
    async authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isOnProtectedRoute = [
        "/dashboard",
        "/transactions",
        "/categories",
        "/budgets",
      ].some((path) => nextUrl.pathname.startsWith(path));
      if (isOnProtectedRoute && !isLoggedIn) {
        return Response.redirect(new URL("/login", nextUrl));
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
