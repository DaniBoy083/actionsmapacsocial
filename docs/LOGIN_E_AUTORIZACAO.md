# Login e autorização do AC Actions Map

Entrega de 01/12/2026, baseada no [plano de reestruturação do login](AC-Actions-Map-Login-Plan.md)
e nos [princípios vinculantes do projeto](PLANO_ACTIONS_MAP_GPT61_SOL.md).

## Rotas e sessões

| Rota | Comportamento |
| --- | --- |
| `/` | O servidor consulta as sessões no FastAPI. Uma sessão operacional válida leva a `/operacao`. Na ausência dela, uma sessão institucional válida leva a `/dashboard`. Sem sessão válida, abre `/login`. |
| `/login` | Usuário e senha do Actions Map. A conta determina o perfil de Oftalmologista, Optometrista ou Recepção. O link **Acesso restrito** aparece abaixo do botão. |
| `/login/restricted` | E-mail institucional e senha de Administração ou Tecnologia. **Voltar ao login das ações** retorna a `/login`. |
| `/acesso` | Redirecionamento temporário para `/login`, para links operacionais antigos. |
| `/operacao` e subrotas | Exigem sessão operacional. Sem ela, encaminham a `/login`. |
| `/dashboard` e demais rotas institucionais | Exigem sessão institucional. Sem ela, encaminham a `/login/restricted`. Tecnologia tem acesso adicional a `/tecnologia/conexao`. |

Com os dois cookies válidos no mesmo navegador, a raiz prioriza a operação.
Cada logout revoga sua sessão no backend e retorna ao formulário correspondente.
Login, logout e troca de formulário carregam uma nova página para descartar o
estado anterior do frontend. Com `OPERATIONAL_ACCESS_ENABLED=false`, a tela
principal explica a indisponibilidade e oferece o link institucional.

## Fronteiras de autorização e ponto de integração

As chamadas do browser passam pelo proxy Next.js em `/api/backend`. O mecanismo
institucional usa `/api/v1/auth/{login,me,logout}` no FastAPI, com a identidade
institucional já existente. O mecanismo operacional usa
`/api/v1/operacao/auth/{login,me,logout}`, com credenciais e sessões próprias.
As consultas de sessão no Next usam exclusivamente o cookie do fluxo, com
validação no backend a cada leitura e resposta fora de cache. Cookies e tabelas
de sessão continuam separados, inclusive os cookies do demo. Origem, CSRF,
limite de tentativas, expiração e revogação são tratados pelo backend.

| Perfil | Autorização validada pelo backend |
| --- | --- |
| Recepção | Atendimentos das ações e locais atribuídos, cadastro e encaminhamento dentro do próprio escopo. APIs clínicas e institucionais bloqueadas. |
| Oftalmologista e Optometrista | Atendimentos designados, com ação, local, habilitação e autorização clínica válidos. A área clínica atual permite registro em preenchimento. |
| Administração | Gestão e indicadores institucionais. Operações técnicas reservadas a Tecnologia. |
| Tecnologia | Gestão, indicadores e operações técnicas de integração. Acesso clínico depende de autorização específica. |

`src/lib/auth.ts` reúne as rotas dos dois fluxos. `src/lib/auth-client.ts` concentra
login e logout, e `src/lib/server-session.ts` lê a sessão no servidor. A tela
institucional e a entrada institucional nesses módulos são os pontos de adaptação
para o AC Core. A etapa futura depende dos contratos homologados para Better Auth,
SSO, MFA por aplicativo TOTP, ciclo de sessão, perfis e redirecionamento seguro.
A autenticação operacional segue sob responsabilidade do Actions Map.
[Dependências de integração institucional](AC_CORE_PENDING_IMPLEMENTATIONS.md).

## Conformidade com os princípios do projeto

| Princípio | Evidência e estado |
| --- | --- |
| Acesso mínimo e segregado | Layouts tratam sessões separadas. `current_professional`, `technologist`, `current_operator`, `action_scope` e `person_scope` protegem as APIs. A validação local usa os cinco perfis e chamadas diretas. |
| Ações, metadados e três marcas | Os cadastros e o histórico institucional atendem o fluxo administrativo, com metadados da ação exibidos à recepção e marcas opcionais. A propagação para os documentos clínicos finais depende da emissão clínica. [Implementação administrativa](IMPLEMENTACAO_ADMINISTRATIVA_2026-11-11.md). |
| Ficha, etiqueta e entrega | Há registro clínico em preenchimento e segunda via do comprovante geral. Conclusão clínica, ficha final do laboratório, etiqueta, impressão física, rastreio de entrega e reimpressões específicas seguem pendentes. O inventário anterior registra o XLSX original em `docs/references/FICHA MELHOR VISÃO PARA ANALISTA.xlsx`. Esta entrega verificou a presença do arquivo e se limitou à autenticação. [Inventário e matriz de campos](FASE_0_DESCOBERTA_2026-10-30.md). |
| Indicadores internos | A API de indicadores exige identidade institucional. O painel cobre ações, participações e cadastros distintos com filtros. Reconciliação de pessoas entre ações e métricas de ficha, etiqueta e entrega continuam pendentes. [Conferência do planejamento](ACESSO_OPERACIONAL_2026-11-13.md#conferência-de-todo-o-planejamento-vinculante). |
| Pipeline e minimização | O código do Map emite agregados 1.1 para a Agenda, com outbox, ACK e contratos versionados. A expansão aprovada dos metadados, o consumo na Plataforma, o mapa e ranking no Portal e a homologação de ponta a ponta das quatro aplicações continuam pendentes. [Contratos e dependências](INTEGRACAO_NOVOS_METADADOS_E_CONSUMIDORES.md). |
| LGPD e liberação | Os testes usam identidades, bancos e dados sintéticos. A homologação clínica, as aprovações de privacidade e a verificação da infraestrutura produtiva são próprias das respectivas fases. [Conformidade geral](CONFORMIDADE_E_PENDENCIAS.md). |

## Verificação local

| Verificação | Resultado |
| --- | --- |
| `npm.cmd run lint`, `npm.cmd run typecheck` e `npm.cmd run build` | Aprovados. O build gerou as duas páginas de login e a raiz com leitura dinâmica de sessão. |
| `npm.cmd run test:e2e` | 38 cenários aprovados em desktop e celular. Cobertura inclui Administração e Tecnologia, acesso direto, links, teclado, foco, ampliação a 200% em 320 px e Axe nas duas telas. |
| `npm.cmd run test:demo` | 12 cenários aprovados em desktop e celular. Cobertura inclui os três perfis operacionais, cookies inválidos, credenciais do fluxo incorreto, prioridade com duas sessões e logout independente. |
| `pytest backend/tests -q` | 215 testes aprovados. A execução final usou diretório temporário próprio e deixou um aviso de depreciação do Starlette sobre `httpx`. |
| Inspeção visual | As duas telas foram conferidas nas capturas de desktop e celular. |
| Ruff em `scripts/demo.py`, `git diff --cached --check` e gate de privacidade | Aprovados. |

## Reversão

Reverta este commit para restaurar o formulário institucional em `/login` e o
operacional em `/acesso`. A reversão é de código. As sessões existentes, o banco
e o contrato de integração 1.1 usam as mesmas estruturas nesta versão. Esta
entrega local antecede a homologação no ambiente de destino e a autorização de
publicação.
