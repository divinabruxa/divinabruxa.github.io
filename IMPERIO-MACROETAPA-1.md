# Divina Bruxa — Império das Realidades · Macroetapa 1

Data: 12 de dezembro de 2026. Plano atual: **15 macroetapas**.

**Atualização posterior:** banco reativado no plano gratuito, permissões inspecionadas e dois endpoints de testes corrigidos/implantados. Veja `IMPERIO-CONTINUACAO-20261212.md`; as observações abaixo preservam o retrato da auditoria inicial.

**Situação: auditoria estática e inventário dos serviços concluídos; auditoria operacional ainda bloqueada. Esta entrega não é um lançamento comercial nem uma certificação de produção.**

Base examinada: `divinabruxa/divinabruxa.github.io`, commit `135570fcc190d9da47aad4b4555753abb84a8867`. Trabalho isolado na branch `work/imperio-realidades-20261212`. Nenhuma cobrança, mudança de plano ou implantação em produção foi realizada.

## O que foi preservado e comprovado

- Backup ZIP do commit original, anterior a alterações: `IMPERIO-BACKUP-20261212-135570f.zip`. Não inclui banco de dados, usuários ou configuração secreta.
- Backup separado das fontes das **19 funções implantadas** no Supabase: `IMPERIO-BACKEND-BACKUP-20261212.zip`. Inclui manifesto com hashes; não é backup do banco.
- Inventário de **776 arquivos rastreados**, total de **32.494.111 bytes**, com SHA-256 por arquivo. As 322 páginas HTML foram verificadas automaticamente quanto a títulos, descrição, viewport, canônicas e IDs duplicados. Isso não equivale à revisão editorial manual de todas as páginas.
- Verificação de sintaxe dos 154 arquivos JS/MJS/TS rastreados no commit base sem erro no verificador Node; JSONs também passaram. Não substitui compilação Deno, auditoria de dependências ou execução do backend.
- **302 testes existentes passaram antes das alterações**. Suíte ampliada: **325 testes aprovados**, incluindo 23 novos testes comerciais e de segurança de handlers. Nenhum teste antigo foi removido.
- Validador público: **322 páginas**, **59 recursos offline**, **1.346.689 bytes** do núcleo em cache; verificações estáticas aprovadas.
- `index.html`, `app.js`, `sw.js`, estilos, baralho, narrativa Whit, menu, Escola, Biblioteca, Diário e páginas musicais permanecem sem alteração nesta entrega.
- Busca inicial por padrões comuns de credenciais nos arquivos rastreados não encontrou candidatos. Não é prova da ausência de segredos em todo o histórico Git ou em serviços externos. Chave publicável Supabase é configuração pública, não chave administrativa.

## Evidência do site publicado

O navegador abriu a Home em `https://divinabruxa.com.br/`, mostrou uma Orbe e abriu o pentagrama com Tarot, Aprender, Interior, Universos e Encontro. No caminho Tarot, exibiu Tarot Livre, Carta do Dia, Tiragens e Biblioteca. A Carta do Dia abriu com a data de Brasília.

Ao tentar revelar a carta, a ferramenta do navegador apresentou timeout. A leitura posterior da página também falhou; não foi possível determinar a causa. A revelação, a leitura completa e seu desempenho ficam **inconclusivos**, sem atribuir a falha ao site. Não houve teste em iPhone físico/Safari, compra autenticada ou modo avião nesta etapa.

## Achados que impedem abrir o caixa

| Prioridade | Evidência | Consequência e ação necessária |
|---|---|---|
| P0 | `data/config.js` aponta para staging, `realBilling:false`; o projeto Supabase retorna `INACTIVE` | Cadastro, banco, permissões e restauração não podem ser certificados. Reativar no plano atual e auditar esquema/RLS antes de qualquer migração. A responsável informou que fará a reativação. |
| P0 | A conexão Stripe disponível é da conta Divina Bruxa em **modo real** | Não usar essa conexão para testes. Sandbox separado solicitado; conexão ainda pendente no fechamento desta evidência. |
| P0 | Catálogo consultado diretamente na Stripe: 11 produtos; 9 inativos, **Orbe Premium** e **Orbe Suprema** ativos | Não desativar produtos antigos sem mapear preços, assinaturas, links e compradores. Produto ativo não comprova que o checkout atual funciona nem que houve receita. Nenhuma compra foi inferida. |
| P0 | `billing-account-v191` declara sandbox e contém `simulate_purchase`, `refund`, `revoke` e `cancel_subscription` via RPC | Separar laboratório de direitos pagos. A função autentica usuários, mas o alcance da autorização SQL e o isolamento dos entitlements dependem do banco ainda inativo. Não afirmar exploração confirmada. |
| P0 | Gerador narrativo e conteúdos atuais são módulos públicos; várias leituras continuam gratuitas e o bloqueio Premium usa a interface/entitlement | Um bloqueio de tela não protege interpretações comercializadas. Novo fluxo exige pedido e leitura privada no servidor, com autorização a cada consulta. O acesso atual permanece preservado enquanto o novo fluxo não passa nos testes. |
| P0 | Checkout/webhook de skins implantados não estavam em suas pastas do repositório; fonte recuperada não verificava explicitamente prefixo de chave de teste e `livemode` | Correções candidatas recuperam as fontes e recusam chave/eventos reais. O checkout legado também não envia chave de idempotência ao criar a sessão Stripe; sua correção requer contrato de pedido persistido. Não foram implantadas. Não estender esse fluxo a leituras antes de auditar o RPC e a idempotência. |
| P0 | Webhook de skins encaminha valor a RPC, sem checagem explícita de BRL no handler; integridade final depende do SQL | Candidato adiciona validação BRL e valor inteiro. Comparação com preço persistido, processamento atômico, concorrência, reembolso parcial e repetição precisam ser comprovados no banco. |
| P1 | Premium afirma benefícios de 11 tiragens; existem 15 modalidades, sendo quatro atualmente gratuitas | Aprovar migração comercial das 15 sem retirar direitos anteriores. Catálogo novo é proposta, não mudança automática das permissões existentes. |
| P1 | UI e Stripe antiga usam “Leitura de Mente”/“Leitura de Pensamentos” | Nova proposta utiliza “Leitura simbólica de relacionamentos”, preservando identificador histórico. Revisar seis páginas HTML localizadas e demais canais na etapa comercial; evitar promessa de acesso a terceiros. |
| P1 | Consulta de R$ 5.000 sem escopo/duração/disponibilidade definidos | Produto permanece não vendável. Definir entrega verificável antes de oferta. Os quatro serviços atuais também precisam de duração e condições claras. |
| P1 | `orbe-ai-chat` tem taxas locais de estimativa e modelos/configuração dependentes de flags | Não são custos auditados. Medir tokens reais, custo por modo, reprocessamentos e margem antes de ativar Orbe IA e créditos. Sol permanece desligada. |
| P1 | Apenas quatro funções estavam organizadas em `supabase/functions/`; 19 implantadas na conta | Backup recuperado antes de alterar o backend; esta entrega inclui candidatos para duas fontes adicionais. Reconciliar as demais, respectivas migrações e configuração de implantação. |
| P1 | Memória privada usa separação local por conta/aparelho | Separação local não é criptografia nem prova de sincronização segura. Testar sessões, perda de aparelho, exportação/exclusão, RLS e consentimento com o backend ativo. |
| P1 | Termos existentes dizem cobrança desativada e descrevem staging | São coerentes com a fase atual, mas não bastam para vender novos produtos. Condições de assinatura, cancelamento, reembolso, entrega e responsável comercial devem acompanhar a implantação. Conformidade jurídica não foi certificada. |
| P2 | Uma duplicidade de título indexável: `index.html` e `convite.html` | Dar metadados distintos na etapa SEO. As demais verificações básicas do inventário não mostraram ausência de canônica, descrição ou viewport nas páginas indexáveis. |
| P2 | Sitemap/robots existem; consulta ao conector Google recusada com `subscription_required` | Indexação, cobertura, cliques e Core Web Vitals de campo **não verificados**. Não contratar conector; poderá ser usado acesso gratuito ao Search Console na continuidade. |

## Código efetivamente entregue

`comercio-catalogo-v1.js`: fonte central **proposta** com 31 ofertas, valores em centavos BRL e 15 modalidades reais. Todas têm `saleEnabled:false`. Produtos digitais incompletos, assinaturas e experiência exclusiva possuem bloqueios documentados. Não injeta anúncios ou botões de compra no site.

`comercio-regras-v1.js`: contratos puros para preço obtido pelo SKU, identidade já autenticada pelo servidor, chave diária Brasília e decisão de evento pago/pendente/repetido/revogado. **Não é webhook, banco, checkout nem motor de autorização pronto para implantação.** O adaptador futuro deve verificar assinatura Stripe, `auth.getUser`, preços persistidos e executar entrega transacional com unicidade de eventos. O módulo não deve ser usado como autorização no navegador.

`supabase/functions/orb-skins-purchase-start/index.ts` e `orb-skins-stripe-webhook/index.ts`: fontes recuperadas com correções candidatas de isolamento de testes. Checkout fica fechado por padrão com `STRIPE_TEST_CHECKOUT_ENABLED` ausente. Recusa chave real e resposta de sessão real; webhook recusa evento/PaymentIntent real, moeda diferente de BRL, valor inválido e corpo excessivo. Erros SQL deixam de expor a mensagem interna. Não se trata do checkout novo de tarot.

`comercio-v1.test.mjs` e `comercio-backend-seguranca.test.mjs`: 23 testes novos. Os testes de handlers executam o código TypeScript convertido em VM Node com dublês de Supabase/rede e assinaturas HMAC de teste. **Não houve contato com a API de pagamentos nesses testes**, nem liberação de produto real. Não comprovam RLS, compilação Deno ou concorrência SQL.

`imperio-auditar-v1.mjs`: auditoria estática repetível, sem alteração do portal e sem acesso a dados de clientes. `package.json` adiciona comandos; o executor da suíte inclui os novos arquivos.

## Catálogo das modalidades existentes

Valores propostos, sujeitos à aprovação. Nenhuma modalidade removida ou renomeada pelo código atual.

| Modalidade | Cartas reais | Preço proposto |
|---|---:|---:|
| Conselho | 1 | R$ 4,90 |
| Três Tempos | 3 | R$ 9,90 |
| Dois Caminhos | 6 | R$ 19,90 |
| Cruz Celta | 10 | R$ 29,90 |
| Mesa Real | 78 | R$ 49,90 |
| Amor & Relação | 7 | R$ 19,90 |
| Vínculo & Percepções | 7 | R$ 19,90 |
| Trabalho & Vocação | 7 | R$ 19,90 |
| Dinheiro & Recursos | 6 | R$ 19,90 |
| Sombra & Integração | 7 | R$ 19,90 |
| Ciclo de 12 Meses | 12 | R$ 29,90 |
| Mandala do Ano | 13 | R$ 29,90 |
| Árvore da Vida | 10 | R$ 29,90 |
| Propósito & Caminho | 7 | R$ 19,90 |
| Cura Emocional | 6 | R$ 19,90 |

Carta do Dia: R$ 2,90; Premium vitalício: R$ 199,90; Orbe IA: R$ 89,90/mês com 400 créditos; pacotes 200/600/1.500 pelos valores solicitados. Biblioteca educacional pública deve continuar útil; o produto pago é a leitura personalizada. Tarot Livre preservado como demonstração visual sem venda disfarçada.

Não foi encontrada modalidade genérica de cinco cartas. As modalidades de sete cartas existentes já constam acima; não foram inventadas tiragens extras para corresponder aos rótulos comerciais do briefing. A proposta de cinco cartas/R$ 14,90 precisará de posições e escopo antes de ser cadastrada como produto entregável.

## Critérios para encerrar a Macroetapa 1 e avançar com vendas

1. Supabase ativo no plano atual; inventário de tabelas, RLS, funções SQL, issues e configuração de autenticação. Backup do banco e estratégia de restauração antes de migração significativa.
2. Conectar sandbox Stripe separado e mapear o legado sem tocar em compradores. Confirmar preços e quais produtos estão efetivamente entregáveis.
3. Escolher integração aditiva sobre os dados existentes; validar propriedade da leitura no servidor, unicidade diária por conta, processamento idempotente concorrente e recuperação de falhas.
4. Implementar checkout de tarot/Premium em testes, assinatura de webhook, confirmação assíncrona, histórico e revogação/reembolso; testar ponta a ponta com identidades separadas e preços adulterados.
5. Concluir testes reais de autenticação, permissões e iPhone/Safari. Aprovação da responsável, conta comercial verificada e validação final antes de qualquer ativação real.

**Não há primeira versão comercial funcional entregue neste momento.** Há auditoria reproduzível, preservação das fontes e correções candidatas testadas. O checkout comercial e a auditoria operacional continuam pendentes dos acessos/serviços acima. Não foi estimada receita nem prometida posição no Google.
