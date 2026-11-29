# Divina Bruxa — A Verdade da Orbe · Macroetapa 1

Data: 29/11/2026. Fonte auditada: divinabruxa/divinabruxa.github.io, main, commit c3c9a6b569a6505f7b7a990259b51fce255fc117.

## Resultado e alcance

Auditoria de código, inventário, dependências, saídas narrativas e suíte automatizada concluída. Nenhum arquivo de produção foi alterado, nenhum motor foi acrescentado e nenhuma publicação foi executada. O repositório permaneceu sem alterações após a coleta. A certificação integral da interface e de serviços autenticados permanece pendente; esta entrega não atesta lançamento nem perfeição.

Foram inventariados 688 arquivos rastreados; 130 arquivos JS/MJS passaram na verificação sintática. O grafo estático de app.js contém 37 módulos, sem imports locais ausentes. Todos os recursos declarados em CORE do service worker existem. A suíte atual tem 161 testes: 157 aprovados e quatro falhas. Quinze modalidades geraram leituras determinísticas, com amostras completas preservadas. Isso prova repetibilidade e contratos, não qualidade literária de cada combinação.

## O que preservar

| Área | Evidência atual | Preservação |
| --- | --- | --- |
| Orbe e mapa | Uma Orbe principal, canvas decorativo, cinco intenções; menu público abriu | Manter identidade, arquitetura e animações existentes |
| Baralho | 78 identidades e imagens; testes de unicidade e orientação direta aprovados | Manter IDs, ordem canônica, imagens e zero invertidas |
| Whit | Gateway único em whit-alma-divina-core-v1.js; grafo ativo sem motores antigos | Evoluir esta base; não reativar motores aposentados |
| Dia | Data de Brasília, índice determinístico, snapshot estável e fallback de sessão | Preservar leitura já salva; versionar mudanças editoriais |
| Tiragens | Quinze definições e funções de posição; parcial não interpreta cartas ocultas | Preservar modalidades, acessos e ordem das posições |
| Cruz Celta | Dez posições; três capítulos; troca situação/desafio altera síntese | Preservar e ampliar relações demonstráveis |
| Mesa Real | 78 cartas, seis linhas de treze, centro e relação vertical | Preservar geometria e acesso Premium |
| Sabedoria | Biblioteca e 17 módulos da Escola; Diário local | Preservar conteúdo e dados existentes |
| PWA | Cache leve, dependências atuais presentes, fallback com timeout testado | Manter migração de caches e movimento reduzido |

## Fluxo real dos conteúdos

app.js → whit-alma-divina-core-v1.js → base/posições/relações → voz → adaptador de tiragens. O resultado alimenta leitura de carta, dia, sequência, Biblioteca e Whit. whit-alma-divina-sessoes-v1.js guarda snapshots e até oito sequências. A biblioteca contém guias e páginas públicas; a Escola usa school-data-v322.js e school-world-v322.js. Diário: worlds/journal.js. A ferramenta histórica whit-alma-divina-auditoria.mjs ainda aponta ao motor legado v408: não deve servir de referência atual; esta entrega inclui coletor separado voltado ao gateway ativo.

## Achados priorizados

1. **Profundidade editorial — alta.** whit-alma-divina-voz-v1.js seleciona abertura, tensão, direção, frases de tema e até quatro relações em mesas longas. Há frases fixas extensas e perguntas classificadas por palavras-chave. Texto extenso e provenance de todas as cartas não demonstram que cada carta contribuiu com profundidade à síntese. Evoluir relações, conflito e conselho situacional no núcleo existente. Comparar leituras com cartas intermediárias trocadas, perguntas do mesmo assunto e polaridades distintas.
2. **Mesa Real — alta.** Os capítulos por linha usam especialmente primeira, última e carta de tensão; temas contam todas as cartas, mas o capítulo vertical escolhe apenas uma relação. A cobertura de IDs é real; a integração semântica das 78 exige revisão adicional. A macroetapa 5 deverá provar contribuição das cartas intermediárias e cruzamentos relevantes, sem lista de 78 definições.
3. **Carta do Dia — alta.** Sorteio é um índice público por data, igual para todos; snapshot é local. Não existe identidade da conta nas chaves diárias. Originalidade editorial absoluta não está demonstrada: a composição usa repertório autoral fixo. Preservar estabilidade, enriquecer conteúdo e deixar clara a diferença entre carta global, texto e histórico por conta.
4. **Memória e privacidade — alta.** As chaves de sessões e Diário são globais na origem, não isoladas por usuário. Em aparelho compartilhado podem permanecer após mudança de conta. Não há criptografia demonstrada nesse armazenamento. O Diário captura erro de persistência de entradas sem retorno explícito de falha ao usuário. Definir isolamento, migração não destrutiva, exportação, retenção e exclusão; não prometer sincronização ou confidencialidade de servidor sem verificá-las.
5. **Qualidade das verificações — média.** Quatro falhas atuais são expectativas frágeis, detalhadas abaixo. Corrigir o significado dos testes em etapa própria; não apagar páginas válidas nem remover versões de URL só para obter verde.
6. **Configuração de lançamento — média.** data/config.js declara staging, release 3.0.0 e realBilling false, enquanto package.json é 4.2.1. Isso requer decisão de lançamento e validação dos serviços; não ativar cobrança automaticamente. Chave publishable de Supabase é configuração pública; sua presença não prova vazamento de segredo. RLS, funções, permissões e armazenamento remoto não foram auditados nesta coleta.
7. **Publicação e fonte — média.** Home pública foi observada com título inicial “Tarot online e Whit Taróloga”; fonte atual usa “Um universo para escutar sua própria luz”. A divergência pode decorrer de cache ou implantação e não foi atribuída a uma causa. Registrar revisão publicada e política de atualização na validação final.

## Quatro testes que falham no baseline

| Teste | Causa observada | Correção futura |
| --- | --- | --- |
| Recursos iniciais | Tenta stat de parcerias.html#consulta como nome literal | Resolver URL e usar pathname; verificar âncora separadamente |
| Metadados Home | Regex exige manifest.webmanifest sem ?v=20261126 | Validar URL e finalidade do manifesto, aceitando versão |
| Contagem pública | Espera exatamente 320; existem 322 páginas HTML | Validar conjunto e canônicas, justificar páginas adicionadas |
| Ícones manifesto | Tenta stat de icon-192.png?v=20261126 | Remover query na resolução local e validar imagem separadamente |

A verificação mais ampla já existente, que normaliza referências em todas as páginas públicas, passou. Esses resultados não demonstram quatro recursos quebrados no navegador. As falhas estão preservadas no log, sem maquiar a suíte.

## Observação pública desta sessão

Chrome remoto, sessão nova: Home abriu; Menu Mágico abriu; Tarot expandiu para Tarot Livre, Carta do Dia, Tiragens e Biblioteca; Carta do Dia navegou para https://divinabruxa.com.br/#/carta-do-dia. Toque na Orbe revelou A Morte em 29/11/2026, com título “O que pode seguir de outro modo”, resumo identificado como ficção simbólica e controle “Abrir a consulta completa”. Esse controle não foi exercitado nesta sessão. Uma tentativa por localizador de texto não encontrou o botão Tarot; a ação pela árvore de acessibilidade funcionou. Isso foi limitação do localizador, não defeito comprovado do menu.

Não foram testados nesta observação: sessão autenticada, compra, Premium real, consulta agendada, abertura de todos os capítulos, releitura após recarga, leitor de tela real, iPhone/Safari, instalação e modo avião. Nenhum desses itens deve ser marcado como aprovado.

## Critérios editoriais para a próxima etapa

Whit deve apresentar interpretação simbólica com calor humano, sem inventar biografia, pensamentos de terceiros ou eventos. Deve conservar tensões de cartas difíceis, reconhecer ambiguidade, relacionar as posições e concluir com atitude viável. A voz pode ser espiritual sem alegar consciência, telepatia ou certeza sobrenatural. Segurança e humanidade não se resumem a uma lista de expressões proibidas. A triagem de risco atual em storyResponse usa frases específicas: revisar variantes e contexto, com exemplos reais de linguagem, sem tratar Tarot como atendimento clínico.

## Arquivos e repetição

O inventário registra SHA-256 e tamanho de todos os arquivos, dependências ativas e resultados sintáticos. As leituras preservam 15 mesas completas e 78 exemplos diários. São dados de teste sintéticos, sem consultas pessoais. O script executa somente leitura sobre o repositório, importa seus módulos confiáveis e escreve evidências na saída. Não é script do navegador.

Executar com Node 20+: `node orbe-auditoria-20261129.mjs CAMINHO_DO_REPOSITORIO DIRETORIO_DE_SAIDA`.

A coleta é estática e automatizada, acompanhada da observação pública descrita. Não equivale à leitura humana integral das 322 páginas nem a pentest ou validação de todos os fluxos. Para encerrar a validação geral será necessária evidência específica dos itens ainda pendentes.
