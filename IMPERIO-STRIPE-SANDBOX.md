# Stripe — ambiente temporário e testes reais da API

Atualização de 12/12/2026. Esta entrega trata de desenvolvimento em sandbox. **Não representa vendas, faturamento, lançamento comercial ou entrega paga de Tarot.**

## Bloqueio de desenvolvimento resolvido

Foi criado um sandbox temporário pela ferramenta oficial Stripe CLI **1.56.3**, sem autenticar no painel da conta real, remover MFA, movimentar dinheiro, criar assinatura ou contratar serviço pago. O e-mail público de contato do projeto foi usado como indicação para o vínculo futuro; não foi criada conta comercial de produção.

- Conta de testes: `acct_1UlscYPxkupolTGY`.
- Tipo: temporário, ainda não vinculado à conta comercial existente Divina Bruxa.
- Expiração informada pela Stripe: **19/12/2026**, caso não seja assumido/vinculado pelo fluxo oficial.
- A conexão Stripe MCP da conta real não foi usada depois da criação desse ambiente. Ela só deverá ser retomada para os testes após vinculação/autorização apropriada; a API foi acessada pela CLI isolada.
- As credenciais e respostas brutas permanecem fora do repositório, em diretório privado. Nenhuma chave, `client_secret`, arquivo de configuração ou URL de vínculo consta desta entrega pública.

A criação deste sandbox não comprova que a conta real esteja apta a receber Pix, cartão ou repasses. Também não altera os produtos antigos ou compradores da conta real.

## Cinco verificações concluídas na API da Stripe

| Caso | Resultado observado | Limite da verificação |
|---|---|---|
| PaymentIntent com método fictício Visa | `succeeded`, 290 centavos BRL, `livemode:false` | É uma transação simulada pela Stripe, sem cobrança real |
| Repetição da mesma requisição com chave de idempotência | Mesmo ID de PaymentIntent | Verifica a idempotência do provedor; não certifica a transação do banco do portal |
| Reembolso de teste | `succeeded`, 290 centavos BRL | Modo de teste conferido pelo Charge associado; o objeto Refund não contém campo `livemode` |
| Cartão fictício de recusa | `card_declined` | Não deve conceder acesso; nenhuma permissão foi concedida neste teste |
| Checkout hospedado | Sessão criada e consultada, 290 centavos BRL, `livemode:false`, `payment_status:unpaid` | A compra no formulário não foi concluída |

As evidências sanitizadas, incluindo IDs dos objetos de teste, estão em `IMPERIO-STRIPE-API-TESTES.json`. Não há registro de faturamento real ou receita simulada nos dados do Supabase. Não foram concedidos créditos ou leituras.

## Teste visual inconclusivo

O Checkout abriu com o aviso explícito de sandbox não vinculado e de que pagamentos reais não são processados. A página exibiu R$ 2,90 e opções Pix e cartão selecionadas dinamicamente pelo provedor; isso não certifica a elegibilidade do Pix na conta comercial real.

A ferramenta do navegador falhou ao preencher o e-mail fictício por perda de foco do documento. A tentativa foi interrompida e registrada. Nenhum formulário foi submetido, nenhum cartão real foi usado e o teste do PaymentIntent acima é **separado** dessa sessão de Checkout. Não foi afirmado que a jornada de compra inteira passou.

## Arquivos entregues

- `imperio-stripe-api-v1.mjs`: execução explícita dos testes pela CLI, usando credencial de teste em arquivo externo ao repositório. Recusa chave real, execução sem opção de teste, credencial dentro do projeto e sandbox expirado. Logs brutos ficam em diretório privado externo; relatório público inclui somente campos permitidos.
- `comercio-stripe-sandbox-guardas.test.mjs`: quatro testes locais que comprovam as recusas antes de chamar a CLI ou a API.
- `IMPERIO-STRIPE-API-TESTES.json`: resultado das cinco verificações externas.
- Logs de `npm test` e `npm run test:comercio` atualizados. Os testes externos não são executados automaticamente pela suíte comum.

## Reproduzir em ambiente de desenvolvimento

Não é necessário que a responsável instale ou execute estes comandos; o procedimento já foi realizado nesta etapa. As instruções abaixo destinam-se à manutenção técnica.

Instale a CLI oficial com versão fixada `@stripe/cli@1.56.3`. O arquivo privado deve ser a resposta do provisionamento oficial, contendo a chave de teste, ID da conta temporária e expiração; não incluir esse arquivo em Git ou no frontend.

```bash
IMPERIO_STRIPE_TEST_ONLY=true \
IMPERIO_SANDBOX_CREDENTIALS=/caminho/privado/sandbox-credentials.json \
STRIPE_CLI_BINARY=/caminho/stripe \
node imperio-stripe-api-v1.mjs
```

O script usa idempotência para evitar recriar o pagamento de teste em repetições dentro da janela de retenção da Stripe. Não é um comando de produção. Não usar chave de conta real, dados reais de cartão ou receitas simuladas em indicadores comerciais.

## Pendências para o produto comercial

1. Vínculo/autorização durável do ambiente de testes; preservar propriedade e acesso antes da expiração. A verificação pessoal da conta real continua pertencendo à responsável.
2. Cofre de segredos/configuração de servidor, webhook autenticado e pedidos/entitlements transacionais no Supabase. Os endpoints legados de skins ainda não são o checkout de Tarot.
3. Implementar e validar o fluxo completo conta → pedido → Checkout → confirmação assíncrona → leitura privada, recuperação e reembolso. Não conceder acesso pela página de retorno.
4. Validar separação de dados de teste/produção, clientes anteriores, dois usuários distintos, eventos fora de ordem, Pix, permissões e iPhone/Safari.
5. Aprovação comercial e de ativação, conta verificada e produtos entregáveis antes de aceitar pagamentos reais.

A primeira versão comercial do portal continua em construção. A infraestrutura temporária agora permite desenvolver e testar a API sem depender da janela de login que não abriu no iPhone.

## Fontes oficiais consultadas

- https://docs.stripe.com/cli/sandbox
- https://docs.stripe.com/sandboxes
- https://docs.stripe.com/sandboxes/dashboard/manage
- https://docs.stripe.com/testing
- https://github.com/stripe/stripe-cli#installation
