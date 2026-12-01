# AC Actions Map — Reestruturação da página de login

## 1. Objetivo

Reestruturar a página inicial de autenticação do AC Actions Map, priorizando o acesso dos profissionais responsáveis pela execução das ações e separando o fluxo de autenticação operacional do fluxo administrativo.

A implementação deverá preparar a aplicação para a futura centralização da autenticação administrativa através do AC Core, sem comprometer os mecanismos de autenticação existentes.

## 2. Nova estrutura de autenticação

### 2.1. Login principal — Profissionais das ações

Ao acessar o AC Actions Map sem uma sessão autenticada, o primeiro formulário apresentado deverá ser o login dos profissionais das ações.

Perfis contemplados:

- Oftalmologista;
- Optometrista;
- Recepcionista da ação.

O formulário deverá utilizar o mecanismo de autenticação operacional já existente, preservando as credenciais, permissões e regras de negócio atuais.

Não deverá ser necessário selecionar manualmente o perfil profissional antes de realizar o login. A identificação deverá ocorrer através dos dados vinculados à conta autenticada.

### 2.2. Acesso restrito — Administração e Tecnologia

Abaixo do formulário principal, deverá ser disponibilizado um link discreto com o texto **Acesso restrito**.

Ao clicar, o usuário deverá ser redirecionado para uma página específica de autenticação administrativa.

Perfis contemplados:

- Administração;
- Tecnologia.

Inicialmente, essa página deverá utilizar o mecanismo de autenticação administrativa existente no Actions Map.

Posteriormente, esse fluxo será integrado ao AC Core, que assumirá a responsabilidade pela autenticação, gerenciamento de sessões e identificação dos profissionais administrativos.

A página também deverá disponibilizar uma opção para retornar ao login das ações.

## 3. Organização das rotas

Estrutura sugerida:

| Rota | Responsabilidade |
|---|---|
| `/login` | Login principal dos profissionais das ações |
| `/login/restricted` | Login da Administração e Tecnologia |

Os caminhos deverão ser adaptados à arquitetura atual do projeto, evitando alterações desnecessárias nas rotas existentes.

A rota inicial da aplicação deverá identificar a existência de uma sessão válida e redirecionar o usuário para o ambiente correspondente às suas permissões.

## 4. Interface e experiência do usuário

- Preservar a identidade visual atual do AC Actions Map.
- Manter uma interface minimalista, responsiva e intuitiva.
- Priorizar visualmente o formulário de login das ações.
- Posicionar o link de acesso restrito abaixo do botão de autenticação.
- Evitar a apresentação simultânea dos dois formulários.
- Manter os estados de carregamento e feedback de autenticação.
- Garantir acessibilidade por teclado, leitores de tela e dispositivos móveis.
- Manter contraste adequado e identificação visual de foco.

## 5. Regras de autenticação e autorização

### Profissionais das ações

- Recepcionistas deverão visualizar somente os atendimentos das ações às quais possuem acesso.
- Oftalmologistas e optometristas deverão visualizar e laudar somente os atendimentos aos quais foram designados.
- Não deverão possuir acesso ao ambiente administrativo ou aos dados analíticos restritos.

### Administração e Tecnologia

- Preservar as permissões administrativas existentes.
- Validar as permissões tanto no frontend quanto no backend.
- Impedir que credenciais operacionais sejam utilizadas para acessar ambientes administrativos.
- Garantir que o acesso direto às rotas protegidas não permita contornar a autenticação.

O link de acesso restrito representa apenas uma separação de interface, não um mecanismo de segurança.

## 6. Preparação para integração com o AC Core

A autenticação administrativa deverá ser organizada de maneira desacoplada, facilitando sua substituição futura pelo mecanismo centralizado do AC Core.

A integração futura deverá contemplar:

- Autenticação centralizada com Better Auth;
- Single Sign-On (SSO);
- MFA por aplicativo autenticador (TOTP);
- Gerenciamento centralizado de sessões;
- Validação de perfis e permissões;
- Redirecionamento seguro após autenticação;
- Encerramento e invalidação de sessões.

A proposta para o AC Core prevê SSO e MFA via TOTP. Passkeys ficam fora do escopo dessa integração futura.

O AC Actions Map deverá continuar responsável pela autenticação dos profissionais operacionais das ações.

Não implementar a integração definitiva com o AC Core nesta etapa.

## 7. Etapas de implementação

### Etapa 1 — Análise da estrutura atual

- Mapear as rotas de autenticação existentes.
- Identificar os componentes dos formulários.
- Revisar os mecanismos de autenticação e sessão.
- Identificar dependências e redirecionamentos.
- Verificar middlewares e proteções de rotas.

### Etapa 2 — Reestruturação da interface

- Tornar o formulário operacional o login principal.
- Adicionar o link de acesso restrito.
- Disponibilizar uma página exclusiva para autenticação administrativa.
- Adicionar navegação de retorno ao login principal.

### Etapa 3 — Revisão da autenticação

- Validar a separação entre os dois fluxos.
- Revisar redirecionamentos após login e logout.
- Garantir o isolamento das permissões.
- Preservar a compatibilidade com as sessões existentes, quando aplicável.

### Etapa 4 — Preparação arquitetural

- Separar as responsabilidades dos mecanismos de autenticação.
- Evitar dependências desnecessárias entre os fluxos.
- Preparar um ponto de integração futura com o AC Core.
- Preservar a estrutura atual do banco de dados.

### Etapa 5 — Validação e documentação

- Executar testes de autenticação por perfil.
- Validar tentativas de acessos não autorizados.
- Testar responsividade e acessibilidade.
- Executar lint, verificação de tipos e build.
- Atualizar README.md e AGENTS.md, quando existentes.
- Documentar as rotas e os fluxos de autenticação.

## 8. Critérios de aceite

- [ ] O login das ações é apresentado como formulário principal.
- [ ] Oftalmologistas, optometristas e recepcionistas conseguem realizar login normalmente.
- [ ] O link de acesso restrito está disponível abaixo do formulário principal.
- [ ] O link redireciona para o login administrativo.
- [ ] Administração e Tecnologia conseguem acessar seus respectivos ambientes.
- [ ] Existe uma opção de retorno ao login das ações.
- [ ] As permissões existentes são preservadas.
- [ ] As rotas e APIs protegidas impedem acessos indevidos.
- [ ] Nenhum cadastro ou dado existente é comprometido.
- [ ] A autenticação administrativa está preparada para futura integração com o AC Core.
- [ ] A interface está responsiva e acessível.
- [ ] O lint e o build são executados sem erros.

## 9. Restrições de implementação

- Não alterar desnecessariamente a estrutura do banco de dados.
- Não recriar tabelas de usuários ou autenticação.
- Não migrar credenciais nesta etapa.
- Não implementar um novo provedor de autenticação operacional.
- Não comprometer as integrações com a Agenda Digital, Plataforma Consolidada de Análise de Dados e Portal Institucional.
- Não realizar a integração definitiva com o AC Core neste momento.
- Não realizar push ou deploy automático sem autorização.

## 10. Resultado esperado

Uma experiência de autenticação mais intuitiva, com clara separação entre os acessos operacionais e administrativos, preservando a segurança, as funcionalidades existentes e a evolução arquitetural do ecossistema AC Social.

## Anexo A — Prévia conceitual da tela inicial

```text
AC Actions Map
Gestão e acompanhamento de ações

Acesse sua conta
Área dos profissionais das ações

Usuário
Informe seu usuário

Senha
Informe sua senha

[Entrar]

Acesso restrito
Administração e Tecnologia
```

## Anexo B — Fluxo de autenticação

```text
AC Actions Map
├─ Sessão válida → ambiente correspondente às permissões
└─ Sem sessão → login das ações
   ├─ Entrar → autenticação operacional do AC Actions Map
   │  └─ Oftalmologia, Optometria e Recepção
   └─ Acesso restrito → login de Administração e Tecnologia
      ├─ Entrar → autenticação administrativa atual
      │  └─ AC Core em etapa futura
      └─ Voltar → login das ações
```
