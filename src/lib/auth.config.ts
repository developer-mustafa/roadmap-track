import type { NextAuthConfig } from "next-auth";
import type { AppRole } from "@/types/next-auth";

/**
 * Edge-safe Auth.js configuration shared with middleware (no Prisma imports).
 */
export const authConfig: NextAuthConfig = {
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  providers: [],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user.role as AppRole) || "STUDENT";
        token.isActive = user.isActive !== false;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.id) {
        session.user.id = String(token.id);
        session.user.role = (token.role as AppRole) || "STUDENT";
        session.user.isActive = token.isActive !== false;
      }
      return session;
    },
  },
};
