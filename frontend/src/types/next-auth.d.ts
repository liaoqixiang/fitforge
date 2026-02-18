import "next-auth";

declare module "next-auth" {
  interface Session {
    userId?: string;
    userRole?: string;
    accessToken?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    userId?: string;
    userRole?: string;
    provider?: string;
    accessToken?: string;
  }
}
