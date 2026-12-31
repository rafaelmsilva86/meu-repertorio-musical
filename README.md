# Meu Repertório Musical PRO

[Abrir o aplicativo](https://rafaelmsilva86.github.io/meu-repertorio-musical/) · [Auditoria](AUDITORIA.md) · [Matriz de requisitos](MATRIZ.md)

PWA estática em português, sem servidor de dados. No GitHub Pages use a raiz de main. Para testar localmente a partir da raiz, execute `python -m http.server 8312` e abra http://localhost:8312/. Não abra o index.html isolado pelo gerenciador de arquivos. Para uma versão sem servidor, use a cópia HTML avulsa entregue separadamente.

## Celular
No Chrome Android acesse o endereço HTTPS publicado, aguarde o carregamento e abra ⋮ → Adicionar à tela inicial → Instalar. Os nomes podem variar. Volte a abrir o aplicativo conectado antes do primeiro uso offline. Os três destinos externos precisam de internet.

Toque em **Escolher música** ou na lupa. Use a busca e os filtros. Abra uma ficha e toque em **Voltar** para recuperar a lista. O X fecha a janela inteira. Toque no disco para pausar ou retomar a rotação. O disco dá uma volta a cada 5,4 segundos. A preferência de redução de movimento do aplicativo ou do dispositivo impede o início automático. Toque no disco para iniciar o movimento manualmente.

O botão com a lua ativa o tema escuro. O sol ativa o tema branco. O aplicativo mantém o tema salvo no aparelho. Sem preferência salva, começa com o tema branco. O tema Conforto Visual também continua disponível em Preferências e backup.

Toque em +, digite música, artista e categoria e salve. É possível criar uma categoria digitando outro nome. Deixe os links em branco para gerar pesquisas. Use a ficha para editar, favoritar, configurar seu tom ou registrar prática. Em Voz, use C3 ou F#4 para as medidas. O detector compara uma voz isolada com a afinação de referência A4 = 440 Hz. A estabilidade é uma estimativa de curta duração.

## Dados
Em Preferências e backup, exporte o JSON antes de atualizar, reinstalar, trocar de aparelho ou apagar dados. Para transferir, abra a mesma seção no destino, selecione o arquivo e confirme a substituição. Não há conta ou sincronização. Guarde esse arquivo em privado. Dados em armazenamento local da mesma origem não equivalem a um cofre separado por pasta. Não publique backups no GitHub.

## Crescimento
A base tem cinco lotes. Mantenha IDs estáveis. Para ampliar a base distribuída acrescente registros aos lotes existentes, atualize a versão no sw.js a cada alteração. Em um novo lote, acrescente seu caminho em app.js e sw.js. Para alterações individuais use o formulário. Edições locais têm prioridade sobre a base distribuída.

## Testes
Em Linux com Python, Playwright e Chromium, inicie o servidor e rode `CHROMIUM=/caminho/do/chromium python tests/smoke.py`, `CHROMIUM=/caminho/do/chromium python tests/navigation.py http://127.0.0.1:8312/` e `python tests/contrast.py`. O teste usa um contexto descartável. Leia MATRIZ.md, AUDITORIA.md e PROGRESS.md para o estado e as limitações.
