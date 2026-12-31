# Análise Musical

[Abra o aplicativo](https://rafaelmsilva86.github.io/meu-repertorio-musical/#analise), cole um link público autorizado do YouTube e toque em **Analisar**. Na primeira vez, entre com a conta do proprietário no GitHub. O app retoma a análise automaticamente. A sessão vale por até 90 dias neste navegador. Para encerrar a sessão local, use **Sair neste aparelho**.

Para repetir um treino, abra o resultado salvo. Colar o mesmo vídeo abre os dados existentes no aparelho. **Analisar novamente** usa a cota e, em caso de sucesso, reinicia a lista de exercícios da música. O título vem dos metadados públicos do YouTube quando disponíveis.

## Privacidade e cota

O servidor envia o endereço do vídeo ao Gemini para estimar as exigências vocais. O aplicativo não baixa o áudio nem transcreve a melodia. O serviço gratuito pode usar dados para melhorar produtos. Use apenas vídeos autorizados e sem conteúdo confidencial. O microfone do afinador é processado no navegador.

O treino é gerado localmente. Sem evidência suficiente de canto, ele fica indisponível. As notas e a tonalidade são estimativas. Confira os dados antes de treinar e registre sua região confortável em Minha Voz. É possível inserir os dados manualmente.

## Administração

O Worker de produção usa o código em `integrations/gemini-worker.js` e os segredos criptografados GEMINI_API_KEY, GITHUB_CLIENT_SECRET e SESSION_KEY (32 bytes aleatórios em hexadecimal). A credencial estática antiga não é aceita. O OAuth usa PKCE, retorno para a raiz do app com barra final, sem escopos adicionais e com verificação do identificador numérico do proprietário. A sessão assinada do aplicativo fica separada do backup. O servidor descarta a credencial do GitHub após consultar o perfil. Trocar SESSION_KEY invalida as sessões de todos os aparelhos.

Mantenha Workers Free e o projeto Gemini sem faturamento. FREE_TIER_ONLY=true é uma trava administrativa e não verifica o faturamento no Google. O modelo principal é Gemini 3.8 Flash. Apenas em respostas 502, 503 ou 504 há uma segunda tentativa com Gemini 3.1 Flash Lite. Um erro 429 interrompe a consulta. Confira as [cotas atuais do projeto](https://aistudio.google.com/rate-limit).