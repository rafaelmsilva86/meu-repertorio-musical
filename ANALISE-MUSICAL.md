# Análise Musical – integração opcional
O módulo local funciona sem API: cadastre um link público (não é baixado), informe dados estimados manualmente e gere uma preparação original por regras, marque conclusões e registre o conforto. As referências de notas e o detector de afinação processam apenas a sua voz, no navegador. Use as medidas de conforto cadastradas em Minha Voz. Use fones e não force a emissão. O afinador não diagnostica técnica vocal.

## Ativar análise automática sem custo adicional
1. Abra https://aistudio.google.com/apikey e crie uma chave em um projeto elegível **Free tier**, sem vincular faturamento. Confira a disponibilidade do modelo em https://aistudio.google.com/rate-limit. Não ative créditos, cobrança ou recarga automática.
2. No Cloudflare Workers, crie um Worker no plano Free e utilize o conteúdo de `integrations/gemini-worker.js` como código do Worker. Não é necessário mudar o GitHub Pages.
3. Configure as variáveis privadas: `GEMINI_API_KEY` com a chave, `ACCESS_TOKEN` com um token aleatório de pelo menos 24 caracteres e `FREE_TIER_ONLY` com o valor literal `true` somente depois de verificar que a conta Gemini é gratuita. O marcador não consulta o faturamento; a ausência de plano pago deve ser confirmada e mantida pelo titular. Não grave segredos em repositório, URL, ou histórico de chat.
4. Publique o Worker. No módulo Análise Musical, abra **Configurar IA**, informe a URL HTTPS do Worker e o token privado. O token permanece apenas na memória da sessão; a chave Gemini fica exclusivamente no servidor. O servidor restringe a origem ao GitHub Pages deste repositório e exige autenticação.
5. Adicione um vídeo público cujo uso para análise esteja autorizado e confirme a autorização. O Worker usa a API oficial de entrada por URL do Gemini; não baixa ou separa áudio, não gera transcrição, partitura ou melodia. Valide o resultado como estimativa. Erros de quota, autorização, formato e conectividade não produzem resultados fictícios.
6. O servidor foi preparado, mas a análise real requer a chave e um Worker publicados pelo titular. Em caso de quota, não há mudança automática para plano pago.

Documentação: https://aistudio.google.com/docs/video-understanding ; https://aistudio.google.com/docs/pricing ; https://developers.cloudflare.com/workers/configuration/secrets/
