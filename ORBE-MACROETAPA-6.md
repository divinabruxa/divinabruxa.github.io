# A Verdade da Orbe — Macroetapa 6 de 8

29/11/2026. Base: main 7d0a8b6, já contendo a etapa 5. Implementação local no ramo work/verdade-da-orbe-etapa-6. Esta entrega não foi publicada no GitHub pela assistente.

## Resultado

Biblioteca, Escola, Diário e memória agora se conectam por ações explícitas. Uma carta ampliada oferece “Estudar na Escola”, que abre o módulo correspondente aos Maiores, à Corte ou ao naipe, e “Refletir no Diário”, que prepara um rascunho. A gravação no arquivo do Diário exige tocar em “Guardar no Diário”. Um rascunho existente nunca é substituído por essa preparação: a pessoa recebe aviso para guardá-lo ou abrir uma nova página antes.

O Diário ganhou “Memória das consultas”. Ele reúne as oito últimas tiragens completas arquivadas, até oito sequências do Tarot Livre e até oito registros diários para exibição. A lista apresenta cartas, pergunta registrada, essência, consulta completa e aprofundamentos, incluindo os capítulos da Cruz Celta e da Mesa Real. O conteúdo extenso só é inserido no documento quando a consulta é aberta. Os registros diários anteriores continuam armazenados; o limite de oito refere-se à sua exibição.

O arquivo de tiragens usa o compositor existente. Modalidade, cartas em ordem, pergunta e semente identificam a consulta. As quinze modalidades foram exercitadas: reler e recarregar reutilizam o texto preservado, sem chamar novamente o gerador. Uma tiragem parcial continua oferecendo leitura do que já foi revelado, mas não entra no arquivo de consultas completas. Nenhuma carta foi sorteada novamente para criar o histórico.

## Separação por perfil

Diário, rascunhos, conversa da Whit, preferências pessoais da Whit, progresso, Carta do Dia, mesas e leituras usam uma fachada de armazenamento local compartilhada pelos controladores ativos. Há três estados: identidade em confirmação, visitante e conta identificada pelo servidor. Enquanto a identidade está em confirmação, os mundos com dados pessoais ficam recolhidos para interação. O UUID da conta define um espaço local; e-mail, senha e tokens não fazem parte do nome das chaves de memória.

O início da página verifica a sessão restaurada no serviço de autenticação existente. A saída recolhe os dados da conta imediatamente, antes de esperar a chamada de logout terminar. Troca de perfil recria os caches de sessões, limpa campos e narrativas visíveis, fecha o diálogo de carta, recarrega Diário e Escola e cancela a resposta pendente da Whit. Também invalida pedidos anteriores de autorização Premium. O sorteio e o verificador de acesso Premium foram preservados.

Respostas atrasadas de restauração ou atualização de token não podem reabrir uma conta depois da saída ou vencer um login posterior. Uma tentativa de mudar de conta descarta a sessão anterior do cliente. O retorno do foco à janela permite revalidar a sessão, sem duplicar uma restauração em andamento. Eventos de armazenamento entre abas recarregam as vistas; isso não é uma promessa de sincronização entre dispositivos.

A conversa ganhou um aviso persistente sobre salvamento local. Diário, Escola, sequências e tiragens também informam falhas de persistência nos caminhos tratados. O Diário mantém o texto quando não consegue salvar; repetir a tentativa atualiza o mesmo registro temporário, evitando duplicação.

## Preservação dos dados antigos

Os dados globais anteriores são lidos apenas no espaço de visitante. Entrar em uma conta não transfere esses dados automaticamente. No painel do Diário, uma conta pode escolher copiar os registros do visitante. A cópia conserva os originais e não substitui chaves já existentes na conta. O relatório de conflitos representa conjuntos de dados armazenados, não a quantidade de páginas individuais dentro do Diário. Não há fusão automática de dois Diários.

Remover um rascunho mantém uma marca de remoção para impedir que a cópia antiga reapareça na leitura de compatibilidade. A função de apagar memória remove somente o perfil atual; no caso do visitante, remove também suas chaves antigas. Há confirmação em dois toques e aviso de falhas. Apagar um perfil não altera os registros dos outros nem os dados de autenticação.

## Exportação e limites de privacidade

A exportação reúne somente as categorias pessoais permitidas do perfil atual. Ela exclui a sessão de autenticação, tokens e chaves não relacionadas. O arquivo JSON contém texto pessoal sem criptografia: deve ser guardado com cuidado. É uma cópia legível; restauração de arquivo externo não foi implementada nesta etapa.

Esta entrega oferece separação funcional de perfis no mesmo navegador. Não oferece criptografia, cofre com senha, proteção contra outra pessoa com acesso ao navegador ou contra scripts executados na mesma origem. Também não implementa sincronização em nuvem, valida políticas de banco de dados/RLS, certifica conformidade legal ou impede que o navegador restaure uma sessão de aba. A interface informa esses limites. Em aparelho compartilhado, é preciso exportar e apagar a memória local quando apropriado, além de sair da conta.

A autenticação usa o serviço já configurado no site; nenhum backend, tabela, permissão ou cobrança foi alterado. As leituras permanecem simbólicas, sem alegar conhecimento de fatos privados ou resultados sobrenaturais.

## Evidências

- 30 testes novos da etapa: todos aprovados. Exercitam isolamento A/B/visitante, legado, cópia com conflito, exportação, apagamento por escopo, quota, dados inválidos, rascunhos, Escola, resposta pendente da Whit e corridas de autenticação.
- Suíte da Whit: 197 testes aprovados, zero falhas.
- Suíte geral: 260 testes, 256 aprovados e quatro falhas herdadas. A base foi novamente executada: 230 testes, 226 aprovados e os mesmos quatro nomes de falha. Não foram alterados os testes antigos para esconder problemas.
- 175 cenários comparados com a etapa 5: 78 Cartas do Dia, 78 leituras da Biblioteca, quinze modalidades e quatro tamanhos de sequência. Títulos, essências, histórias, conselhos, aprofundamentos e capítulos comparados permaneceram iguais.
- Dez arquivos JS/MJS entregues passaram na verificação sintática. git diff --check passou. Os cinquenta recursos do núcleo offline apontam para arquivos existentes.
- Dezessete arquivos essenciais permanecem idênticos em bytes, incluindo Orbe, universo, estilos globais, rotas, cartas, sorteio, verificador Premium e os núcleos narrativos. O manifesto e o JSON registram seus hashes.
- O teste de volume arquivou e recarregou oito Mesas Reais integralmente. O JSON lógico ocupou 1.975.684 bytes; o maior texto completo dessa amostra teve 11.945 caracteres. A quota efetiva varia por navegador; falhas precisam continuar sendo tratadas.

As quatro falhas gerais referem-se ao tratamento literal de fragmento em caminho local, regex exata do manifesto com URL versionada, expectativa fixa de 320 páginas diante de 322 e parâmetro de versão em nome de ícone. A suíte geral ainda não está totalmente aprovada. Essas verificações seguem para a validação tecnológica das próximas etapas.

## Interface e continuidade

A prévia Chrome confirmou carta da Biblioteca → módulo dos Maiores na Escola → rascunho no Diário; proteção de rascunho existente; abertura de uma Cruz Celta arquivada com capítulos e consulta completa de 10.777 caracteres; salvamento explícito da reflexão; persistência do rascunho após recarregar; conversa nova da Whit e aviso de memória local; e retorno à Home com a Orbe preservada. Detalhes estão em ORBE-ETAPA6-VERIFICACAO-INTERFACE.md.

A autenticação foi testada com respostas simuladas em testes locais, sem usar credenciais reais. Não houve certificação de login/cadastro/recuperação em produção, conta Premium real, iPhone/Safari real, VoiceOver, instalação PWA ou modo avião. Nenhum desses fluxos deve ser descrito como validado nesta entrega.

O pacote contém doze arquivos de implementação/teste na raiz e documentação individual. Os controladores antigos em worlds/account.js e worlds/journal.js permanecem no repositório, preservados; os imports ativos apontam para os novos arquivos na raiz. Siga ORBE-INSTALAR-ETAPA6.txt e mantenha uma cópia antes de substituir.

A próxima é a Macroetapa 7 de 8: experiência visual, tecnologia e segurança, com prioridade para Orbe, menu, leitura completa e iPhone. Depois vem a Macroetapa 8: validação geral, otimização e lançamento. O plano continua com oito macroetapas, uma entrega por vez.
