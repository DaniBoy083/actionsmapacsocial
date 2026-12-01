"use client";

import Image from "next/image";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Alert, Button, TextField } from "@mui/material";
import { errorMessage } from "@/lib/api";
import { auth } from "@/lib/auth";
import { authContext, signIn } from "@/lib/auth-client";

export default function OperationalLogin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [failure, setFailure] = useState("");
  const [busy, setBusy] = useState(false);
  const context = useQuery(authContext);
  async function login(event: React.FormEvent) {
    event.preventDefault();
    if (busy || !context.data?.acesso_operacional) return;
    setBusy(true);
    setFailure("");
    try {
      await signIn("operational", {
        identifier: username,
        password,
      });
    } catch (error) {
      setFailure(errorMessage(error));
      setBusy(false);
    }
  }
  return (
    <main id="conteudo" tabIndex={-1} className="login-scene">
      <div className="login-stack">
        <section
          className="login-card"
          aria-labelledby="operational-login-title"
        >
          <Image
            className="brand-image"
            src="/logo-ac-social.png"
            unoptimized
            alt="AC Social"
            width={80}
            height={80}
            priority
          />
          <h1 id="operational-login-title">Acesso da equipe da ação</h1>
          <p>
            Oftalmologista, optometrista e recepção entram com seu usuário
            individual do Actions Map.
          </p>
          {context.data?.demonstracao && (
            <Alert severity="warning" sx={{ mb: 2, textAlign: "left" }}>
              <strong>Demonstração · dados fictícios</strong>
              <p>
                Use somente dados sintéticos. Os botões preenchem credenciais de
                exemplo.
              </p>
              <div className="demo-accesses">
                {[
                  ["Oftalmologista", "oftalmo.demo"],
                  ["Optometrista", "opto.demo"],
                  ["Recepção", "recepcao.demo"],
                ].map(([label, user]) => (
                  <Button
                    key={user}
                    type="button"
                    variant="outlined"
                    onClick={() => {
                      setUsername(user);
                      setPassword("Demonstracao-local-2026!");
                      setFailure("");
                    }}
                  >
                    Preencher acesso de {label}
                  </Button>
                ))}
              </div>
            </Alert>
          )}
          {context.data && !context.data.acesso_operacional && (
            <Alert role="status" severity="info" sx={{ mb: 2 }}>
              O acesso operacional aguarda liberação da equipe responsável.
            </Alert>
          )}
          {context.isError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              Não foi possível verificar a disponibilidade do acesso
              operacional.
              <Button type="button" onClick={() => void context.refetch()}>
                Tentar novamente
              </Button>
            </Alert>
          )}
          <form method="post" onSubmit={login} aria-busy={busy}>
            <div className="login-fields">
              <TextField
                id="operational-username"
                name="username"
                label="Usuário do Actions Map"
                autoComplete="username"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                slotProps={{ htmlInput: { maxLength: 80 } }}
              />
              <TextField
                id="operational-password"
                name="password"
                label="Senha"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                slotProps={{ htmlInput: { maxLength: 128 } }}
              />
            </div>
            {failure && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {failure}
              </Alert>
            )}
            <Button
              type="submit"
              variant="contained"
              fullWidth
              disabled={busy || !context.data?.acesso_operacional}
            >
              {busy || context.isPending
                ? "Verificando acesso…"
                : "Entrar na minha ação"}
            </Button>
          </form>
          <a className="login-switch" href={auth.institutional.loginPage}>
            Acesso restrito
          </a>
          <p>
            Seu acesso e as ações disponíveis são definidos pela Administração.
            Solicite suporte para criação ou redefinição da senha.
          </p>
        </section>
      </div>
    </main>
  );
}
