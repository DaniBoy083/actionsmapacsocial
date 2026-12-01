import { Suspense } from "react";
import { redirect } from "next/navigation";
import type { Session } from "@/lib/api";
import { auth } from "@/lib/auth";
import { readSession } from "@/lib/server-session";
import { OperationalShell } from "@/components/operational-shell";

export const instant = false;
async function Gate({ children }: { children: React.ReactNode }) {
  let session: Session | null;
  try {
    session = await readSession("operational");
  } catch {
    return (
      <main id="conteudo" tabIndex={-1} className="error-scene">
        <div className="error-card">
          <h1>API indisponível</h1>
          <p>Recarregue a página após restabelecer a conexão.</p>
        </div>
      </main>
    );
  }
  if (!session) redirect(auth.operational.loginPage);
  return <OperationalShell session={session}>{children}</OperationalShell>;
}
export default function OperationalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <main id="conteudo" tabIndex={-1} className="error-scene" aria-busy="true">
          Verificando acesso…
        </main>
      }
    >
      <Gate>{children}</Gate>
    </Suspense>
  );
}
