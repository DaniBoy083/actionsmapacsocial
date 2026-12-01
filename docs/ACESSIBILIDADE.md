# Acessibilidade no AC Actions Map

O botão **Acessibilidade** fica no canto inferior direito. O painel ajusta
tamanho do texto de 100% a 200%, alto contraste, espaçamento do texto, sublinhado
de links e redução de movimento. **Restaurar padrões** repõe os valores iniciais.
As escolhas ficam neste navegador e origem. Se o navegador bloquear o
armazenamento, os ajustes funcionam até recarregar a página ou fechar a aba. São
armazenadas somente as preferências visuais.

Use `Tab` para percorrer os controles, `Enter` para acionar botões e `Espaço` para
alternar caixas de seleção. Com o painel aberto, `Esc` ou **Fechar** devolve o
foco ao ícone. No início da página, **Ir para o conteúdo** posiciona o foco na
área principal. As tabelas que exigem rolagem horizontal podem receber foco e
ser roladas pelo teclado. O painel respeita as cores forçadas do sistema e fica
fora dos impressos.

## Requisitos da interface

A meta é **WCAG 2.2 nível AA**. Avalie cada página e processo completo com o
painel fechado e as preferências nos padrões, e verifique também se os ajustes
introduzem regressões. [Recomendação WCAG 2.2](https://www.w3.org/TR/WCAG22/).

| Princípio | Requisitos de desenvolvimento e revisão | Critérios relacionados |
| --- | --- | --- |
| Perceptível | Use alternativas textuais para imagens informativas e rótulos em controles. Preserve contraste mínimo de 4,5:1 para texto comum, 3:1 para texto grande e 3:1 para limites de controles que identificam seu estado. Valide ampliação, largura de 320 CSS px e alteração de espaçamento. | 1.1.1, 1.3.1, 1.4.3, 1.4.4, 1.4.10–1.4.12 |
| Operável | Garanta acesso por teclado, ordem lógica, foco visível e desobstruído, áreas de toque e retorno de foco nos diálogos. Reserve rolagem horizontal para regiões que precisam manter a estrutura bidimensional, como algumas tabelas. | 2.1.1, 2.1.2, 2.4.1–2.4.3, 2.4.7, 2.4.11, 2.5.8 |
| Compreensível | Use títulos de página, instruções, rótulos em português e mensagens específicas de erro. Mantenha colagem, preenchimento automático e gerenciadores de senha disponíveis no acesso. | 2.4.2, 3.1.1, 3.3.1–3.3.3, 3.3.8 |
| Robusto | Prefira elementos HTML nativos e componentes com nome, papel, valor e estados acessíveis. Anuncie alterações de estado relevantes e confira seu comportamento com tecnologia assistiva. | 4.1.2, 4.1.3 |

O layout da aplicação fornece idioma `pt-BR`, link de salto e acesso às
preferências. Use um único conteúdo principal por tela, com `id="conteudo"` e
`tabIndex={-1}`. Defina um título de página pelo metadado da rota, associe
títulos aos diálogos e dê um nome a cada região de tabela que recebe foco.
Prefira unidades relativas para texto e layouts que aceitem quebra de linha.
Para o painel nativo, a modalidade e o fechamento por `Esc` são fornecidos
pelo navegador. [Padrão de diálogos do W3C](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/).

## Verificação local e homologação

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run build
npx.cmd playwright install chromium
npm.cmd run test:e2e -- tests/e2e/accessibility.spec.ts
npm.cmd run test:e2e
npm.cmd run test:demo
```

Em 01/12/2026, as suítes registraram 38 cenários de ponta a ponta e 10 do demo
aprovados em Chromium de desktop e celular emulado, com dados sintéticos. O
build, o TypeScript, o ESLint e os 215 testes de backend também passaram.
Os oito cenários novos verificam teclado, retorno de foco, axe, ampliação em
320 CSS px, persistência das preferências, cores forçadas, movimento reduzido e
ocultação do botão em impressão.

1. Use apenas dados sintéticos. Em cada perfil permitido, percorra o login, as
   listas, os filtros, os formulários, as confirmações e os erros com `Tab`,
   `Shift+Tab`, setas, `Enter`, `Espaço` e `Esc`. Confira que a edição permanece
   possível após mensagens de validação ou carregamento.
2. Repita com NVDA no Windows e VoiceOver no Safari. Confira títulos, ordem de
   leitura, estados dos controles, feedback durante as operações, autenticação,
   cabeçalhos de tabelas e entrada e saída de diálogos.
3. Verifique a ampliação do navegador em 200% e o equivalente a 320 CSS px de
   largura, e aplique espaçamento de texto. Confira também alto contraste,
   cores forçadas, preferência do sistema por movimento reduzido e foco em
   botões próximos ao ícone flutuante.
4. Use o ambiente e o equipamento de homologação para validar a leitura do
   documento autorizado e a impressão da ficha e etiqueta em escala real.
   Registre página, perfil, navegador, tecnologia assistiva, critério e
   resultado de cada verificação.

Os testes Playwright e axe cobrem estados específicos usando Chromium. A
homologação WCAG A e AA exige conferir os critérios aplicáveis em páginas e
processos completos, inclusive com avaliação humana. A comprovação de
conformidade geral permanece pendente. [Conformidade WCAG](https://www.w3.org/WAI/WCAG22/Understanding/conformance).

## Reversão

Para desfazer a entrega de acessibilidade, use `git revert <commit-de-acessibilidade>`
após registrar as versões posteriores. A alteração envolve frontend, testes e
documentação e pode ser revertida sem migração de dados. A preferência visual
fica no navegador até **Restaurar padrões** ou a limpeza dos dados do site.
