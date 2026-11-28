import { DefaultSession } from "next-auth";

export type AppRole = "STUDENT" | "TEACHER" | "SUPER_ADMIN";

declare module "next-auth" {
  interface User {
    role?: AppRole;
    isActive?: boolean;
  }
  interface Session {
    user: {
      id: string;
      role: AppRole;
      isActive: boolean;
    } & DefaultSession["user"];
  }
}
