"use client";
import { AccessibilityControls } from "@/components/accessibility-controls";
import "./globals.css";
import "./accessibility.css";
export default function GlobalError({
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <html lang="pt-BR">
      <head>
        <title>Serviço indisponível | AC Actions Map</title>
      </head>
      <body
        style={{
          margin: 0,
          padding: 32,
          background: "#fff8f9",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <main
          id="conteudo"
          style={{
            maxWidth: 560,
            margin: "12vh auto",
            padding: "clamp(1rem, 5vw, 2rem)",
            background: "white",
            borderRadius: 20,
          }}
        >
          <p>AC SOCIAL | AC ACTIONS MAP</p>
          <h1>Serviço temporariamente indisponível</h1>
          <p>Recarregue a página ou procure a equipe de Tecnologia.</p>
          <button
            onClick={retry}
            style={{
              background: "#b80d27",
              color: "white",
              border: 0,
              padding: "14px 22px",
              borderRadius: 12,
              cursor: "pointer",
              font: "inherit",
            }}
          >
            Tentar novamente
          </button>
          <p>
            <a href="/login">Voltar ao acesso institucional</a>
          </p>
        </main>
        <AccessibilityControls />
      </body>
    </html>
  );
}
