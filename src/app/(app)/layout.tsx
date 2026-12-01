import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import type { Session } from "@/lib/api";
import { auth } from "@/lib/auth";
import { readSession } from "@/lib/server-session";
// A verificação da identidade sempre aguarda a sessão atual do servidor.
export const instant = false;
async function SessionGate({ children }: { children: React.ReactNode }) {
  let session: Session | null;
  try {
    session = await readSession("institutional");
  } catch {
    return (
      <main id="conteudo" tabIndex={-1} className="error-scene">
        <div className="error-card">
          <h1>API indisponível</h1>
          <p>Inicie o backend e recarregue esta página.</p>
          <Link href={auth.institutional.loginPage}>Voltar ao acesso restrito</Link>
        </div>
      </main>
    );
  }
  if (!session) redirect(auth.institutional.loginPage);
  return <AppShell session={session}>{children}</AppShell>;
}
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <main id="conteudo" tabIndex={-1} className="error-scene" aria-busy="true">
          Verificando acesso institucional…
        </main>
      }
    >
      <SessionGate>{children}</SessionGate>
    </Suspense>
  );
}
