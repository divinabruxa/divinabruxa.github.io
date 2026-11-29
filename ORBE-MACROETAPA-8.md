# A Verdade da Orbe — Macroetapa 8 de 8

29/11/2026. Base pública conferida: main 6d7629d, contendo os treze arquivos da etapa 7 idênticos à entrega. Ramo local: work/verdade-da-orbe-etapa-8. **Candidata final preparada; publicação não executada pela assistente. Homologação física e fluxos autenticados reais ainda pendentes.**

## Resultado da validação técnica

302 testes gerais aprovados, zero falhas, incluindo dezessete novos testes de lançamento e cache. A base da etapa 7 também foi executada: 285 aprovados, zero falhas. O relatório ORBE-ETAPA8-VALIDACAO.json foi produzido pelo novo comando local de auditoria, que executou a suíte real e reteve sua saída integral. O comando retornou êxito técnico e manteve readyToLaunch:false e physicalValidation:not_verified. Um resultado técnico aprovado não foi convertido em lançamento ou homologação física.

A auditoria verificou as 322 páginas inventariadas, a presença de uma única Orbe e canvas, política CSP preservada, zoom disponível, versões coerentes da entrada e do service worker, arquivos do núcleo e cobertura de imports. O núcleo offline passou de 52 a 59 recursos, totalizando 1.346.689 bytes sem compressão. Esse número é o tamanho dos arquivos somados; não é uma medição de transferência, velocidade ou memória em iPhone.

## Correção final do cache

A instalação anterior preparava arquivos sem query, enquanto a Home solicitava app.js e styles.css com ?v=.... Sem outra visita que aquecesse essas URLs exatas, o worker não encontrava a cópia preparada. Fotografia, thumbnail e textura da Orbe já constavam da preparação, mas a regra de fetch não encaminhava esses caminhos ao cache. Ícones também dependiam do cache HTTP ou de nova rede, em vez de uma preparação explícita no núcleo.

A recuperação agora tenta a cópia exata e, apenas para os caminhos públicos declarados no núcleo e URLs cujo único parâmetro é v, usa a mesma chave canônica do arquivo. A lista de caminhos é resolvida uma vez por worker em um conjunto. A regra não remove parâmetros arbitrários, não inventa equivalência entre pastas e não trata tokens como versão pública. Cabeçalhos Authorization, endpoints de conta/dados/funções, respostas private/no-store e requisições não públicas continuam fora do cache público conforme os controles anteriores.

A mesma chave canônica é usada na gravação. No teste com duas versões públicas de app.js, a etapa 7 produzia duas chaves; a etapa 8 produziu uma. Isso demonstra redução de duplicação desse arquivo, sem afirmar redução de 50% no site inteiro ou melhora medida de FPS.

Fotografia, thumbnail, textura e os sete ícones/favicons conhecidos agora são encaminhados ao cache preparado. A instalação usa solicitações cache:reload para revalidar os arquivos de origem, antes de concluir a preparação da nova versão. Uma falha de preparação não é ocultada como instalação concluída. O worker conserva as proteções anteriores contra cache indisponível ou cheio.

O cache desta entrega é divina-bruxa-3-shell-20261129-validacao-8. A entrada e o registro usam orbe-macroetapa8-20261129. As imagens não foram reduzidas, substituídas ou regeneradas.

## Evidências do modo offline

Os testes executaram o código real do worker em ambiente Node com CacheStorage em memória e rede recusada. Foram recuperados os 59 recursos completos, primeiro sem query e depois com v, inclusive ícones, fotografia, textura e thumbnail. Os testes também exercitaram prefixo de subpasta, queries que não podem ser normalizadas, tokens, arquivos inexistentes, recursos fora do núcleo e cartas visitadas/não visitadas.

A comparação antes/depois de nove solicitações mostrou as respostas do worker da base e da candidata. Na nova versão, as nove receberam resposta 200 com conteúdo. Quando a base não interceptava um pedido de imagem, o relatório registra “não interceptado”; isso não prova que todo navegador necessariamente exibiria uma imagem quebrada, pois seu cache HTTP não foi simulado.

Uma carta ainda não visitada continua fora do núcleo. Uma carta previamente armazenada pode ser recuperada. Os testes não significam baralho completo, Escola inteira ou todo conteúdo editorial disponível offline desde a primeira instalação. Também não fazem login, recuperam uma conta, confirmam Premium ou simulam modo avião real de um iPhone. Esses limites foram preservados no relatório e na orientação de lançamento.

## Preservação da Whit e da identidade

175 cenários comparados com a etapa 7 mantiveram título, essência, história, conselho, aprofundamentos e capítulos: 78 Cartas do Dia, 78 leituras da Biblioteca, quinze modalidades e quatro tamanhos de sequência. As oito Mesas Reais do teste de volume foram recuperadas integralmente, sem regeneração da narrativa arquivada.

Trinta e oito arquivos essenciais conferidos permaneceram iguais em bytes, incluindo motor visual da Orbe, shaders, universo, estilos globais e móveis, imagens, ícones, manifesto PWA, dados das cartas, sorteio, autorização Premium, controladores pessoais e núcleos narrativos. As 321 páginas HTML diferentes de index.html permaneceram iguais. Na aplicação, a alteração foi apenas a revisão da URL de registro do worker; na Home, a revisão da URL de entrada. O trabalho funcional desta etapa ficou no worker existente e nas ferramentas locais de validação. Nenhum motor narrativo novo foi criado.

Os textos continuam sendo interpretação simbólica. Não foram acrescentadas promessas sobrenaturais, diagnóstico, conhecimento dos pensamentos de terceiros ou alegações de fatos privados. A memória continua local, separada por perfil, sem criptografia e sem sincronização em nuvem. Nenhuma credencial de cliente foi usada.

## Verificação de interface da candidata

Na prévia Chrome com rede disponível, as quinze realidades abriram com a seção correta, título correspondente e uma única Orbe: Home, Tarot Livre, Carta do Dia, Tiragens, Biblioteca, Escola, Diário, Whit, Consultas, Loja, Premium, Conta, Música, Vídeos e Skins. O menu abriu e apresentou os quatro destinos do grupo Tarot. A entrada observada no DOM era app.js?v=orbe-macroetapa8-20261129.

A Carta do Dia preservada, A Morte, abriu 3.093 caracteres de aprofundamento e manteve exatamente o mesmo texto ao reler. Entre os cem registros de erro consultados, não apareceram erros associados à URL local da aplicação. Esses resultados são inspeção de renderização e navegação; não são validação de compras, reservas, envio de e-mail, mídia externa, login ou acesso Premium reais.

As correções de layout e rolagem verificadas na etapa 7 foram mantidas em bytes. Nesta etapa não foi repetida toda a matriz de medidas da etapa 7, pois o layout e os motores visuais não mudaram. A prévia continua sem equivaler a iPhone/Safari, VoiceOver, teclado virtual ou PWA instalado.

## Situação das oito macroetapas

| Etapa | Entrega técnica preservada | Situação |
| --- | --- | --- |
| 1 | Auditoria e inventário | Entrega anterior preservada. |
| 2 | Identidade e narrativa da Whit | Núcleo e testes preservados. |
| 3 | Carta do Dia | Conteúdo e leituras estáveis preservados. |
| 4 | Quinze modalidades | Lógica e consistência preservadas. |
| 5 | Cruz Celta e Mesa Real | Narrativa integrada e capítulos preservados. |
| 6 | Biblioteca, Escola, Diário e memória | Integração e separação local preservadas. |
| 7 | Interface, acessibilidade e segurança | Implementação pronta; homologação física pendente. |
| 8 | Validação, otimização e lançamento | Validação técnica e candidata prontas; lançamento não executado. |

O plano permanece com oito macroetapas. Não é necessário abrir uma nona ou criar motores extras para resolver as pendências: elas fazem parte da homologação e do lançamento das etapas 7 e 8.

## Instalação, retorno e pendências

Siga ORBE-INSTALAR-ETAPA8.txt. Há seis arquivos de implementação/teste soltos na raiz. O comando npm run validar:lancamento é somente uma verificação local: não publica, não acessa contas e não altera Diário ou consultas. O retorno à etapa 7 está no ZIP próprio e não apaga memória pessoal.

Antes de chamar o site de lançado e validado, registre evidências do iPhone/Safari real, VoiceOver e PWA instalado, modo avião e retorno da rede, atualização da instalação, conta de teste e acesso Premium legítimo. O roteiro está em ORBE-ETAPA8-ANTES-DO-LANCAMENTO.md, com referência à conferência detalhada da etapa 7. Não foram medidos Lighthouse, FPS reais ou conformidade legal, nem foi feita auditoria externa de segurança. A candidata foi preparada sem fabricar esses resultados.
