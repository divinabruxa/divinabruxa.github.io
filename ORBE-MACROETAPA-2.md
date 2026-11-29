# A Verdade da Orbe — Macroetapa 2 de 8

29/11/2026 · Base: commit 6c10f39, que já contém a auditoria enviada pela usuária. Implementação preparada e testada em cópia de trabalho, sem publicação nesta sessão.

## O que mudou

A Whit continua usando o mesmo gateway e o mesmo repertório canônico de 78 cartas. A voz passa a 1.2.0 e o gateway a alma-divina-1.3.0. Nenhum motor paralelo, dependência externa ou chamada de IA foi criado.

O texto distingue nove focos explícitos: espiritualidade/prova, sentimentos privados, prazo, retorno, confiança, cansaço, luto, saúde e iniciativa. Eles enriquecem o trecho de acolhimento, a essência, o gesto prático e a reflexão final. A pergunta bruta não é copiada para a narrativa. O assunto e a intenção existentes continuam orientando a leitura. O mecanismo é editorial e baseado em regras; não oferece compreensão irrestrita de qualquer pergunta. Quando nenhum foco é reconhecido, o enquadramento geral continua disponível.

As mesas com duas a treze cartas ganham fios narrativos que incorporam cada posição, sua imagem e sua contribuição. Obstáculo, custo, esperança/receio, passado, futuro, ambiente e conselho conservam funções diferentes. Os vínculos usados são os da análise atual: não foi criada uma passagem causal entre os caminhos A e B, nem uma previsão entre as casas de uma mandala. A narrativa geral da Mesa Real permanece com seu adaptador espacial anterior; a integração profunda das 78 cartas será objeto da etapa 5.

Uma pergunta de acompanhamento pode mudar o foco da conversa mantendo cartas, posições e semente. Um pedido genérico de conselho conserva o foco anterior. O contexto da versão alma-divina-1.2.0 continua aceito, além das versões 1.0.0 e 1.1.0. O novo campo focusQuestion é interno ao contexto: não representa memória remota ou acesso à vida da pessoa.

O cache recebeu uma nova versão para buscar a voz atual. Não foram alterados o sorteio, as imagens, as orientações diretas, os acessos Premium, a Home, a Orbe, o menu, as chaves de Diário, os snapshots nem os estilos. Os testes confirmam que um snapshot diário já salvo é lido sem regeneração, mesmo após atualização de voz.

## Ética e sensibilidade

A intenção espiritual continua presente em imagens, símbolos e reflexões. O novo acolhimento trata saudade, cansaço e dúvidas afetivas sem presumir uma biografia. Perguntas sobre telepatia e alma gêmea não são usadas como prova de comunicação ou reciprocidade. Confiança não vira acusação; retorno considera consentimento; prazo não fornece uma data prevista; saúde não recebe diagnóstico nem orientação para suspender tratamento. Essas verificações usam casos limitados e não equivalem à certificação de todo possível pedido sensível.

## Evidências

- 110 testes específicos da Whit aprovados, zero falhas, incluindo 12 novos testes desta etapa.
- Suíte completa: 173 testes, 169 aprovados e quatro falhas já presentes na auditoria.
- Verificação sintática dos três arquivos de produção alterados e git diff --check aprovados.
- Teste de mutação de cada posição nas modalidades de duas a treze cartas: a troca altera a história e mantém contribuição textual da carta modificada.
- Quinze modalidades em quatro ordens de cartas: contagem, conteúdo não vazio, capítulos e limite de 18 mil caracteres preservados.
- Onze comparações antes/depois preservadas integralmente no JSON. Nove também estão em Markdown para leitura.

As quatro falhas de baseline continuam nas verificações de recursos iniciais com fragmento, regex exata do manifesto com query, contagem fixa de 320 páginas em um conjunto com 322, e resolução literal de URLs versionadas de ícones. Não foram modificadas nem ocultadas para obter uma suíte artificialmente verde. Seus detalhes estão nos logs desta entrega e na auditoria anterior.

## Observação da interface

Chrome remoto, prévia local dos arquivos desta etapa: Home abriu; menu abriu; Interior expandiu; Whit abriu. A entrada “A Estrela, A Torre e O Sol: posso confiar no meu relacionamento?” gerou a leitura completa com enquadramento de confiança e cuidado com acusações. A pergunta seguinte “Quando isso vai acontecer?” manteve as três cartas e apresentou a orientação de não estabelecer prazos de acontecimentos e de escolher uma data pessoal para rever a situação. Os resultados renderizados foram observados na árvore de acessibilidade, sem truncamento visível do texto consultado.

Esta é evidência da prévia, não do site de produção. Não houve teste em iPhone/Safari real, instalação PWA, modo avião ou fluxo autenticado. A observação não certifica fluidez em todos os dispositivos.

## Revisão editorial e limites

As comparações demonstram maior pertinência ao tipo de dúvida, com gestos diferentes para confiança, retorno, luto e cansaço. A voz ainda usa estruturas fixas e pode soar formal em alguns fios por posição. Sua qualidade deve ser revista com leituras completas e feedback humano. A etapa 2 não torna o site perfeito nem prova superioridade sobre outros sites.

A Carta do Dia Suprema continua sendo a etapa 3; o aperfeiçoamento detalhado das quinze modalidades, a etapa 4; Cruz Celta/Mesa Real, a etapa 5; integração e privacidade, a etapa 6; iPhone/experiência/segurança, a etapa 7; validação e lançamento, a etapa 8. Há oito etapas ao todo, com entrega individual por etapa.

## Instalação e retorno

Siga ORBE-INSTALAR-ETAPA2.txt. Os arquivos desta entrega são individuais, na raiz. O pacote de retorno contém os cinco arquivos anteriores que foram substituídos; seu LEIA-RETORNO.txt também orienta a retirada do novo arquivo de teste. Os dados locais não são apagados. Nenhum arquivo foi enviado automaticamente ao GitHub nem publicado nesta sessão.
