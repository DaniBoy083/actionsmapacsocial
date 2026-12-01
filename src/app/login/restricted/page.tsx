"use client";
import Image from "next/image";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Alert,
  Button,
  IconButton,
  InputAdornment,
  TextField,
} from "@mui/material";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { FiEye, FiEyeOff, FiLock, FiMail, FiShield } from "react-icons/fi";
import { errorMessage } from "@/lib/api";
import { auth } from "@/lib/auth";
import { authContext, signIn } from "@/lib/auth-client";
const schema = z.object({
  identifier: z.email("Informe um e-mail válido."),
  password: z.string().min(1, "Informe sua senha.").max(1024),
});
export default function RestrictedLogin() {
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState("");
  const context = useQuery(authContext);
  const demo = context.data?.demonstracao === true;
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) });
  const { ref: emailRef, ...emailField } = register("identifier");
  const { ref: passwordRef, ...passwordField } = register("password");

  async function submit(data: z.infer<typeof schema>) {
    setError("");
    try {
      await signIn("institutional", data);
    } catch (error) {
      setError(errorMessage(error));
    }
  }
  return (
    <main id="conteudo" tabIndex={-1} className="login-scene">
      <div className="login-stack">
        <div className="eyebrow">
          {demo ? "Demonstração local" : "Acesso institucional"} | AC Actions
          Map
        </div>
        <section className="login-card" aria-labelledby="login-title">
          <Image
            className="brand-image"
            src="/logo-ac-social.png"
            unoptimized
            alt="AC Social"
            width={80}
            height={80}
            priority
          />
          <h1 id="login-title">Acesso restrito</h1>
          <p>
            {demo
              ? "Explore a aplicação com dados fictícios e descartáveis."
              : "Administração e Tecnologia entram com e-mail institucional e senha."}
          </p>
          {demo && (
            <Alert severity="warning" sx={{ mb: 2, textAlign: "left" }}>
              <strong>Demonstração · dados fictícios</strong>
              <p>
                Use somente dados sintéticos. Reiniciar restaura os exemplos.
                Nenhum atendimento real deve ser registrado.
              </p>
              <div className="demo-accesses">
                {[
                  ["Administração", "admin@demo.invalid"],
                  ["Tecnologia", "tecnologia@demo.invalid"],
                ].map(([label, email]) => (
                  <Button
                    key={email}
                    type="button"
                    variant="outlined"
                    onClick={() => {
                      setValue("identifier", email, { shouldValidate: true });
                      setValue("password", "Demonstracao-local-2026!", {
                        shouldValidate: true,
                      });
                      setError("");
                    }}
                  >
                    Preencher acesso de {label}
                  </Button>
                ))}
              </div>
            </Alert>
          )}
          <form
            method="post"
            onSubmit={handleSubmit(submit)}
            noValidate
            aria-busy={isSubmitting}
          >
            <div className="login-fields">
              <TextField
                id="institutional-email"
                label="E-mail"
                type="email"
                autoComplete="username"
                {...emailField}
                inputRef={emailRef}
                error={!!errors.identifier}
                helperText={errors.identifier?.message}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <FiMail />
                      </InputAdornment>
                    ),
                  },
                }}
              />
              <TextField
                id="institutional-password"
                label="Senha"
                type={visible ? "text" : "password"}
                autoComplete="current-password"
                {...passwordField}
                inputRef={passwordRef}
                error={!!errors.password}
                helperText={errors.password?.message}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <FiLock />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          type="button"
                          aria-label={
                            visible ? "Ocultar senha" : "Mostrar senha"
                          }
                          onClick={() => setVisible(!visible)}
                        >
                          {visible ? <FiEyeOff /> : <FiEye />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  },
                }}
              />
            </div>
            {error && (
              <Alert severity="error" sx={{ mb: 2, textAlign: "left" }}>
                {error}
              </Alert>
            )}
            <Button
              type="submit"
              variant="contained"
              fullWidth
              disabled={isSubmitting}
            >
              {isSubmitting ? "Verificando acesso…" : "Acessar plataforma"}
            </Button>
          </form>
          <a className="login-switch" href={auth.operational.loginPage}>
            Voltar ao login das ações
          </a>
          <div className="support-box">
            <strong>
              <FiShield style={{ display: "inline", marginRight: 6 }} />
              Suporte de acesso
            </strong>
            <p>
              Precisa de suporte? Fale com a equipe administrativa da AC Social
              para liberar ou atualizar seu acesso.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
