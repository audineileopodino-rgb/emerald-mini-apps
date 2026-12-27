# Data Plan

No external data sources: the artifact is populated by user input and its own actions. If that changes, finalize the plan again with a `data_plan` object carrying the `markdown` body.

## Narração das aulas (áudio)

Os roteiros das aulas (mini apps e treinamento resumido) vivem em
`client/src/lessons.ts`, divididos em trechos reutilizáveis. Cada trecho foi
gravado como MP3 real com a ferramenta de fala incluída (voz pt-BR padrão do
usuário, velocidade 105) e re-encodado para mono 48 kbps. Os trechos vivem
colados nos arquivos sprite de `client/src/assets/audio/` (ver "Sprites de
áudio" abaixo); `client/src/audio-manifest.ts` mapeia trecho → sprite,
posição/tamanho em bytes e duração real. O player fatia os trechos da aula
dos sprites e cola num MP3 único em tempo de execução (trechos já sem
ID3 + frame Info; todos mono 48 kbps/22050 Hz) e toca esse arquivo só
num elemento `<audio>`, com legenda sincronizada pelos tempos acumulados —
trocar de trecho a cada 3–5 s pausava no navegador do dono. Se montar o
arquivo único falhar, cai para trecho a trecho com retomada automática.
Sem depender da voz do aparelho (speechSynthesis não saía no notebook do
dono). Se um roteiro mudar, regerar os trechos afetados e o manifesto
antes de publicar.

## Cenas ilustradas do player (27 dez 2026)

Durante a reprodução, a capa do player vira a cena da narração: ícone
grande original (Lucide, disco esmeralda com anéis dourados), título da
cena e 2–3 tópicos curtos com check revelados conforme a narração
avança, com transição suave entre cenas. Ícones e tópicos de cada cena
vivem em `client/src/lessons.ts` (`icon`/`points` de `LessonScene`),
escritos para este protótipo — nenhum ícone, imagem ou texto copiado do
modelo de referência. Antes do primeiro play, a capa limpa com play
grande continua igual; o áudio único tocando direto não mudou.

## Áreas do membro (27 dez 2026, inventário completo do menu)

Telas incluídas a partir do inventário somente-leitura do menu do
modelo, com marca Emerald Agency e conteúdo original: Sua Opinião
(enquete com voto salvo em `poll_votes`), Minhas Páginas (páginas
geradas salvas automaticamente em `generated_pages`, com link/status/
ações e estado vazio), Bastidores ao Vivo (live quarta 10h calculada,
replays e lembrete por e-mail de demonstração salvo em
`member_settings`), Comunidade e Ajuda (demonstração/FAQ original),
Assinantes (clientes de demonstração sinalizados, contadores derivados
da lista, ajustes e mensagens automáticas salvos), Editor expandido
com 13 seções internas pré-preenchidas pela IA (textos salvos por tema
em `member_settings`; "Todos os apps" aplica cor/preço/selo em massa
via ação), seletor de idioma PT/ES/EN e Sair da conta no menu,
Produtos Premium com central do parceiro em 8 abas (material original
de demonstração) e Guia com checklist marcável e progresso salvo em
`guide_progress`.

## Treinamento resumido (27 dez 2026)

Por diretriz do dono — como é tudo automático, não precisa de trilha longa
de videoaulas — a trilha de 16 aulas foi substituída por 1 aula principal
curta ("Como funciona a Emerald Mini Apps": escolher tema → IA faz tudo →
aprovar campanha, ~49 s) e 4 aulas opcionais curtinhas (personalizar
marca, página de vendas, funil, campanha/pixel, 23–27 s cada). Os trechos
`treino-*` foram gravados com a mesma ferramenta de fala, voz pt-BR padrão
e velocidade 105, re-encodados mono 48 kbps/22050 Hz como os demais; os
roteiros vivem em `client/src/lessons.ts` e os áudios da trilha antiga
(`trail-*`) foram removidos do manifesto e dos assets.

## Capa sem sobreposição (27 dez 2026)

Foto do dono na prévia do editor (Loja Online do Zero): o ícone da capa
cobria o começo do título. A capa (`Cover` em `client/src/App.tsx`) passou
a layout em fluxo em todas as variantes e lugares (catálogo, prévia do
celular no editor, página de vendas, criativos, materiais, Meus Apps e
prévia do mini app): ícone ao lado ou acima com espaço próprio, título do
app em cima, marca abaixo, selo Emerald no topo em fluxo e altura mínima
que cresce com título/marca longos (fonte menor acima de 30/55 letras).
Selos dos criativos ("Selecionado pela IA"/"Saiba mais") saíram de cima da
capa para uma linha em fluxo abaixo dela.

## Idiomas PT/ES/EN/IT, rodapé legal e prévia ampliável (27 dez 2026)

O globinho de idioma agora traduz a plataforma inteira sem recarregar:
português do Brasil, espanhol, inglês (EUA) e italiano. Conteúdo gerado
(temas, capas, prévia, editor, página de vendas, funil, criativos,
materiais, treinamento, agentes, premium, roteiros/cenas/legendas das
aulas) nasce no idioma escolhido (`client/src/data.ts` e
`client/src/lessons.ts` com `Record<Lang,…>`); o restante da interface é
traduzido por `client/src/i18n.ts` (dicionário PT → [ES, EN, IT] + regras
para textos com números/nomes, aplicado aos nós de texto e atributos,
restaurando o PT ao voltar e sem tocar no que o dono digitou). A escolha
fica salva na conta (`account_profile.platform_lang`, agora com `it`) e
no aparelho, e é mantida ao atualizar a página. Contadores: 54 temas ×
4 idiomas = 216 versões, 432 criativos, 648 materiais.

Áudios das aulas nos 4 idiomas: 154 trechos por idioma (616 trechos), mesma
narradora — PT `avocado_v2:vdc_21408_pt_br`, ES `avocado_v2:vdc_21408_es_mx`,
EN `avocado_v2:vdc_21408`, IT `avocado_v2:vdc_21408_it_it`, velocidade 105,
re-encodados mono 48 kbps/22050 Hz; o player cola os trechos num MP3 único
por aula no idioma escolhido. O trecho `treino-principal-2` foi regravado
em PT/ES/EN ao passar a citar os 4 idiomas.

Sprites de áudio (27 dez 2026): um MP3 por trecho dava 624 arquivos
publicáveis, acima do limite de 500 para sincronizar/publicar. Os 616
trechos foram colados, já sem ID3/frame Info, em 16 arquivos sprite
(`client/src/assets/audio/{pt,es,en,it}-{0..3}.mp3`, ~1,3 MB cada, 4 por
idioma); `client/src/audio-manifest.ts` guarda, por trecho, [sprite,
início em bytes, tamanho em bytes, duração real]. O player pede só a fatia
de cada trecho com Range (se o servidor mandar o sprite inteiro, ele fica
em cache e as fatias saem dele) e cola as fatias no MP3 único da aula —
mesmos bytes, durações e sincronia de legenda/cena de antes, tocando
direto sem parar nos 4 idiomas. Se um roteiro mudar, regerar os trechos,
recolá-los nos sprites e atualizar o manifesto.

Rodapé em todas as telas do painel (e na tela de saída), nos 4 idiomas,
com Política de Privacidade e Termos de Uso abrindo páginas completas
(textos próprios por idioma em `LEGAL_COPY`), e-mail
emeraldperfect.vendas@gmail.com, "Desenvolvido por Emerald Perfect
Technology", CNPJ 57.601.632/0001-28 e © 2026 Emerald Agency — e-mail,
CNPJ e nomes não mudam com o idioma. Na prévia do mini app, a moldura de
celular continua padrão e o botão "Ampliar" abre a prévia maior no
notebook, com botão para voltar ao tamanho celular (traduzido nos 4).

## Capas em cena grande (27 dez 2026)

A pedido do dono ("Melhora as capas agora"), cada um dos 54 temas ganhou
uma cena ilustrada grande e própria do nicho, desenhada em vetor no código
(`client/src/cover-art.tsx`): fundo, meio e frente em camadas (arco, sol,
quarto, anéis, colinas, noite ou raios + objeto-herói grande do nicho +
props), sem foto de pessoa/corpo e sem copiar capas de terceiros. Nenhum
arquivo de imagem novo — o total de arquivos publicáveis não muda. A capa
(`Cover` em `client/src/App.tsx`) virou vitrine: cena ocupando a parte de
cima, título bem legível numa faixa própria logo abaixo (cor do tema
escurecida, fio dourado), marca abaixo do título, categoria e selo Emerald
discretos sobre a cena, longe do texto. Vale catálogo, prévia, editor,
página de vendas, criativos, materiais e Meus Apps, nos 4 idiomas (a cena
não tem texto; título/categoria seguem o idioma). Temas novos dos agentes
usam a cena genérica da categoria. A cor escolhida no editor recolore a
cena e a faixa do título.

## Avatar só no treinamento (27 dez 2026)

Decisão do dono: avatar narrando SOMENTE no treinamento (aula principal
+ 4 opcionais); as aulas dos mini apps seguem voz + cenas ilustradas,
sem avatar. A apresentadora é personagem ilustrada original da Emerald
Agency desenhada em vetor no código (`client/src/presenter-avatar.tsx`,
blazer esmeralda, detalhes dourados, gema) — sem foto, sem parecer
pessoa real, sem copiar ninguém e sem nenhum arquivo de imagem novo
(arquivos publicáveis seguem bem abaixo de 500). No player do
treinamento ela acena antes do play e narra à esquerda dos tópicos da
cena, com boca sincronizada ao relógio real do áudio e à frase da
legenda (vogais abrem mais que consoantes/pausas), gestos com o braço,
piscadas e balanço leve — nos 4 idiomas, pois a sincronia segue a
legenda/áudio do idioma escolhido. O áudio único tocando direto não
mudou; `LessonPlayer` só mostra a avatar com a prop `presenter`, que só
o treinamento passa.

## Capas fotográficas cinematográficas (27 dez 2026)

A pedido do dono (páginas de vendas e criativos ficariam "feinhos" com a
ilustração), a cena vetorial das capas foi substituída por foto realista
cinematográfica original gerada por IA, uma cena própria para cada um dos
54 temas: luz bonita de anúncio, profundidade e qualidade fotográfica, sem
rosto identificável (pessoas de costas, mãos, pernas ou silhueta), sem
antes-e-depois, sem texto/logo dentro da imagem e sem copiar imagens de
terceiros. O título continua na faixa legível abaixo da foto, com marca
abaixo, categoria e selo Emerald discretos sobre a foto. Vale catálogo,
prévia do mini app, editor, página de vendas, criativos, materiais e Meus
Apps, nos 4 idiomas (a foto não tem texto; título/categoria seguem o
idioma). Temas novos dos agentes usam a foto genérica da categoria. A cor
escolhida no editor entra como véu sutil sobre a foto e continua mandando
na faixa do título.

Arquivos: as 54 fotos (células 640x360) vivem em 6 atlas WebP 3x3 de
1920x1080 (`client/src/assets/covers/atlas-0..5.webp`, ~1,5 MB no total),
recortados por `client/src/cover-photos.tsx` via SVG `viewBox` — só 6
arquivos de imagem novos, total publicável muito abaixo do limite de 500.
A arte vetorial antiga (`cover-art.tsx`) foi removida.

## Avatar realista no treinamento (27 dez 2026)

A avatar ilustrada em vetor foi rejeitada pelo dono ("ficou horrível")
e substituída por apresentadora REALISTA gerada por IA — pessoa
fictícia que não parece ninguém real, blazer esmeralda, estúdio
esmeralda cinematográfico com bokeh dourado. Um único atlas
fotográfico 3x3 (`client/src/assets/presenter-atlas.webp`, 1800x1800,
~310 KB — 1 arquivo novo, total publicável segue muito abaixo de 500)
traz a mesma apresentadora no mesmo enquadramento em 9 poses de
boca/olhos (sorriso fechado, entreaberta, "A", "O", "U", dentes
"E/I", "F/V", lábios pressionados "M/B/P", piscada). O player escolhe
a pose pela letra da legenda no relógio real do áudio, com crossfade
e peso por vogal, piscadas naturais e deriva lenta de câmera —
boca sincronizada nos 4 idiomas, fechando ao fim de cada frase, sem
cortar a última palavra. Só no treinamento (aula principal + 4
opcionais); aulas dos mini apps seguem voz + cenas, sem avatar.

Conferência de voz (27 dez 2026, a pedido do dono): o áudio real de
TODOS os trechos do treinamento foi medido (frequência fundamental
mediana por trecho, 64 trechos = 16 por idioma). Todas as vozes são
FEMININAS, por isso a mesma apresentadora combina com todas:

- PT: principal 204 Hz, marca 214 Hz, página 212 Hz, funil 224 Hz,
  campanha 200 Hz (trechos entre 190–237 Hz).
- ES: principal 207 Hz, marca 195 Hz, página 189 Hz, funil 184 Hz,
  campanha 202 Hz (trechos entre 182–223 Hz).
- EN: principal 186 Hz, marca 184 Hz, página 187 Hz, funil 175 Hz,
  campanha 182 Hz (trechos entre 174–192 Hz).
- IT: principal 186 Hz, marca 185 Hz, página 187 Hz, funil 188 Hz,
  campanha 188 Hz (trechos entre 173–216 Hz).

Nenhum idioma/aula tem voz masculina; nenhum avatar masculino é
necessário. Se um roteiro/áudio mudar de voz no futuro, conferir de
novo antes de publicar.

## Boca da avatar corrigida (27 dez 2026)

O dono aprovou a aparência da apresentadora, mas rejeitou o movimento
da boca: trocar a foto inteira por poses do atlas conforme a letra da
legenda criava fantasma no rosto, poses exageradas (boca escancarada,
biquinho, sorrisão) e tempo errado, porque a legenda avança por
contagem de palavras, não pela fala real.

Correção: um rosto só, desenhado em canvas
(`client/src/presenter-avatar.tsx`), e só a região da boca se move, de
forma contínua, guiada por uma trilha medida do áudio real de cada
trecho do treinamento (`client/src/mouth-track.ts`): envelope de
volume e pausas de cada narração foram medidos trecho a trecho nos 4
idiomas (64 trechos, ~649 s de fala) e alinhados ao roteiro exato —
abertura seguindo o volume da voz, arredondamento sutil em "o/u",
lábios fechando em "m/b/p" e nas pausas entre frases, dentes em
"f/v/s". A boca para nas pausas, acompanha pelo relógio real do
`<audio>` (pausa e seek congelam a boca no ponto certo) e fecha ao
fim da última palavra. Nenhum arquivo novo de imagem/vídeo: só o
atlas que já existia + a trilha em texto (~77 KB), total publicável
segue muito abaixo de 500.

Conferência segundo a segundo: prévias em vídeo renderizadas com a
mesma composição do player (aula principal PT inteira, marca PT/ES,
funil EN, campanha IT) e folhas de quadros a cada 1 s e 0,25 s
revisadas visualmente — boca abre na fala, fecha nas pausas, sem
fantasma e sem pose exagerada. Fim de cada trecho medido no áudio:
última palavra completa, com cauda de silêncio de -0,02 s a 0,51 s
(média 0,18 s) depois da última voz, sem suspiro audível depois dela.
Se um roteiro ou áudio do treinamento mudar, regerar a trilha da boca
antes de publicar.

## Avatar calmo: sobrancelha parada, boca falando devagar (27 dez 2026)

O dono rejeitou a versão anterior com precisão: sobrancelha mexendo
rápido parecendo flash (não era piscada) e boca tremendo com flashes,
não falando. Causas encontradas no código: a máscara da piscada
cobria as sobrancelhas inteiras (centro y=158, raio 46), a máscara da
boca era larga demais (pegava nariz, bochechas e queixo, que mudam de
painel para painel) e a boca seguia a trilha bruta quadro a quadro
(40 ms, ~9,5 trocas de direção/s), com 5 camadas alternando alfa.

Correção em `client/src/presenter-avatar.tsx`: rosto base estático
(sem balanço/zoom/rotação); piscada só nas pálpebras (duas máscaras
pequenas, centros y=192, raio vertical 14 — sobrancelhas em y≈155–173
fora da máscara), 340 ms de duração a cada 3,6–5,4 s com entrada/saída
suaves; boca com uma única camada (entreaberta natural) e máscara
apertada só nos lábios (centro y=284, 58x27), guiada pelo envelope da
voz com média em janela de ±0,24 s + filtro lento (abertura ~220 ms,
fechamento ~285 ms de constante de tempo). Medido nos 64 trechos dos
4 idiomas: boca muda de direção ~1,3 vez/s (frases), abertura média
~0,53, picos ~0,83, fecha nas pausas e em m/b/p. Pausa no player
fecha a boca devagar; seek reposiciona pelo relógio do áudio.

Conferência em vídeo renderizado com o mesmo algoritmo (aula
principal PT, trecho 1, 11,9 s a 25 fps, 297 quadros): diferença
máxima de pixel na região da sobrancelha = 0 em todos os quadros;
boca com 0,76 trocas de direção/s nesse trecho, variação máxima entre
quadros 0,091; piscadas aos 2,2 s, 7,5 s e 11,2 s. Folha de quadros
a cada 1 s revisada visualmente: boca abre/fecha por frase, sem
fantasma, sem flash, sobrancelha imóvel.

## Boca sincronizada com cada palavra (27 dez 2026)

O dono aprovou a piscada, mas rejeitou a boca calma: "continua não se
movendo, só tremendo; precisa sincronizar com cada palavra, ela tem
que se mover conforme a palavra sai". Diagnóstico: a suavização
(média de ±0,24 s + filtro lento) apagava o movimento das sílabas e
sobrava só o desvanecimento (alfa) de uma foto sobre a outra — o
tremor. Correção em duas partes, sem arquivo novo:

1. **Tempos de palavra/sílaba** (`client/src/mouth-track.ts`
   regerado): o áudio real dos 64 trechos do treinamento (4 idiomas)
   foi medido — envelope, trechos de voz, pausas e picos de energia
   de cada sílaba — e alinhado ao roteiro exato palavra por palavra.
   Cada quadro-chave é um instante real da fala: pico da vogal
   (ampla em "a", média em "e/o", menor em "i/u", arredondada em
   "o/u"), vale de consoante, fechamento total em "m/b/p" e nas
   pausas. Taxa medida 3,4–5,6 sílabas/s (a velocidade real da
   narração); 5.360 quadros-chave no total. O player interpola
   suavemente entre sílabas vizinhas, sem nenhum filtro por cima.
2. **Movimento de verdade** (`client/src/presenter-avatar.tsx`): a
   camada da boca é deformada na vertical em volta do lábio superior
   — lábio inferior e maxilar descem e sobem a cada sílaba — e a
   forma muda com a vogal (entreaberta, arredondada, bem aberta só
   nos picos de "a", lábios pressionados no fechamento, por baixo
   das outras camadas). O alfa fica estável enquanto ela fala e só
   entra/sai nas pausas entre frases; abertura calibrada para fala
   natural, sem escancarar. Piscada e rosto estático não mudaram.

Conferência palavra por palavra em vídeo renderizado com o mesmo
algoritmo e o áudio real (aula principal PT inteira, marca ES, funil
EN, campanha IT) + folhas de quadros da boca a cada 0,2–0,5 s: cada
palavra tem seu pico de abertura proporcional à vogal (ex.: PT
"Bem-vindo" 0,79, "à" 1,00, "Mini" 0,57, "automático" 1,00; EN
"buys" 0,46, "after" 0,99), boca arredonda em "Como"/"o", fecha em
"m/b/p" e nas pausas e volta ao sorriso no fim. Se um roteiro ou
áudio do treinamento mudar, regerar os quadros-chave antes de
publicar.

## Vídeo gerado de verdade da apresentadora (27 dez 2026)

O dono rejeitou a boca animada sobre foto ("tremendo de tudo quanto é
jeito, muito feio") e decidiu: "tenta vídeo gerado de verdade", com
prioridade para a aula principal do treinamento. A animação de boca
foi REMOVIDA por completo (`client/src/mouth-track.ts` apagado;
`presenter-avatar.tsx` agora é só a apresentadora fixa piscando).

Gerado: 6 vídeos de ~10 s (limite por pedido, todos usados) na mesma
sessão de geração, a partir do rosto do atlas — mesma mulher fictícia,
mesmo blazer esmeralda, mesma voz feminina quente em português —
falando o roteiro da aula principal PT em 6 pedaços, montados num MP4
único de 58,4 s (`client/src/assets/presenter-principal-pt.mp4`,
720x960, 6,7 MB, + poster WebP), com cortes nas pausas entre frases.
O roteiro falado é o texto de `treino-principal-1..4` em
`client/src/lessons.ts`, enxutado em relação ao anterior para caber
nos trechos sem cortar palavra (a legenda segue exatamente ele; o MP3
antigo da principal PT ficou sem uso, os sprites não mudaram).

Conferência segundo a segundo: quadros a cada 1 s de cada trecho e a
cada 2 s do vídeo final revisados visualmente (mesma mulher, boca
formando as palavras, piscada natural, sobrancelha calma, sorriso no
fim de cada trecho); fim da fala medido no áudio de cada trecho —
9,35 / 9,50 / 9,77 / 9,36 / 9,71 / 9,02 s de 10 s, última palavra
completa em todos, sem corte. Um ruído curto depois da palavra final
do último trecho (aos 9,71 s) foi cortado na montagem: o vídeo
termina em silêncio limpo após "curtinhas." (fala até 57,94 s de
58,38 s). Não houve transcrição automática disponível (modelo local
incompleto), então a conferência palavra por palavra foi pelo roteiro
exato pedido na geração + tempos/pausas medidos + quadros; o dono
julga ouvindo. Cenas e legenda seguem o relógio do vídeo, com início
de cena medido nas pausas reais (0 / 16,97 / 29,25 / 42,03 s).

Cobertura: SÓ a aula principal em português tem vídeo. Aulas
opcionais, principal em ES/EN/IT e aulas dos mini apps seguem como
antes — apresentadora fixa bonita piscando (sem mexer a boca) nas do
treinamento, narração gravada com legenda; mini apps sem
apresentadora. Vídeo para as demais exige nova rodada de geração
(6 por pedido): principal ES/EN/IT = 3 aulas × ~6 trechos; opcionais
PT = 4 aulas × ~3 trechos.
