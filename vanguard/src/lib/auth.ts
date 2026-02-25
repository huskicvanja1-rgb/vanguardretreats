import type { NextAuthOptions, User } from "next-auth";
import type { JWT } from "next-auth/jwt";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

const adminAllowlist = (process.env.ADMIN_EMAILS || "")
  .split(",")
  .map((email) => email.trim().toLowerCase())
  .filter(Boolean);

export const authOptions: NextAuthOptions = {
  session: {
    strategy: "jwt",
  },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const email = credentials?.email?.toLowerCase();
        const password = credentials?.password;
        if (!email || !password) return null;

        if (adminAllowlist.length && !adminAllowlist.includes(email)) {
          return null;
        }

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) return null;

        const isValid = await bcrypt.compare(password, user.passwordHash);
        if (!isValid) return null;

        return {
          id: user.id,
          name: user.name || "Admin",
          email: user.email,
          role: user.role,
        } satisfies User & { role: string };
      },
    }),
  ],
  callbacks: {
    async session({ session, token }) {
      const typedToken = token as JWT & { role?: string };
      if (session.user) {
        session.user.id = token.sub || "";
        session.user.role = typedToken.role || "USER";
      }
      return session;
    },
    async jwt({ token, user }) {
      const typedUser = user as (User & { role?: string }) | undefined;
      if (typedUser?.role) {
        (token as JWT & { role?: string }).role = typedUser.role;
      }
      return token;
    },
  },
  pages: {
    signIn: "/admin/login",
  },
};
