# Continuidade executada sem instalação manual

Data: 12/12/2026. Escopo: reativação no plano atual, auditoria de permissões e implantação das correções dos endpoints de testes existentes.

**Atualização posterior dos testes Stripe:** o desenvolvimento ganhou um sandbox temporário sem login no painel, com cinco verificações externas concluídas. Veja `IMPERIO-STRIPE-SANDBOX.md`; as observações deste relatório preservam a verificação anterior do backend.

## Entregue e verificado

1. Reativação do projeto `divina-bruxa-staging` solicitada pela API e confirmada com estado `ACTIVE_HEALTHY`. Organização no plano **free**, sem upgrade ou contratação.
2. Inspeção real de esquema, políticas, privilégios, constraints e funções relacionadas a billing e Carta do Dia, sem ler conteúdo pessoal de clientes.
3. **56 tabelas públicas com RLS habilitado; zero tabelas públicas sem RLS.** Compras, permissões, carteiras, ledger, recibos e assinaturas não concedem INSERT/UPDATE/DELETE/TRUNCATE diretamente a `anon` ou `authenticated`.
4. Carta do Dia tem chave primária `(user_id, local_date)` e limite de cartas 0–77. O gerador existente usa rejeição de amostras para distribuição uniforme e resolução de concorrência por unicidade. Isso confirma parte da fundação existente; não comprova a venda da interpretação ou sua recuperação paga.
5. RPC de simulação de compras não pode ser executado diretamente por `anon` ou `authenticated`. O backend autenticado ainda oferece comandos de laboratório; o catálogo e entitlements de staging continuam separados conceitualmente de vendas reais. Não promover permissões simuladas a clientes pagantes.
6. Backup original das duas funções conferido por hash imediatamente antes da implantação; fonte publicada não havia mudado desde o backup. A reativação havia incrementado versões, mantendo o conteúdo original.
7. `orb-skins-purchase-start` implantada como **versão 4**, exigindo JWT. `orb-skins-stripe-webhook` implantada como **versão 3**, mantendo a autenticação por assinatura do provedor em seu corpo.
8. As correções aceitam `sk_test_` e chaves restritas `rk_test_`; recusam chaves reais, eventos reais, moeda diferente de BRL e valores inválidos. Checkout continua fechado por padrão. Nenhum segredo foi lido, publicado ou solicitado no chat.
9. **326 testes aprovados**, incluindo 24 testes comerciais/de handlers com dublês. A compilação das duas funções pelo serviço Supabase e respostas HTTP reais também foram observadas. Não representam pagamento real ou aprovação de todo o backend.

## Verificações diretas após implantação

| Requisição | Resultado observado | Significado |
|---|---|---|
| GET no webhook | 405 `METHOD_NOT_ALLOWED` | Handler publicado e método indevido recusado |
| POST sem assinatura no webhook | 503 `STRIPE_TEST_NOT_CONFIGURED` | Credenciais do ambiente de teste ainda incompletas; não é prova de assinatura validada em produção |
| POST sem login no checkout de skins | 401 `UNAUTHORIZED_NO_AUTH_HEADER` | Gateway exige autenticação antes do handler |

Não foram criadas sessões de cobrança, pedidos pagos, pagamentos, créditos ou direitos de acesso nessa verificação.

## Pontos de segurança que permanecem abertos

Os advisors concluíram checagens de segurança, desempenho e saúde, com dois tipos de aviso: proteção contra senhas vazadas desativada e duas funções SECURITY DEFINER chamáveis por usuários autenticados. As funções são helpers de controle da própria conta/sessão, usados pela RLS; não revogar indiscriminadamente, pois isso pode interromper o acesso legítimo. A disponibilidade da proteção contra senhas vazadas no plano atual precisa ser confirmada; nenhum serviço pago foi habilitado.

A leitura do RPC de skins identificou que um evento de sucesso posterior pode sobrescrever um estado revogado/reembolsado. A correção transacional e os testes de eventos fora de ordem precisam ocorrer antes da liberação comercial. Os testes novos de regras puras já especificam a preservação da revogação, mas o RPC legado ainda não foi alterado. Não confundir o contrato novo com uma correção já aplicada ao SQL.

Não há backup completo/restauração testada do banco, teste com dois usuários reais, compra completa em sandbox ou aprovação de produção. Nesta continuidade não houve mudança de esquema, migração, edição de dados financeiros ou alteração do baralho/narrativa/interface.

## Bloqueio da Stripe

A conexão MCP disponível continua em modo real. O painel web exige uma chave de acesso/biometria já cadastrada. A tentativa anterior expirou; na nova inspeção o site voltou a oferecer a mesma etapa de duas verificações. Não foi removida, contornada ou substituída a proteção da conta.

O sandbox separado e seus segredos de servidor/webhook ainda precisam de configuração. A chave Pix pessoal não resolve esse bloqueio. A criação do checkout de tarot e a ativação de vendas continuam pendentes; não existem pagamentos reais neste trabalho.

## Evidências

- `IMPERIO-BANCO-AUDITORIA-ATIVA.json`: metadados reais de políticas/privilégios, constraints e avisos.
- `IMPERIO-BACKEND-IMPLANTACAO.json`: versões implantadas, hashes e resultados HTTP.
- `IMPERIO-TESTES.txt`: execução completa, 326 aprovados.
- `IMPERIO-TESTES-COMERCIAIS.txt`: 24 testes comerciais/de handlers.

Os relatórios anteriores preservam o estado observado na auditoria inicial, quando o banco estava inativo. Este documento registra a atualização posterior. O plano de 15 macroetapas permanece em execução; não é um anúncio de lançamento comercial.
