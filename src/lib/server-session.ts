import { cookies } from "next/headers";
import type { Session } from "@/lib/api";
import { auth, type AuthScope } from "@/lib/auth";
import { backendUrl } from "@/lib/backend";

const sessionCookies = {
  institutional: ["ac_actions_session", "ac_actions_demo_session"],
  operational: ["ac_actions_operational", "ac_actions_demo_operational"],
} as const;

export async function readSession(scope: AuthScope): Promise<Session | null> {
  const name =
    sessionCookies[scope][process.env.ACTIONS_LOCAL_DEMO === "1" ? 1 : 0];
  const token = (await cookies()).get(name)?.value;
  if (!token) return null;

  const response = await fetch(
    `${backendUrl()}/api/v1${auth[scope].apiPath}/me`,
    {
      headers: { Cookie: `${name}=${token}` },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(12_000),
    },
  );
  if (
    response.status === 401 ||
    response.status === 403 ||
    (scope === "operational" && response.status === 503)
  )
    return null;
  if (!response.ok) throw new Error("Serviço de autenticação indisponível.");
  return (await response.json()) as Session;
}
