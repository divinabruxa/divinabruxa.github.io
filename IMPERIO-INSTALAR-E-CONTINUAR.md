# Entrega auditável · Império das Realidades · 12/12/2026

Atualização: a reativação e a implantação de duas funções de testes foram executadas diretamente. Consulte `IMPERIO-CONTINUACAO-20261212.md` antes das instruções históricas abaixo. Não é necessária instalação manual para essas ações.

**Continuidade dos testes Stripe:** foi provisionado um sandbox temporário independente e cinco verificações da API passaram. Veja `IMPERIO-STRIPE-SANDBOX.md`. Esse ambiente não está vinculado à conta real e não ativa vendas.

## Estado desta versão

Auditoria estática, backup, catálogo proposto e correções candidatas. **Não é loja em produção, não desbloqueia leituras pagas e não altera os produtos Stripe existentes.** A primeira versão comercial ainda depende da conclusão da auditoria operacional e da integração/testes ponta a ponta.

O plano atual tem 15 macroetapas. A Macroetapa 1 permanece aberta nos itens dependentes do banco ativo, sessões reais, histórico comercial e iPhone/Safari.

## Arquivos e destino

Os módulos de proposta, testes, relatórios e scripts de auditoria são arquivos soltos para a raiz do repositório existente. Preserve todas as pastas e todos os arquivos anteriores; não substitua o site por estes arquivos.

O pacote de frontend/auditoria não é uma cópia completa do portal. Seus módulos ainda não são importados pela Home. `index.html`, `app.js`, CSS e service worker não precisam ser substituídos nesta entrega. Nenhum botão de compra foi criado.

O pacote de backend candidato contém as duas fontes em `supabase/functions/orb-skins-purchase-start/index.ts` e `supabase/functions/orb-skins-stripe-webhook/index.ts`. **Copiar para o GitHub Pages não implanta funções Supabase.** Elas devem ser compiladas e testadas em ambiente separado antes de implantação. Não substituir a configuração global Supabase por um arquivo incompleto de configuração.

Os backups completos são entregues separadamente: site no commit original e fontes implantadas das 19 funções. Não é necessário publicar esses backups como arquivos do site. Eles não contêm backup do banco nem segredos do ambiente.

## Verificação reproduzível

Na raiz do checkout completo, com Node 24:

```bash
npm test
npm run test:comercio
npm run validar:lancamento
npm run auditar:imperio
```

Resultado observado: 325 testes, zero falhas. `test:comercio` executa 23 testes unitários/de handlers. Usa dublês de rede/banco e não faz cobrança nem contato com Stripe. Não comprova a transação SQL ou a entrega paga ponta a ponta. O verificador estático analisa o commit base de 776 arquivos; não é um escâner de vulnerabilidades ou de dependências.

## Continuar sem contratar serviços

1. A responsável reativa `divina-bruxa-staging` no plano atual. Confirmar `ACTIVE_HEALTHY` pela API antes de consultar banco ou executar migração. Não trocar plano para contornar a pausa sem autorização.
2. Conectar um sandbox Stripe separado. A conta Divina Bruxa conectada nesta auditoria é real; sua conexão não foi usada para criar pagamentos. Não enviar chaves secretas por chat ou salvar em Git.
3. Ler esquema, RLS, RPCs, issues e configuração de autenticação. Recuperar as migrações correspondentes aos serviços implantados e fazer backup do banco antes de mudanças significativas. Não inventar as tabelas existentes.
4. Confirmar os dois produtos antigos ativos e seus vínculos comerciais antes de migração. Conferir direitos anteriores sem expor informações dos compradores nos relatórios públicos.
5. Revisar a proposta de 31 ofertas no CSV, principalmente modalidades adicionais e escopo do Premium. Preços em centavos são proposta; a API futura deve fazer lookup próprio no servidor e persistir snapshots de preço por pedido.
6. Fazer fluxo mínimo completo: conta autenticada → pedido servidor → Checkout hospedado de teste → webhook autenticado → concessão transacional → leitura privada recuperável. A página de retorno sozinha não concede acesso.
7. Comprovar chave diária única por conta e data de Brasília; nova tentativa de checkout e retorno tardio não podem cobrar/liberar duas vezes o mesmo dia. Nunca confiar em preço, usuário, crédito ou privilégio vindo do corpo da requisição.
8. Para as correções candidatas de skins: a nova trava `STRIPE_TEST_CHECKOUT_ENABLED` fica fechada por padrão. Somente definir `true` no ambiente de testes após conferir segredo **de teste**, webhook, catálogo, URLs de retorno e comportamento do RPC. Essa trava não liga vendas reais. Não há modo real implementado nesses candidatos.
9. Testar webhooks duplicados/concorrentes, assinaturas inválidas, pagamento pendente/sucesso assíncrono/falha, moeda/valor incorretos, reembolso/revogação, usuário A tentando ler compra de B e recuperação após falha. Não simular esses resultados como dinheiro recebido.
10. Completar as condições comerciais e de privacidade e testar iPhone/Safari antes de apresentar a versão de produção para aprovação. Pix depende da elegibilidade/configuração da conta e não foi ativado nem certificado nesta entrega.

Nenhuma assinatura IA, pacote de crédito ou produto digital incompleto foi ativado. A experiência exclusiva de R$ 5.000 precisa de escopo e entrega reais antes de ser oferecida.

## Restauração

A branch de trabalho é isolada; não houve implantação nesta etapa. Para desfazer a proposta, abandonar a branch, preservando o commit original. Não usar `git reset --hard` sobre trabalho não salvo. O backup do site restaura apenas arquivos, não o banco. O backup do backend mantém as fontes originais antes das correções candidatas; implantar/restaurar qualquer função requer conferir versão, imports, segredos e esquema correspondente.
