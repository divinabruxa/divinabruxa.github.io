# Memória local — comportamento verificável

| Situação | Comportamento |
| --- | --- |
| Visitante com registros antigos | Lê o legado; grava novas versões no espaço de visitante. |
| Entrar na conta A | Exibe só o espaço local de A após identificar a conta. |
| Sair de A | Recolhe suas vistas imediatamente; seus dados continuam armazenados. |
| Entrar em B | Não copia A nem o visitante automaticamente. |
| Copiar visitante para A | Copia apenas chaves ausentes, mantém conflitos e os originais. |
| Preparar reflexão | Cria rascunho; não arquiva automaticamente. Preserva rascunho já aberto. |
| Tiragem completa | Arquiva texto, ordem das cartas, pergunta, semente e capítulos. |
| Tiragem parcial | Mantém leitura parcial na mesa; não a arquiva como consulta completa. |
| Reabrir consulta | Recupera a leitura preservada, sem novo sorteio. |
| Exportar memória | Baixa JSON das categorias permitidas do perfil; não inclui sessão/tokens. |
| Apagar memória | Exige segundo toque e remove somente o perfil escolhido na interface. |
| Falha de quota | Mantém o que for possível nesta aba e informa que não persistiu. |

A separação é local e funcional. UUID e namespace não são uma barreira criptográfica. Quem tiver acesso ao navegador ou executar código na mesma origem poderá inspecionar registros locais. Dados do visitante não têm senha. Não foi implementada sincronização em nuvem ou restauração automática de um JSON exportado. Fechar uma aba não apaga a memória persistente; navegadores podem restaurar sessões de aba. Em aparelho compartilhado, sair da conta e apagar memória são ações diferentes.

Uma exclusão com falha não deve ser tratada como concluída. Um arquivo exportado já baixado, uma cópia externa e dados de outro navegador não são apagados por esta interface. Outra aba pode manter uma cópia em memória até receber atualização/recarregar. Não há autenticação de integridade dos textos arquivados: a leitura guardada não constitui prova de fatos ou de uma previsão.

A lista exibe até oito registros diários, oito sequências e oito tiragens. Dias anteriores continuam no armazenamento até remoção, limite do navegador ou limpeza. A quota e a política de descarte do navegador podem afetar retenção. Exporte cópias de registros importantes.
