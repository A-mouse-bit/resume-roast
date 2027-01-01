import NextAuth from "next-auth";
import Google from "@auth/core/providers/google";

export const { auth, handlers, signOut } = NextAuth({
  providers: [
    Google({
      clientId: process.env.GOOGLE_ID!,
      clientSecret: process.env.GOOGLE_SECRET!,
    }),
  ],
  secret: process.env.NEXTAUTH_SECRET,
  pages: {
    error: "/api/auth/signin",
  },
});
