import "server-only";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

// The one place that knows where your Better Auth instance lives.
// Change this import if your `betterAuth(...)` export is somewhere else.
import { auth } from "@/lib/auth";
import { ROUTES } from "@/lib/constants";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
};

/**
 * The signed-in user from the session cookie, or null. Memoised per request,
 * so layouts, pages and actions can all call it freely.
 */
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  const { id, name, email } = session.user;
  return { id, name, email };
});

/** For Server Components: send signed-out visitors to the login page. */
export async function requireUser(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect(ROUTES.login);
  return user;
}
