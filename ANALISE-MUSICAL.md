# Análise Musical

Em **Análise Musical > Configurar IA**, use somente o token pessoal do aplicativo (64 caracteres). O servidor de produção já está definido no código. Não cole a chave do Google. A verificação da conexão consulta o Worker sem gastar a cota do Gemini. O token fica em memória durante a sessão, fora de backups e URLs. Em uma sessão conectada, guarde-o em seu gerenciador de senhas antes de fechar a página. Para revogar o acesso ou recuperar um token perdido, substitua ACCESS_TOKEN nos segredos do Worker por um novo valor aleatório de 32 bytes codificado como 64 dígitos hexadecimais minúsculos.

Adicione título e link de um vídeo público que você tenha autorização para analisar. Confirme a autorização e toque em Analisar. O serviço envia o link ao Gemini para descrever demandas vocais, sem baixar áudio, gerar letra ou transcrever a melodia. O serviço gratuito pode usar dados para melhoria de produtos. Não use conteúdo confidencial. A voz captada pelo afinador é processada no navegador.

Os resultados são estimativas. Confira os dados antes de usar o treino. Sem faixa vocal ou demandas identificadas pelo Gemini, a tela de treino avisa que os dados são insuficientes. Para sugestões de transposição, cadastre a região confortável em Minha Voz. O modo manual funciona sem a integração.

## Administração
O código de produção está em `integrations/gemini-worker.js`. Use o plano Workers Free. Configure GEMINI_API_KEY e ACCESS_TOKEN como segredos criptografados em produção. Configure FREE_TIER_ONLY=true somente depois de confirmar o plano gratuito do projeto no AI Studio. A variável não consulta faturamento. Mantenha o projeto sem faturamento e não ative recarga ou upgrade. O código não muda para plano pago quando a cota termina. Alterações nesse arquivo precisam de implantação separada no Worker.

Documentação [Gemini](https://aistudio.google.com/docs/video-understanding), [preços](https://aistudio.google.com/docs/pricing) e [segredos do Worker](https://developers.cloudflare.com/workers/configuration/secrets/).
