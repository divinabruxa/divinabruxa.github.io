# Pendências reais antes do lançamento

**Estado da entrega:** validação técnica aprovada; lançamento não executado. Este roteiro não registra aprovação de testes físicos.

| Verificação | Estado nesta entrega | Evidência necessária |
| --- | --- | --- |
| Suíte automatizada | 302/302 aprovados | Saída integral em ORBE-ETAPA8-VALIDACAO.json e log geral. |
| Código, imports, páginas e cache | Aprovados no ambiente local | Inventário, recursos e hashes nos relatórios. |
| iPhone/Safari real | Não exercitado | Modelo, iOS, rotas e resultado de cada caso do roteiro da etapa 7. |
| VoiceOver e teclado virtual | Não exercitados | Ordem de foco, leitura, edição e fechamento no aparelho. |
| PWA instalado/atualizado | Não exercitado fisicamente | Confirmar versão nova, inicialização e retorno após fechar/bloquear. |
| Modo avião e retorno de rede | Worker simulado; aparelho pendente | Abrir depois da preparação completa, conferir imagens e textos visitados; registrar limites de recursos não visitados. |
| Conta e Premium reais | Testes locais com mocks; fluxo real pendente | Conta de teste, saída, troca de perfil, acesso legítimo, restauração e estado da autorização. |
| Publicação no GitHub Pages | Não realizada pela assistente nesta etapa | Após enviar os arquivos, aguardar publicação e conferir o domínio real. |

Use ORBE-ETAPA7-VALIDAR-NO-IPHONE.md para os passos detalhados. Os resultados devem ser registrados como aprovado, reprovado ou não exercitado; uma pendência não vira aprovação por silêncio. Se aparecer um defeito, anote rota, passos e versão antes de corrigir.

O indicador readyToLaunch:false do relatório significa ausência dessas evidências reais. O comando local termina com código zero quando suas verificações técnicas passam; esse código não é uma aprovação do lançamento e não publica o site.

Não limpe os dados do navegador para forçar uma atualização: isso pode apagar o Diário. Atualize com rede disponível e confirme a nova versão. A recuperação offline do núcleo não promete que as 78 imagens das cartas ou páginas não visitadas estejam disponíveis. Exporte registros importantes e mantenha os limites da memória local claros para quem usa o site.
