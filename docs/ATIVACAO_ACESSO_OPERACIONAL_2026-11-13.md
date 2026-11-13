# Ativação produtiva dos acessos profissionais — 13/11/2026

O responsável solicitou expressamente **“aplique as migrações e faça tudo”** após
ser informado de que o recurso estava implementado, mas ainda dependia da migração,
flag, contas e atribuições no ambiente real. A autorização abrange a ativação do
código operacional entregue; não presume competências clínicas, credenciais
compartilhadas, criação de pessoas fictícias em produção ou homologação do MVP.

## Ambiente e mudança

| Item | Resultado |
| --- | --- |
| Projeto | `actionsmapacsocial`, vínculo local e API da Vercel conferidos |
| Domínio | <https://actionsmapacsocial.vercel.app> |
| Código operacional | `3d2f100643fadeb0a897274757096b29033fd593`, já no `main` remoto e no deployment antes da ativação |
| API interna | 0.4.0; contrato agregado 1.1 preservado |
| Banco | PostgreSQL/TLS existente, somente schema operacional `actions_map` |
| Revisões | `0009_clinical_fields` → `0010_institutions_and_cases` → `0011_operational_accounts` |
| Configuração | `OPERATIONAL_ACCESS_ENABLED=true`, somente em `production` |
| Configurações preservadas | Identidade AC, credenciais runtime/institucionais, chaves geral/clínica, integração e `CLINICAL_FIELDS_ENABLED=true` |
| Deployment anterior | `dpl_EZUzeL8KgeCTSWXNXBe4nonBqamW` |
| Republicação | `dpl_FzhjZSjUhLnZsVKxKrC4L6BS5XqA`, `READY`, domínio oficial associado, mesmo código e nova configuração |

A migração acrescenta instituições/papéis e designações individuais, contas e
sessões exclusivas do Actions Map. Não migra a identidade AC nem transporta dados
clínicos/pessoais para outra aplicação. Não foram geradas novas chaves, importadas
fichas, criados pacientes ou publicados novos dados agregados nesta operação.

## Backup, ensaio e preservação

Foi criado um dump consistente somente do schema `actions_map`, usando snapshot
exportado e transação de leitura repetível. O dump foi cifrado em memória com a
chave geral existente antes da gravação, com comparação após descriptografia e
validação do arquivo pelo `pg_restore`.

O backup foi restaurado em PostgreSQL 18 descartável, restrito a loopback, com
senha aleatória. Todas as linhas anteriores foram comparadas por contagens e hashes
locais, sem imprimir dados de pacientes. Como o arquivo omite proprietários e ACLs,
o ensaio reproduziu os grants de referência das revisões anteriores somente no
ambiente isolado. As migrações até 0011 foram executadas e repetidas; a restauração,
preservação das linhas e validação de privilégios passaram. A primeira tentativa
identificou a ausência esperada de ACLs no dump sem privilégios; o ensaio foi
corrigido e aprovado antes de qualquer alteração produtiva. A instância temporária
foi encerrada e seu diretório descartável removido.

A aplicação produtiva ocorreu em uma transação, com trava administrativa de
migração, timeouts e bloqueio temporário de escrita nas tabelas existentes do módulo.
Todas as linhas anteriores foram comparadas antes/depois, dentro da transação;
metadados e flags de RLS dos schemas compartilhados `public`/`portal` permaneceram
iguais. A revisão final e o acesso pelo papel runtime foram conferidos por conexão
própria. O runtime permanece sem superuser, bypass de RLS ou associação a outros
papéis.

Nas contas, o runtime pode ler/inserir e atualizar somente usuário, hash de senha,
estado, versão e dados de atualização; não pode trocar ID/profissional ou excluir
a conta. Nas sessões operacionais, pode ler/inserir/excluir, sem UPDATE. Os grants
das instituições/designações e dos registros clínicos/históricos também foram
conferidos. Nenhum privilégio de administração foi concedido à equipe operacional.

Evidências privadas, ignoradas pelo Git:

- `artifacts/migrations/production-operational-preflight.json`: identificação do
  ambiente, revisão inicial, contagens e metadados de configuração.
- `artifacts/migrations/production-operational-activation.json`: etapas, hashes,
  backup, migração, grants, deployment e verificações, sem linhas de pacientes.
- `artifacts/migrations/production-operational-browser.json`: verificações de
  navegador em desktop/celular; capturas públicas sem sessão em `artifacts/`.
- `artifacts/private-import/backups/production-before-0011-*.dump.fernet`: backup
  cifrado anterior à migração; caminho exato no relatório privado.
- Configuração/chaves de recuperação existentes preservadas separadamente;
  nenhum segredo é incluído neste documento ou no commit.

## Contas reais e operação

Equipe: <https://actionsmapacsocial.vercel.app/acesso>.
Gestão institucional: <https://actionsmapacsocial.vercel.app/login>.

Administração/Tecnologia gerenciam o cadastro em **Profissionais → Acesso**,
definindo usuário e senha inicial individual de pelo menos 12 caracteres e
confirmando a própria senha institucional. Em seguida, atribuem ação/locais;
recepção encaminha os casos individuais aos clínicos habilitados/autorizados.
Contas operacionais não concedem acesso a outras aplicações AC.

O inventário produtivo encontrou **um cadastro de recepção ativo**, sem conta
operacional ou atribuição. Não havia cadastro médico/optometrista, atribuições ou
fichas clínicas. Esses registros e condições foram preservados, sem criar equipes
fictícias ou marcar uma habilitação como aprovada por inferência.

Após o inventário, o responsável determinou expressamente **“na produção por
enquanto n crie os perfiis pois n precisa”**. Portanto, esta ativação foi concluída
**sem criar novos perfis, contas ou atribuições**. O cadastro de recepção existente
foi preservado, e o banco continua com zero contas operacionais. O provisionamento
da equipe será uma operação posterior, quando solicitado; não é pendência desta
ativação. Não há senha padrão produtiva; os usuários e senhas do demo não são
provisionados neste banco. As senhas futuras devem ser definidas na gestão e
entregues por canal privado, sem publicação no repositório/chat/logs.

## Verificação após a publicação

Foi conferido pela API da Vercel que o deployment está `READY`, tem o SHA esperado
e atende o domínio oficial. A flag foi conferida como `true` e restrita a produção;
o endpoint de contexto confirmou `demonstracao=false` e `acesso_operacional=true`.
Variáveis sensíveis preexistentes não foram expostas, substituídas ou rotacionadas.

| Verificação externa | Resultado |
| --- | --- |
| Health | HTTP 200, `API_OK`, versão 0.4.0 |
| `/login` e `/acesso` | HTTP 200 |
| Contexto da interface | HTTP 200; recurso ligado, demo desligado |
| Sessões institucional/operacional, ações operacionais, clínica, profissionais e analytics sem autenticação | HTTP 401 |
| Login operacional com origem externa | HTTP 403 |
| Credencial fictícia de recepção do demo no domínio real | HTTP 401 |
| Cache das respostas privadas acima | `Cache-Control: no-store` |
| Navegador desktop/celular | Link institucional abre `/acesso`; formulário ativo, sem botões de acesso demo |
| Área `/operacao` sem sessão, nos dois viewports | Redireciona para `/acesso` |
| Axe e largura da página de acesso | Zero violações, sem rolagem horizontal, desktop/celular |

Os **12 checks HTTP e dois cenários de navegador passaram**. A captura pública do
login no celular foi revisada visualmente. Ao final, revisão 0011, grants, RLS e
hashes dos registros de negócio foram conferidos novamente: **1 ação, 50 cadastros,
50 participações e 1 cadastro de recepção**, sem novas contas/atribuições/fichas.
Sessões, auditoria e contadores de rate limit podem variar pelo uso e verificações;
não são confundidos com alteração de pacientes ou dados de negócio.

Não foi criada conta para exercer login clínico autenticado em produção, conforme
decisão expressa do responsável. Os testes positivos/negativos autenticados são os
da entrega: 215 testes backend, 40 cenários de navegador, migrações e grants no
PostgreSQL descartável. Nesta operação foram adicionados restore/ensaio e checks
do deployment real; não foi repetida a suíte inteira por uma alteração documental.

## Reversão e limites

Para suspender novas entradas, definir somente a variável produtiva
`OPERATIONAL_ACCESS_ENABLED=false` e republicar uma versão compatível. Preservar
contas, sessões, autoria, atribuições, chaves, históricos e backup. Não executar
downgrade destrutivo ou remover tabelas. Reset/inativação e revogação devem usar
o fluxo administrativo, que invalida os acessos correspondentes.

O deployment anterior serve como referência operacional; reverter apenas o domínio
não altera a configuração dos próximos builds. Depois que existirem atendimentos
com autoria LOCAL, qualquer versão de rollback precisa preservar sua leitura e
identidade. Restauração do dump sobre produção exige autorização e reconciliação
próprias; não foi executada.

Esta ativação não conclui ficha clínica final/etiqueta, entregas, analytics completos,
novo contrato público, consumidoras ou homologação física/clínica. A
[matriz do planejamento e lacunas](ACESSO_OPERACIONAL_2026-11-13.md#conferência-de-todo-o-planejamento-vinculante)
permanece vigente. Assinatura digital/gov.br continuam em standby.
