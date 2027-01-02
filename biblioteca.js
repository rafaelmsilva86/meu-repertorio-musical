// Estudos originais. Os intervalos partem da base, em semitons. As durações usam pulsos.
window.Biblioteca=(vocal,library)=>{
 const items=[];
 const levels=['Iniciante','Básico','Intermediário','Avançado'];
 const needs=['Escolha uma nota fácil em volume de conversa.','Antes, repita uma nota confortável sem apertar.','Antes, ligue três notas com facilidade e afinação estável.','Pratique com orientação de professor e domine a versão leve da frase.'];
 function add(id,phase,category,skill,name,cue,level,bpm,notes,beats,units,why,how,listen,error,test,apply){
  if(Object.hasOwn(library,id))throw Error('Identificação repetida '+id);
  const it=vocal(id,phase,name,bpm,notes,beats,units,why,how,levels[level]);
  Object.assign(it,{category,skill,cue,need:needs[level],listen,error,test,apply,
   advance:level===3?'Mantenha a intensidade leve. Peça ao professor para avaliar a próxima etapa.':'Se conseguir duas vezes sem esforço, varie só um parâmetro. Experimente um semitom dentro da faixa fácil ou um pequeno aumento do andamento.'});
  items.push(it);library[id]=it;
 }
 const prep='Preparação e recuperação',air='Ar e coordenação',pitch='Precisão e escuta',reg='Fonação e registros',color='Ressonância e intensidade',speed='Articulação e mobilidade',song='Fraseado e interpretação';
 add('relax',0,prep,'Liberação de tensões','Mandíbula livre','articulation',0,60,[0,0,2,0],[1,2,1,2],'M MA M MA',
 'Soltar a mandíbula ao abrir a vogal.','Com os dentes separados faça M leve. Deixe a boca abrir um pouco no A.','Abertura pequena e fácil.','Empurrar o queixo para baixo.','O A saiu sem tranco?','Solte o maxilar antes da primeira palavra.');
 add('buzz',0,prep,'Aquecimento','Vibração curta','range',0,72,[0,2,0,4,2,0],[1,1,1,1,1,1],'VU',
 'Aquecer com pouca variação de altura.','Vibre os lábios acompanhando o piano. Use VU se a vibração parar.','Fluxo leve na volta à base.','Soprar forte para manter a vibração.','A última nota foi tão fácil quanto a primeira?','Experimente a entrada do verso com VU.');
 add('slideIn',0,prep,'Mobilidade inicial','Do som à sílaba','transition',1,64,[0,3,2,0],[2,1,1,2],'M MI MI M',
 'Preparar mudanças de altura com uma abertura pequena.','Comece em M. Deixe o I aparecer na subida e volte a fechar os lábios de leve.','Altura definida mesmo ao abrir.','Prender o som no nariz.','A transição ficou contínua?','Teste uma entrada que sobe perto do começo.');
 add('cool',0,prep,'Desaquecimento','Volta ao repouso','',0,54,[4,2,0,0],[1,1,2,2],'U U U M',
 'Voltar a uma emissão fácil ao terminar o estudo.','Use região média e direção descendente curta ou fixa. Faça uma ou duas voltas, reduza o volume e descanse.','Fala fácil após a pausa.','Buscar a nota mais grave.','Você encerrou com conforto?','Use depois de cantar, fora da preparação.');
 add('airStart',1,air,'Respiração','Entrada tranquila','sustain',0,60,[0,0],[2,3],'VU ZU',
 'Coordenar inspiração e início da frase.','Inspire sem encher ao máximo durante o acorde. Passe de VU a ZU sem puxar ar no meio.','Ar suficiente para o segundo som.','Elevar os ombros ou prender o ar.','O segundo som terminou estável?','Planeje a respiração na pausa anterior ao verso.');
 add('support',1,air,'Apoio','Pulso contínuo','rhythm',1,76,[0,0,0,2,0],[.5,.5,1,2,2],'ZI ZI ZI ZA ZA',
 'Distribuir o ar entre ataques curtos e vogais longas.','Deixe cada Z breve sobre fluxo regular. Alongue os dois A.','Mesma facilidade nas duas durações.','Dar um golpe abdominal por nota.','O último A manteve o volume?','Marque as sílabas curtas antes da nota longa.');
 add('even',1,air,'Sustentação','Nota de referência','sustain',0,62,[0],[4],'MU',
 'Manter altura e emissão em uma nota só.','Inicie com M curto. Faça U por quatro pulsos. Compare o final com o piano ou use o afinador com fones.','Centro estável sem rigidez.','Compensar o fim do ar apertando.','A altura se manteve no fim?','Sustente a vogal da última palavra.');
 add('endure',1,air,'Resistência','Dois arcos iguais','sustain',2,84,[0,2,4,2,0,2,4,2],[1,1,1,1,1,1,1,1],'NU',
 'Comparar a facilidade de duas células consecutivas.','Cante os quatro primeiros sons e repita com o mesmo volume. Faça pausa entre repetições. Pare ao primeiro sinal de fadiga.','Segunda metade tão leve quanto a primeira.','Insistir ao perder qualidade.','As duas células soaram parecidas?','Compare duas frases vizinhas do refrão.');
 add('release',1,air,'Controle do ar','Final no tempo','dynamics',1,66,[2,0,0],[1,3,1],'VI VA VU',
 'Encerrar a frase no pulso.','Alongue VA, reduza um pouco e solte o U no último tempo.','Final definido com ar de sobra.','Espremer o último som.','Você conseguiu encerrar junto com a tecla?','Decida onde terminar uma frase antes de respirar.');
 add('unison',2,pitch,'Afinação','Reentrada no uníssono','pitch',0,68,[0,0,0],[1,1,2],'MI MU MI',
 'Reencontrar a mesma altura com outra vogal.','Ouça a base e cante as três vogais no mesmo lugar. Confira a última entrada.','Timbre muda e a altura fica.','Descer junto com a mudança para U.','A terceira entrada coincidiu com a primeira?','Confira palavras repetidas sobre a mesma nota.');
 add('neighbor',2,pitch,'Semitom','Vizinho mais próximo','pitch',1,58,[0,1,0,2,0],[1,1,1,1,2],'NI',
 'Distinguir o passo de um semitom do passo de um tom.','Cante o primeiro retorno bem curto em distância. Abra um pouco mais o segundo intervalo.','Segunda subida maior que a primeira.','Deslizar entre as notas.','Você distinguiu os dois tamanhos?','Isole uma aproximação cromática.');
 add('thirds',2,pitch,'Terças','Terça menor ou maior','pitch',1,60,[0,3,0,4,0],[1,1,1,1,2],'LU',
 'Contrastar duas terças sobre a mesma base.','Volte ao início antes de subir um semitom a mais no segundo salto.','Dois destinos distintos.','Repetir a mesma terça.','As duas voltas ficaram afinadas?','Identifique qual salto abre a frase.');
 add('fourth',2,pitch,'Controle de saltos','Quarta de ida e volta','range',1,72,[0,5,0,2,5,0],[1,1,1,.5,.5,2],'NO',
 'Preparar o alvo de um salto sem arrastar a voz.','Imagine a nota alta antes de entrar. Volte direto e compare com a subida em dois passos.','Mesmo alvo nas duas tentativas.','Atacar a nota alta mais forte.','Acertou a quarta pelos dois caminhos?','Cante separadamente a entrada aguda do refrão.');
 add('sixth',3,pitch,'Amplitude vocal','Sexta com retorno','range',2,62,[0,4,9,7,4,0],[1,1,1,1,1,2],'NU',
 'Explorar uma sexta maior dentro de uma região conhecida.','Verifique antes a nota de cima. Use o arpejo e volte com pouco volume.','Agudo livre e breve.','Esticar o pescoço para alcançar.','Foi possível chegar e voltar sem apertar?','Confira o ponto mais alto em uma tonalidade confortável.');
 add('recall',2,pitch,'Memória melódica','Resposta quebrada','agility',1,66,[2,4,0,2,5,4],[1,.5,.5,1,1,2],'DA',
 'Memorizar duas células com finais diferentes.','Em Melodia e afinação, escute em grupos de três notas. Repita de memória.','Segunda célula termina mais alta.','Copiar o primeiro final.','Você manteve a ordem sem a guia?','Divida uma passagem longa em dois motivos.');
 add('onset',2,reg,'Início da fonação','Vogal sem golpe','articulation',0,60,[0,0,2,2],[1,2,1,2],'MA A MA A',
 'Explorar a coordenação do início da voz associada ao fechamento glótico.','Alterne MA e A com início leve. Observe o som sem tentar controlar as pregas vocais.','Início claro e fácil.','Golpear a vogal ou soprar em excesso.','O A sozinho começou com facilidade? A escuta não mede fechamento.','Aplique a palavras que começam por vogal.');
 add('speech',2,reg,'Voz de peito','Da fala à nota','projection',1,76,[0,2,2,0],[1,.5,.5,2],'BOM DIA DIA BOM',
 'Levar a clareza da fala para a região média confortável.','Fale as sílabas antes de cantar. Preserve o tom conversado e o volume moderado.','Som presente sem peso.','Levar a voz pesada ao agudo.','Conseguiu voltar a falar com facilidade?','Dê naturalidade a um verso narrativo.');
 add('light',3,reg,'Voz de cabeça','Descida em U','transition',1,60,[5,4,2,0],[2,1,1,2],'U',
 'Explorar uma cor leve em descida.','Comece em uma altura fácil para U suave e desça ligado. Use uma base menor se apertar.','Som leve sem escape excessivo.','Subir o queixo ou escurecer à força.','A descida permaneceu leve?','Teste uma frase aguda e delicada.');
 add('airy',3,reg,'Falsete','Contraste delicado','',2,58,[4,2,4,0],[1,1,1,2],'HU',
 'Experimentar uma emissão leve de falsete quando já disponível.','Cante com pouco volume. Na volta compare com seu U habitual. Pule se precisar empurrar ar.','Mudança de cor com facilidade.','Forçar escape de ar.','A mudança foi voluntária e confortável?','Use como contraste opcional no final da frase.');
 add('mix',3,reg,'Voz mista','Peso gradual','transition',2,66,[0,2,4,5,7,5,2,0],[1,.5,.5,1,1,1,1,1],'ME MU',
 'Coordenar leveza e clareza ao mudar de região.','Alivie o peso aos poucos na subida. Preserve a clareza do M na volta.','Intensidade parecida entre as notas.','Sustentar peso de fala até o topo.','O timbre se ajustou sem salto brusco?','Teste a ligação do verso com o refrão.');
 add('bridge',3,reg,'Passagem vocal','Travessia curta','transition',1,64,[0,2,3,5,3,2,0],[1,1,1,1,1,1,1],'VU',
 'Observar a troca de região em passos pequenos.','Use uma base próxima à passagem conhecida, se confortável. Deixe a cor mudar.','Transição sem pressão adicional.','Mascarar toda mudança com volume.','Subiu e voltou com o mesmo esforço leve?','Experimente a ligação mais instável em VU.');
 add('oct',3,reg,'Extensão','Oitava em etapas','range',3,68,[0,4,7,12,7,4,0],[1,1,1,1,1,1,2],'LU',
 'Coordenar dois extremos já confortáveis.','Só use se a oitava inteira for fácil. Faça uma volta suave, pare e reavalie.','Chegada curta sem esforço.','Tratar o extremo como meta.','A volta ficou tão fácil quanto a subida?','Isole um salto amplo antes de cantar com letra.');
 add('center',3,reg,'Tessitura','Voltas ao centro','sustain',1,78,[2,4,2,0,2,5,2],[1,.5,1,.5,1,1,2],'NE',
 'Sustentar uma região frequente com pequenas excursões.','Use base fixa. Ouça o centro repetido e observe o conforto após cada retorno.','Som regular no centro.','Confundir uma nota alcançável com região confortável.','O centro continuou fácil?','Compare com a região mais repetida da música.');
 add('ring',2,color,'Ressonância','Do M à vogal','projection',0,68,[0,2,4,4,2],[1,1,1,2,2],'M M M MO MO',
 'Preservar clareza na abertura da vogal.','Comece com lábios soltos. Passe ao O enquanto a nota se repete.','A vogal ganha espaço sem perder definição.','Apertar os lábios ou buscar vibração à força.','A abertura manteve a nota?','Abra a primeira vogal importante do verso.');
 add('shade',3,color,'Timbre','Clarear e arredondar','dynamics',1,60,[0,0,0,0,0],[1,1,1,1,2],'I Ê A Ô U',
 'Distinguir mudança de cor de mudança de altura.','Sustente a base e troque as vogais sem acentos. Compare o brilho das extremas.','Contraste de cor em uma altura.','Prender a língua no U.','Foi possível variar a cor sem aumentar o volume?','Escolha a cor de uma palavra sustentada.');
 add('carry',3,color,'Projeção','Palavra à distância','projection',1,70,[0,4,2,4,0],[1,1,1,1,2],'VE JA VE JA VEM',
 'Dar presença à palavra pela nitidez.','Imagine alguém do outro lado da sala. Dê espaço à vogal sem elevar o volume.','Texto compreensível.','Gritar ou endurecer a mandíbula.','As duas palavras soaram igualmente claras?','Teste em um trecho com acompanhamento baixo.');
 add('edge',3,color,'Twang','Brilho discreto','projection',2,80,[0,2,4,2,2,0],[.5,.5,1,1,1,2],'NEI NEI NEI NA NA NA',
 'Experimentar brilho leve sem elevar a intensidade.','Diga NEI de forma brincalhona. Guarde só um pouco dessa cor no A.','Brilho opcional que pode ser desfeito.','Apertar a garganta para nasalizar.','Você consegue retirar o brilho sem mudar a nota?','Destaque uma sílaba do refrão.');
 add('beltPrep',3,color,'Preparação para belting','Acento falado','',3,74,[0,2,4,4,2],[1,1,.5,.5,2],'EI EI VEM VEM VEM',
 'Estudar a clareza do acento antes de abordar o belting.','Mantenha a base na região de fala. Dê intenção às notas curtas em volume de conversa. Estude belting pleno apenas com professor.','Acento rítmico sem aumento de pressão.','Tentar reproduzir o volume do cantor.','A intenção apareceu mesmo com som leve?','Teste o acento principal em região média.');
 add('power',3,color,'Potência coordenada','Presença e recuo','projection',2,70,[0,4,5,4,0,0],[1,1,1,1,1,1],'VA VE VI VO VA VA',
 'Coordenar articulação e intensidade moderada com retorno suave.','Ganhe um pouco de presença na terceira nota e reduza antes de descer.','Reserva para o final.','Usar máxima intensidade ou travar o tronco.','O último VA voltou ao volume inicial?','Destaque o centro da frase.');
 add('swell',3,color,'Dinâmica','Crescer sem subir','dynamics',2,60,[0],[6],'O',
 'Variar intensidade sem variar altura.','Em seis pulsos, comece suave, cresça pouco até o terceiro e volte. Interrompa se faltar ar.','Altura constante em volume variável.','Subir a afinação ao crescer.','O início e o fim têm a mesma altura?','Modele uma vogal longa do refrão.');
 add('tongue',2,speed,'Dicção','Ponta de língua','articulation',1,78,[0,0,2,2,4,2,0],[.5,.5,.5,.5,1,1,2],'DA TA LA DA TA LA DA',
 'Separar movimentos da língua e da mandíbula.','Use D, T e L curtos, com a mandíbula tranquila.','Vogal clara entre consoantes.','Mover o queixo em cada ataque.','É possível identificar os três sons?','Fale devagar um trecho de dicção difícil.');
 add('velar',4,speed,'Articulação','Alternância de consoantes','articulation',1,72,[0,2,0,4,2,0],[.5,.5,1,.5,.5,2],'PA TA CA BA DA GA',
 'Alternar lábios e língua sem atrasar vogais.','Fale cada grupo de três. Depois cante os dois preservando as durações.','Consoantes breves e distintas.','Endurecer a base da língua no CA.','O segundo grupo chegou no pulso?','Retome o texto depois de marcar só as consoantes.');
 add('triplet',2,speed,'Agilidade em tercinas','Três por pulso','agility',2,60,[0,2,4,2,4,5,4,2,0],[1/3,1/3,1/3,1/3,1/3,1/3,1,1,2],'LI',
 'Coordenar três notas regulares por pulso.','Ative a batida. Divida os dois primeiros pulsos em três partes iguais e depois alongue.','Duas entradas fortes nos pulsos.','Acelerar a terceira nota.','As primeiras seis notas cabem em dois pulsos?','Separe uma divisão rápida em grupos de três.');
 add('leaps',3,speed,'Flexibilidade','Terças intercaladas','agility',2,72,[0,4,2,5,4,7,5,4,2,0],[.5,.5,.5,.5,.5,.5,1,1,1,1],'LU',
 'Inverter a direção rapidamente sem perder precisão.','Ouça em pares. Suba por terça e recue um grau entre pares.','Trocas limpas e leves.','Escorregar no recuo.','As três terças ficaram distintas?','Treine enfeites em pares lentos.');
 add('sync',2,speed,'Ritmo','Atravessar o pulso','rhythm',1,80,[0,2,4,2,0],[.5,1,.5,1,1],'TA DA TA DA DA',
 'Sustentar uma entrada fora do tempo forte.','Ligue a batida. Alongue a segunda sílaba por cima do pulso seguinte.','O pulso segue sob a nota longa.','Reatacar DA junto da batida.','Terminou junto com o quarto pulso?','Marque uma síncope com palmas antes da letra.');
 add('legato',4,song,'Fraseado','Linha sem cortes','sustain',1,64,[0,2,5,4,2,0],[1,1,2,.5,.5,2],'LA',
 'Unir vogais sobre uma linha longa.','Toque a língua de leve no L e sustente o A até a sílaba seguinte.','Continuidade entre sons.','Separar as notas com golpes.','A frase saiu inteira com folga?','Troque LA pelas vogais reais e recoloque as consoantes.');
 add('accent',4,song,'Prosódia','Sílabas fortes','rhythm',1,76,[0,2,4,4,2,0],[.5,.5,2,.5,.5,2],'CA MI NHAR DE VA GAR',
 'Alinhar a sílaba tônica ao ritmo.','Fale as palavras. Alongue NHAR e GAR sem acentuar as sílabas fracas.','Acento natural da fala.','Dar o mesmo peso a todas as sílabas.','O texto ainda soa natural?','Marque a palavra de apoio no verso.');
 add('dialog',4,song,'Interpretação','Pergunta e resposta','dynamics',1,64,[0,2,5,4,2,0],[.5,.5,2,.5,.5,2],'VO CÊ VEM EU JÁ VOU',
 'Comunicar duas intenções no mesmo pulso.','Cante a subida com curiosidade e a resposta com calma. Repita invertendo as intenções.','Diferença expressiva mesmo com pouco volume.','Exagerar os agudos para soar expressivo.','Um ouvinte distinguiria as intenções?','Escolha uma intenção diferente para cada verso.');
 add('contrast',4,song,'Musicalidade','Ligado e destacado','agility',2,74,[0,2,4,2,0,2,4,2],[.5,.5,1,1,.5,.5,1,1],'LA LA LA LA DA DA DA DA',
 'Alternar ligação e acentos mantendo o pulso.','Ligue os quatro LA. Deixe os DA mais curtos sem prender a garganta.','Dois desenhos iguais com articulações distintas.','Apressar o grupo curto.','O segundo grupo ocupou o mesmo tempo?','Escolha quais palavras ligar na frase rápida.');
 add('handoff',4,song,'Transferência de registro','Da vogal à palavra','transition',2,68,[0,4,5,4,0,4,5,4],[1,1,1,1,1,1,1,1],'U U U U O SOL VOL TA',
 'Manter uma mudança de região fácil ao acrescentar texto.','Cante o primeiro grupo ligado. Preserve a leveza ao introduzir as quatro sílabas.','Mesmo conforto com e sem consoantes.','Reforçar a nota alta da palavra.','O segundo topo foi tão fácil quanto o primeiro?','Troque o texto de estudo pelas palavras do trecho.');
 return items;
};
