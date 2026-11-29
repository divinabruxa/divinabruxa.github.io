# A Verdade da Orbe — Macroetapa 7 de 8

29/11/2026. Base pública: main 6ce33a8, contendo a etapa 6. Os doze arquivos de implementação/teste da etapa 6 coincidiram com o remoto antes de iniciar. Ramo local: work/verdade-da-orbe-etapa-7. A assistente não publicou esta entrega.

**Estado:** implementação e testes disponíveis concluídos. Homologação em iPhone/Safari real, VoiceOver e PWA instalado ainda pendente. Esta etapa não deve ser considerada certificada em iPhone nem usada, sozinha, como autorização técnica para o lançamento final.

## Mudanças observadas e corrigidas

Na prévia de 320 × 568, os controles de início e fechar do menu ficavam espremidos, com larguras observadas de aproximadamente 24 e 30 pixels. A nova folha local organiza esses controles sem encolher, com pelo menos 44 × 44 pixels. As cinco intenções têm alvos de 56 pixels de altura e rótulos de 14 pixels. Os destinos ganharam texto de 14 pixels e altura mínima de 48 pixels. O link de apresentação ocupa uma linha própria no cabeçalho estreito. A barra atrás do menu é recolhida para não aparecer através do cabeçalho.

Em paisagem 844 × 390, “Aprender” e “Tarot Livre” se sobrepunham. Os destinos agora recebem espaço à direita do pentagrama. Nos cinco tamanhos medidos, o menu de Tarot apresentou todos os controles dentro do viewport, sem interseção entre eles e com alvo mínimo de 44 pixels. Os cinco grupos de intenções também continuaram gerando os quatorze destinos, com a Home disponível no controle de início. A forma de cinco pontas e a mesma Orbe foram preservadas.

O ciclo de Tab antes considerava apenas botões, deixando o link “Conheça a Divina Bruxa” fora do retorno cíclico. O helper de foco inclui links e demais controles visíveis, exclui elementos desabilitados, ocultos, inertes ou fora da sequência de Tab e recolhe um foco que escape do diálogo. Escape fecha o menu; a contenção também permanece durante o fechamento. O teste da prévia confirmou Shift+Tab do primeiro link para Biblioteca e Tab do último destino para o link.

Abrir o menu numa leitura longa apagava a referência de rolagem: a página era fixada antes de medir scrollY. A amostra anterior registrou 13.713 → 0 após abrir/fechar. Agora a posição é medida antes da fixação e restaurada com rolagem instantânea, preservando a configuração normal de movimento depois. Na nova amostra, 962 → 962. As duas amostras usaram pontos diferentes da página; não representam uma comparação no mesmo parágrafo. Um teste automatizado reproduz a perda causada por position:fixed e exige a ordem correta.

## Leituras e Orbe

Os textos principais de carta, história, aprofundamentos e memória usam 16 pixels e entrelinha ampliada. Os controles críticos e estados locais receberam rótulos legíveis e alvos de toque maiores. A página reserva espaço visual ao trazer controles à vista, e o diálogo de carta mantém o fechamento na parte superior durante a rolagem.

No diálogo de uma carta, em 320 pixels, a leitura completa de 3.127 caracteres foi percorrida até scrollTop 5.338 em um conteúdo de 5.880 pixels de altura; o botão de fechar continuou visível. A Mesa Real sintética arquivada exibiu os nomes das 78 cartas, consulta completa de 11.743 caracteres, capítulo da sexta linha de 6.062 e relações entre linhas de 11.830, incluindo “Coluna 13”. Os três textos permaneceram iguais nas cinco dimensões e não excederam a largura útil. A Carta do Dia preservada exibiu 3.093 caracteres no aprofundamento, sem alteração entre dimensões.

No Tarot Livre, a carta ficou centralizada na largura útil nas quatro medidas em retrato, com desvio medido de zero. Em paisagem foi mantida a distribuição existente em colunas, com a carta dentro de sua área: ela não fica centralizada na largura inteira da janela. O Chrome mostrou uma barra de rolagem de 15 pixels nas páginas longas; isso não representa a barra sobreposta do iPhone.

A Orbe da Home continuou única, com um único canvas, sem anéis novos e centralizada em 390 × 844. Não foram modificados fotografia, shaders, desenho, escala ou motor do universo. No arquivo existente da Orbe, uma única condição de gesto mudou: o primeiro toque, quando ocorre nos primeiros 330 ms da página, não pode ser classificado como segundo toque de um registro inexistente. O duplo toque real continua cancelando o toque simples e acionando uma abertura. Os testes também preservam as condições já existentes de parada em aba oculta e fallback visual; isso não constitui medição de FPS em aparelho real.

## Cache e segurança

Falhar ao abrir, ler ou gravar CacheStorage não pode invalidar um arquivo que chegou corretamente pela rede. O service worker agora entrega essa resposta mesmo com cache negado ou quota cheia. Um erro temporário 5xx usa a cópia correspondente quando existe; 403 e 404 continuam sendo erros do servidor, sem conversão em sucesso antigo. Sem rede e sem cópia, permanece um erro explícito.

Requisições externas, métodos diferentes de GET, cabeçalhos Authorization, endpoints de autenticação/dados/funções e URLs com parâmetros de sessão identificados não são interceptados para cache público. Respostas private ou no-store não são gravadas. Os cenários foram exercitados com respostas simuladas; não foram usados tokens reais ou acessos de clientes. A política CSP da Home permaneceu idêntica em bytes à base, sem desativar zoom.

O núcleo offline contém cinquenta e dois caminhos existentes e cobre os novos imports. O cache recebeu a revisão divina-bruxa-3-shell-20261129-movel-7; a entrada app.js recebeu uma URL versionada da etapa 7. Isso melhora a identificação da atualização, mas não certifica o ciclo de instalação/atualização do Safari ou PWA real.

Diário, memória, autenticação, autorização Premium, pagamentos e servidores não foram reconstruídos ou alterados. A separação local da etapa 6 continua sem criptografia e sem sincronização em nuvem. Esta entrega não certifica segurança completa, banco de dados/RLS, conformidade legal ou ausência de vulnerabilidades em todo o site.

## Verificações e preservação

**285 testes gerais aprovados, zero falhas. 222 testes da Whit aprovados, zero falhas, incluindo 25 testes novos desta etapa.** A base da etapa 6 foi executada novamente: 260 testes, 256 aprovados e as mesmas quatro falhas antigas.

As quatro falhas eram verificações desatualizadas: nome físico de arquivo confundido com fragmento, URL versionada do manifesto exigida sem versão, contagem fixa de 320 páginas diante de 322 existentes e parâmetro do ícone tratado como parte do nome de arquivo. Foram corrigidas as regras de resolução de URL e adotado o inventário nominal das 322 páginas. Nenhuma página foi removida para ajustar a contagem.

Para manter a entrega apenas com arquivos na raiz, duas verificações públicas atualizadas ficam em site-integridade-etapa7.test.mjs e site-publicacao-etapa7.test.mjs. As fontes antigas em tests/integrity.test.mjs e tests/public-release.test.mjs ficam preservadas como referência. O executor npm test usa as substitutas e todos os outros testes anteriores. Os quatorze grupos das duas fontes foram mantidos; um teste exige essa cobertura e outro exige a inclusão de todos os demais arquivos antigos. Não há filtragem de resultados reprovados. O comando antigo que executa diretamente tests/*.test.mjs ainda incluirá os dois arquivos de referência desatualizados; use npm test para a suíte atual.

As 175 comparações narrativas com a etapa 6 preservaram título, essência, história, conselho, aprofundamentos e capítulos: 78 Cartas do Dia, 78 leituras da Biblioteca, quinze modalidades e quatro tamanhos de sequência. Os 24 arquivos essenciais conferidos permaneceram idênticos em bytes, incluindo os núcleos narrativos, dados das cartas, sorteio, autorização Premium, controladores pessoais e estilos globais. As outras 321 páginas HTML também permaneceram idênticas; somente index.html recebeu os imports locais, uma classe no link e a revisão da entrada. O arquivo da Orbe foi conferido como tendo apenas a condição do primeiro gesto modificada.

Nove arquivos JS/MJS entregues passaram na verificação sintática. Os dois JSONs passaram na leitura estrutural. git diff --check passou. O manifesto registra arquivos, hashes SHA-256, escopo e resultados. O teste de oito Mesas Reais recuperou integralmente o arquivo lógico de 1.975.684 bytes, sem recontar como mudança narrativa uma variação de layout.

## Limites e próxima etapa

As medições de interface são da prévia Chrome em iframe: 320 × 568, 375 × 667, 390 × 844, 430 × 932 e 844 × 390. Não simulam Safari, toque real, teclado virtual, notch, barras móveis, modo de baixo consumo ou instalação PWA. Não foram feitos Lighthouse, métricas de FPS, auditoria externa, VoiceOver nem login/Premium reais. A Mesa Real da interface era sintética e arquivada no ambiente de desenvolvimento; nenhuma autorização Premium foi alterada ou contornada no app.

Siga ORBE-ETAPA7-VALIDAR-NO-IPHONE.md para concluir a homologação física. A Macroetapa 8 fará validação geral, otimização e preparação do lançamento; o lançamento deve aguardar essa homologação. Não é preciso criar outro motor ou reconstruir o site para continuar.
