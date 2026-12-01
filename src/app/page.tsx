import { Suspense } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { readSession } from "@/lib/server-session";

export const instant = false;

async function Entry(): Promise<never> {
  if (await readSession("operational").catch(() => null))
    redirect(auth.operational.homePage);
  if (await readSession("institutional").catch(() => null))
    redirect(auth.institutional.homePage);
  redirect(auth.operational.loginPage);
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <main id="conteudo" tabIndex={-1} className="error-scene" role="status">
          Verificando acesso…
        </main>
      }
    >
      <Entry />
    </Suspense>
  );
}
