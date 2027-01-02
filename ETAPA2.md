# Estudo vocal • etapa 2

Ponto de recuperação do código em 874c78c9a22942a34e8d4af5d4ab2d364c80576b. Os dados pessoais continuam no aparelho. O GitHub não guarda esse histórico.

## Levantamento por famílias

Inventário externo de 2.999 cartões distintos em 30 categorias. Foram abertas 30 fichas, uma por categoria. O comando de reprodução mudou de estado nas 30. Em nove houve também conferência da volta ao estado inicial ao pausar. Amostragem funcional, sem validação acústica integral nem extrapolação às outras 2.969 fichas. Foram observados ajustes de velocidade, retorno de altura, sílabas, acompanhamento, estudo por níveis, favoritos e acesso recente. Este registro não contém materiais das aulas.

A amostra cobriu aquecimento, afinação, percepção, coordenação, respiração, apoio, fluxo, alcance, agilidade, ressonância, projeção, dicção, articulação, sustentação, intensidade, vibrato, melismas, glissandos, apogiaturas, ornamentos, transições, passagem, belting, mistura, registros, flexibilidade, dinâmica, intervalos, agilidade avançada e integração de registros.

Foram abertas parcialmente as ferramentas de perfil, precisão de nota, duração do sopro, preparação rápida e repertório. Sem captura vocal nem envio de análise. A ferramenta visual de registros falhou em duas tentativas. Acompanhamento e histórico foram observados, sem localizar ação explícita para inserir progresso. A implementação segue requisitos próprios.

## Biblioteca

Base de 15 estudos e 16 variações de ornamentação preservada. A base já contemplava escalas, saltos, emissão ligada, articulação, ritmo e ornamentação. Faltavam alternativas específicas para recuperação, fonação, ajustes de registro, percepção intervalar, resistência e fraseado. biblioteca.js registra 40 estudos originais no cadastro existente. O trabalho de projeção e de registros é exploratório. Uma nota captada não diagnostica mecanismo laríngeo.

Primeira verificação com Node para sintaxe, identidade, durações e integridade dos padrões. Próxima atividade prevista nesta etapa é integrar os estudos ao player e ao diário.

## Integração v19.0

- analysis.js reutiliza o player, a afinação, a rota de cinco fases e as recomendações. A guia aproxima núcleos vocálicos e algumas consoantes. As sílabas completas permanecem escritas. Direção, região, memória, tempo de guia, escuta relativa de notas e intervalos, preparação rápida de 5, 10 ou 15 minutos e busca ficam na área existente.
- A duração contínua próxima do alvo considera leituras consecutivas do afinador. Pode captar som ambiente. O controle de S mede apenas o tempo marcado pela pessoa. O aplicativo não diagnostica fluxo pulmonar. Exercícios com pressão, fadiga ou desconforto devem ser interrompidos.
- app.js e rotina.js guardam a passagem informada e limites confirmados. diary.js permite adicionar, confirmar e corrigir progresso. Separa metas, relatos, evidência pessoal e leituras automáticas. Mantém os grupos das sessões e os favoritos de estudos separados das músicas. A versão de análise acústica permanece 18.2.
- index.html, style.css e sw.js carregam a biblioteca, permitem quebra de linhas e renovam o cache sem trocar a chave de armazenamento. A biblioteca e as ferramentas locais não chamam serviços pagos.
- Alto benefício e baixo risco com os recursos disponíveis justificaram atalhos de filtro, favoritos, duração, memória, revisão de registros e cronômetro. Um segundo repertório, outro mapa ou outra preparação duplicariam funções. Sincronização entre contas, playlists compartilhadas e geração de acompanhamento exigiriam outras permissões e testes. Ficam de fora.

## Verificação

Execute cada arquivo tests/*.cjs com Node na raiz do projeto. tests/integracao.cjs usa dados fictícios, relógio e navegador simulados. tests/vocalizes.cjs mede amostras do sintetizador. tests/cache.cjs simula a instalação, a interrupção e a atualização. tests/telas.html permite inspeção manual em 320, 360, 393 e 768 px no navegador. Use um perfil de testes caso vá registrar práticas.

Os testes identificaram uma incompatibilidade com o simulador da interface do afinador e um empate de prioridade para a passagem conhecida. Ambos foram corrigidos. As verificações não substituem teste no Moto G32 físico, escuta de um professor, microfone físico ou validação de rede com os serviços externos.

Resultado antes da publicação: as dez suítes passaram. Foram exercitadas 71 guias em ambiente simulado, 8 demandas de preparação, 3 tempos de preparação rápida, preservação de registros fictícios e catálogo de 500 músicas. Nas 1.872 notas de guia sintetizada dos 55 estudos sem o bloco de ornamentação, o desvio máximo observado ficou abaixo de 0,19 cent. Os 16 estudos de ornamentação passaram pelo player simulado, fora dessa medição. A próxima verificação é abrir a versão publicada em larguras pequenas e, quando disponível, no aparelho físico.

## Validação no GitHub Pages

A publicação 627a0ea carregou os 71 exercícios após reabrir a página. A biblioteca e os resultados de busca foram conferidos em larguras de 320, 360, 393 e 768 px sem excesso horizontal da página. Em 360 px, foram verificados avanço do relógio, indicação de nota e sílaba, pausa, transposição, direção descendente, alteração de 64 para 72 BPM e retorno ao filtro. No navegador, a reprodução interrompida não foi contada como canto. Foi conferido o formulário Adicionar progresso sem inserir prática fictícia e a alternância de tema foi revertida.

A correção 19.0.1 ajusta a concordância quando a busca retorna um estudo. Próximo teste de campo sugerido em Moto G32 com e sem fones. A entrada de áudio real, o serviço remoto de análise e o aparelho físico continuam fora desta verificação.
