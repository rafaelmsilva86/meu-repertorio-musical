# Auditoria local de 31/12/2026

Versão publicada no GitHub Pages. As verificações locais e remotas estão separadas neste relatório. Os critérios originais estão em MATRIZ.md. Resultados reproduzíveis em tests.

## Base e destinos (10 a 15)
500 IDs, 500 pares de título e intérprete. Por categoria, 110 pagode e samba, 100 forró e piseiro, 85 sertanejo, 55 arrocha e brega, 55 MPB e acústico, 50 rock e pop nacional, 25 internacionais e 20 hits e festa. Pesquisa por artistas nas listagens do Vagalume e por títulos nos metadados públicos de resultados de vídeos. Cada registro guarda a referência de origem. Gêneros, épocas aproximadas e níveis são classificações editoriais, sem aferição da tessitura. 166 épocas não informadas. Ano exato e tonalidade não foram aferidos. Não houve revisão humana independente de todos os títulos.

|Destino|Diretos por metadados|Pesquisas|
|---|---:|---:|
|Letra|489|11|
|Música|450|50|
|Karaokê|299|201|
|Total|1.238|262|

1.500 endereços HTTPS distintos. Direto significa que o título e o artista foram associados a uma página de letra ou constavam nos metadados de busca. Para karaokê foram procurados indicadores como playback, instrumental ou karaokê. Essa triagem não certifica gravação oficial, presença de vídeo na página de letra, ausência de voz, região ou reprodução. As 262 pesquisas estão pendentes de URL direta. Não há diagnóstico de indisponibilidade permanente. Não foram baixados áudios nem incluídas letras. Usam-se iniciais no lugar de fotos sem licença confirmada.

## Execução local (01, 02, 04 a 09, 13 a 27)
Chromium headless em contexto móvel simulado. As seis áreas não excederam a largura do documento em 320, 360, 390, 412 e 1100 px. Inspeção visual local do painel, lista, modal e teclado. A seta externa não suportada pela fonte foi substituída por um ícone vetorial. Reexecução com fonte ampliada, verificação das combinações principais de contraste e ausência de exceções de página nos fluxos testados. Não constitui certificação WCAG integral.

O roteiro verificou cadastro, edição, exclusão, restauração, rejeição de URL de script, busca, filtros combinados, ordenação, vazio, duplicata, paginação, sorteio, favoritos, registro de prática, histórico, condição vocal, medidas, teclado, mudança de oitava, três temas, reabertura offline e persistência. Sem gravação de voz, sem telemetria e sem conteúdo musical incorporado. Frequência estimada com silêncio e senoides sintéticas. Sem teste acústico real. Sem teste físico do aparelho, atualização de produção ou instalação Android. A reabertura offline foi testada localmente. O teste remoto de reabertura ocorreu com conexão.

## GitHub (03, 28)
Repositório público exclusivo criado em [GitHub](https://github.com/rafaelmsilva86/meu-repertorio-musical). Testes locais repetidos no caminho de projeto. Publicação confirmada em [Meu Repertório Musical PRO](https://rafaelmsilva86.github.io/meu-repertorio-musical/). A implantação da versão c59c1c5 usou main na raiz. O GitHub indicou sucesso nas ações de build e deploy na [execução 52903451062](https://github.com/rafaelmsilva86/meu-repertorio-musical/actions/runs/52903451062). Os 21 arquivos foram conferidos contra a árvore local antes do envio.

### Teste em produção

- URL HTTPS aberta em Chrome. Tela inicial com 500 músicas, oito totais por categoria, pesquisa e atalhos. Recarregamento com as 500 faixas.
- Busca por Meu Vaqueiro encontrou Meu Vaqueiro, Meu Peão de Mastruz com Leite. Ficha exibiu pesquisa para letra e dois destinos diretos de YouTube. Conferidos os endereços exibidos, sem reprodução.
- Mapeamento visual aberto pela ficha. A tecla Fá 3 apresentou F3 e 174,6 Hz. O microfone não foi ativado.
- Nenhuma alteração em outros repositórios. Não houve contratação de serviço ou uso de ChatGPT Sites.

### Limites e continuidade

A PWA está publicada. Permanecem a avaliação de uso físico no Android, instalação, teste acústico e conferência contínua dos destinos externos. A base não inclui as medidas pessoais do usuário. Para instalar, cadastrar músicas ou transferir os dados consulte o [guia](README.md).
