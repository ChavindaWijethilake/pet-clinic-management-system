import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/server/auth";

// Better Auth endpoints (session, sign-in, sign-out, password reset).
export const { GET, POST } = toNextJsHandler(auth);
