// Roteiros das aulas narradas (mini apps + treinamento resumido), nos
// 4 idiomas da plataforma: português, espanhol, inglês e italiano.
//
// A narração é áudio real gravado na construção do painel, em trechos
// reutilizáveis por idioma: cada cena aponta para os trechos (segments)
// que a compõem, e o texto da cena é exatamente o texto falado nesses
// trechos, na ordem e no idioma escolhido. Assim todas as aulas tocam
// com som de verdade em qualquer aparelho, sem depender da voz instalada
// no navegador do cliente.

import { THEMES, type Lang, type Theme } from "./data";

export interface LessonScene {
  kicker: string;
  title: string;
  text: string;
  segments: string[];
  /** Ícone grande da cena (chave do mapa de ícones do player). */
  icon: string;
  /** 2–3 tópicos curtos originais, revelados conforme a narração avança. */
  points: string[];
}

/** Aulas do mini app (demonstração): títulos por idioma. */
export const MINI_LESSON_TITLES: Record<Lang, string[]> = {
  pt: [
    "Começando do jeito certo",
    "Preparando tudo que você precisa",
    "O passo a passo principal",
    "Erros comuns — e como evitar",
    "Praticando com confiança",
    "Ajustando os detalhes",
    "Criando sua rotina",
    "Subindo de nível",
    "Revisão completa do caminho",
    "Técnicas avançadas",
    "Mantendo o resultado",
    "Desafio da semana",
    "Perguntas frequentes",
    "Plano dos próximos 30 dias",
    "Conclusão e próximos passos",
  ],
  es: [
    "Empezando de la manera correcta",
    "Preparando todo lo que necesitas",
    "El paso a paso principal",
    "Errores comunes — y cómo evitarlos",
    "Practicando con confianza",
    "Ajustando los detalles",
    "Creando tu rutina",
    "Subiendo de nivel",
    "Revisión completa del camino",
    "Técnicas avanzadas",
    "Manteniendo el resultado",
    "Desafío de la semana",
    "Preguntas frecuentes",
    "Plan de los próximos 30 días",
    "Conclusión y próximos pasos",
  ],
  en: [
    "Starting the right way",
    "Getting everything you need ready",
    "The main step-by-step",
    "Common mistakes — and how to avoid them",
    "Practicing with confidence",
    "Fine-tuning the details",
    "Building your routine",
    "Leveling up",
    "Full review of the path",
    "Advanced techniques",
    "Keeping your results",
    "This week's challenge",
    "Frequently asked questions",
    "Your next 30-day plan",
    "Wrap-up and next steps",
  ],
  it: [
    "Iniziare nel modo giusto",
    "Preparare tutto ciò che ti serve",
    "Il passo dopo passo principale",
    "Errori comuni — e come evitarli",
    "Praticare con fiducia",
    "Regolare i dettagli",
    "Creare la tua routine",
    "Salire di livello",
    "Revisione completa del percorso",
    "Tecniche avanzate",
    "Mantenere i risultati",
    "Sfida della settimana",
    "Domande frequenti",
    "Il tuo piano dei prossimi 30 giorni",
    "Conclusione e prossimi passi",
  ],
};

const STEP_SETS: Record<Lang, string[][]> = {
  pt: [
    [
      "Assista à aula inteira uma vez, sem pausar, para entender o caminho.",
      "Separe o que você já tem em casa para começar — nada de comprar tudo de uma vez.",
      "Faça o primeiro passo junto com a aula, no seu ritmo.",
      "Anote uma dúvida para revisar na próxima aula.",
    ],
    [
      "Confira a lista do que você precisa e marque o que já tem.",
      "Escolha um horário fixo do dia para praticar, nem que sejam 10 minutos.",
      "Deixe tudo separado num lugar só, para não perder tempo procurando.",
      "Comece pequeno: o importante é não pular o primeiro dia.",
    ],
    [
      "Siga o passo a passo na ordem mostrada, sem pular etapas.",
      "Se travar em algum ponto, volte 30 segundos e assista de novo.",
      "Faça junto com a aula, não só assistindo.",
      "Ao terminar, compare com o resultado mostrado e ajuste o que faltou.",
    ],
    [
      "Veja os erros mais comuns de quem está começando e confira se você faz algum.",
      "Corrija um erro por vez — não tente mudar tudo de uma vez.",
      "Repita o passo principal já com a correção aplicada.",
      "Guarde a dica principal desta aula num lugar visível.",
    ],
    [
      "Pratique o que aprendeu até aqui, sem olhar a aula.",
      "Depois confira o passo a passo e veja o que você já faz sozinho.",
      "Aumente um pouco o desafio, só um pouco.",
      "Comemore o progresso: você já saiu do zero.",
    ],
  ],
  es: [
    [
      "Mira la lección entera una vez, sin pausar, para entender el camino.",
      "Separa lo que ya tienes en casa para empezar: nada de comprar todo de una vez.",
      "Haz el primer paso junto con la lección, a tu ritmo.",
      "Anota una duda para revisar en la próxima lección.",
    ],
    [
      "Revisa la lista de lo que necesitas y marca lo que ya tienes.",
      "Elige un horario fijo del día para practicar, aunque sean 10 minutos.",
      "Deja todo separado en un solo lugar, para no perder tiempo buscando.",
      "Empieza pequeño: lo importante es no saltarte el primer día.",
    ],
    [
      "Sigue el paso a paso en el orden mostrado, sin saltarte etapas.",
      "Si te trabas en algún punto, vuelve 30 segundos y míralo de nuevo.",
      "Hazlo junto con la lección, no solo mirando.",
      "Al terminar, compara con el resultado mostrado y ajusta lo que faltó.",
    ],
    [
      "Mira los errores más comunes de quien está empezando y revisa si cometes alguno.",
      "Corrige un error por vez: no intentes cambiar todo de una vez.",
      "Repite el paso principal ya con la corrección aplicada.",
      "Guarda el consejo principal de esta lección en un lugar visible.",
    ],
    [
      "Practica lo que aprendiste hasta aquí, sin mirar la lección.",
      "Después revisa el paso a paso y mira lo que ya haces sin ayuda.",
      "Aumenta un poco el desafío, solo un poco.",
      "Celebra el progreso: ya saliste del cero.",
    ],
  ],
  en: [
    [
      "Watch the whole lesson once, without pausing, to understand the path.",
      "Set aside what you already have at home to get started — no need to buy everything at once.",
      "Do the first step along with the lesson, at your own pace.",
      "Write down one question to review in the next lesson.",
    ],
    [
      "Check the list of what you need and mark what you already have.",
      "Pick a fixed time of day to practice, even if it is just 10 minutes.",
      "Keep everything together in one place, so you do not waste time looking for it.",
      "Start small: what matters is not skipping the first day.",
    ],
    [
      "Follow the step-by-step in the order shown, without skipping steps.",
      "If you get stuck somewhere, go back 30 seconds and watch it again.",
      "Do it along with the lesson, not just watching.",
      "When you finish, compare with the result shown and adjust what was missing.",
    ],
    [
      "Look at the most common beginner mistakes and check whether you make any of them.",
      "Fix one mistake at a time — do not try to change everything at once.",
      "Repeat the main step with the fix already applied.",
      "Keep this lesson's main tip somewhere visible.",
    ],
    [
      "Practice what you have learned so far, without looking at the lesson.",
      "Then check the step-by-step and see what you can already do on your own.",
      "Raise the challenge a little, just a little.",
      "Celebrate your progress: you are no longer at zero.",
    ],
  ],
  it: [
    [
      "Guarda tutta la lezione una volta, senza pause, per capire il percorso.",
      "Metti da parte ciò che hai già in casa per iniziare: non serve comprare tutto in una volta.",
      "Fai il primo passo insieme alla lezione, al tuo ritmo.",
      "Annota una domanda da rivedere nella prossima lezione.",
    ],
    [
      "Controlla la lista di ciò che ti serve e segna ciò che hai già.",
      "Scegli un orario fisso della giornata per praticare, anche solo 10 minuti.",
      "Tieni tutto insieme in un unico posto, per non perdere tempo a cercare.",
      "Inizia in piccolo: l'importante è non saltare il primo giorno.",
    ],
    [
      "Segui il passo dopo passo nell'ordine mostrato, senza saltare passaggi.",
      "Se ti blocchi da qualche parte, torna indietro di 30 secondi e guardalo di nuovo.",
      "Fallo insieme alla lezione, non solo guardando.",
      "Quando finisci, confronta con il risultato mostrato e regola ciò che mancava.",
    ],
    [
      "Guarda gli errori più comuni di chi inizia e controlla se ne fai qualcuno.",
      "Correggi un errore alla volta: non cercare di cambiare tutto in una volta.",
      "Ripeti il passo principale con la correzione già applicata.",
      "Tieni il consiglio principale di questa lezione in un posto visibile.",
    ],
    [
      "Pratica ciò che hai imparato finora, senza guardare la lezione.",
      "Poi controlla il passo dopo passo e vedi cosa sai già fare da solo.",
      "Alza un po' la sfida, solo un po'.",
      "Celebra i tuoi progressi: non sei più a zero.",
    ],
  ],
};

export function miniLessonSteps(index: number, lang: Lang): string[] {
  const sets = STEP_SETS[lang];
  return sets[index % sets.length] ?? sets[0]!;
}

/** Tópicos curtos de cada passo (resumo visual da cena, texto original). */
const STEP_POINTS: Record<Lang, string[][][]> = {
  pt: [
    [
      ["Assista uma vez, sem pausar", "Entenda o caminho inteiro", "Depois volte aos detalhes"],
      ["Use o que já tem em casa", "Nada de comprar tudo de uma vez", "Comece com o básico"],
      ["Faça junto com a aula", "No seu ritmo, sem pressa", "Um passo de cada vez"],
      ["Anote uma dúvida", "Revise na próxima aula", "Dúvida anotada não trava"],
    ],
    [
      ["Confira a lista do que precisa", "Marque o que já tem", "Falta pouco para começar"],
      ["Escolha um horário fixo", "Nem que sejam 10 minutos", "Horário certo vira hábito"],
      ["Tudo separado num lugar só", "Sem perder tempo procurando", "Pronto para praticar"],
      ["Comece pequeno", "Não pule o primeiro dia", "O começo é o mais importante"],
    ],
    [
      ["Siga a ordem mostrada", "Sem pular etapas", "Cada passo prepara o próximo"],
      ["Travou? Volte 30 segundos", "Assista de novo com calma", "Entender vem da repetição"],
      ["Faça junto, não só assista", "A prática fixa o aprendizado", "Mão na massa"],
      ["Compare com o resultado", "Ajuste o que faltou", "Pequenos ajustes, grande diferença"],
    ],
    [
      ["Veja os erros mais comuns", "Confira se você faz algum", "Reconhecer já é meio caminho"],
      ["Corrija um erro por vez", "Nada de mudar tudo de uma vez", "Foco no que mais pesa"],
      ["Repita já com a correção", "Sinta a diferença na prática", "O certo vira automático"],
      ["Guarde a dica principal", "Num lugar bem visível", "Lembrete diário do essencial"],
    ],
    [
      ["Pratique sem olhar a aula", "Confie no que aprendeu", "Você já sabe o caminho"],
      ["Confira o passo a passo", "Veja o que já faz sozinho", "Progresso de verdade"],
      ["Aumente um pouco o desafio", "Só um pouco de cada vez", "Evoluir sem se machucar"],
      ["Comemore o progresso", "Você já saiu do zero", "Cada dia conta"],
    ],
  ],
  es: [
    [
      ["Mírala una vez, sin pausar", "Entiende el camino entero", "Después vuelve a los detalles"],
      ["Usa lo que ya tienes en casa", "Nada de comprar todo de una vez", "Empieza con lo básico"],
      ["Hazlo junto con la lección", "A tu ritmo, sin prisa", "Un paso a la vez"],
      ["Anota una duda", "Revísala en la próxima lección", "Duda anotada no traba"],
    ],
    [
      ["Revisa la lista de lo que necesitas", "Marca lo que ya tienes", "Falta poco para empezar"],
      ["Elige un horario fijo", "Aunque sean 10 minutos", "El horario fijo se vuelve hábito"],
      ["Todo separado en un solo lugar", "Sin perder tiempo buscando", "Listo para practicar"],
      ["Empieza pequeño", "No te saltes el primer día", "El comienzo es lo más importante"],
    ],
    [
      ["Sigue el orden mostrado", "Sin saltarte etapas", "Cada paso prepara el siguiente"],
      ["¿Te trabaste? Vuelve 30 segundos", "Míralo de nuevo con calma", "Entender viene de repetir"],
      ["Hazlo junto, no solo mires", "La práctica fija el aprendizaje", "Manos a la obra"],
      ["Compara con el resultado", "Ajusta lo que faltó", "Pequeños ajustes, gran diferencia"],
    ],
    [
      ["Mira los errores más comunes", "Revisa si cometes alguno", "Reconocer ya es medio camino"],
      ["Corrige un error por vez", "Nada de cambiar todo de una vez", "Enfócate en lo que más pesa"],
      ["Repite ya con la corrección", "Siente la diferencia en la práctica", "Lo correcto se vuelve automático"],
      ["Guarda el consejo principal", "En un lugar bien visible", "Recordatorio diario de lo esencial"],
    ],
    [
      ["Practica sin mirar la lección", "Confía en lo que aprendiste", "Ya conoces el camino"],
      ["Revisa el paso a paso", "Mira lo que ya haces sin ayuda", "Progreso de verdad"],
      ["Aumenta un poco el desafío", "Solo un poco cada vez", "Evolucionar sin lastimarte"],
      ["Celebra el progreso", "Ya saliste del cero", "Cada día cuenta"],
    ],
  ],
  en: [
    [
      ["Watch once, without pausing", "Understand the whole path", "Then go back to the details"],
      ["Use what you already have at home", "No buying everything at once", "Start with the basics"],
      ["Do it along with the lesson", "At your pace, no rush", "One step at a time"],
      ["Write down one question", "Review it in the next lesson", "A noted question never blocks you"],
    ],
    [
      ["Check what you need", "Mark what you already have", "Almost ready to start"],
      ["Pick a fixed time", "Even if it is 10 minutes", "A fixed time becomes a habit"],
      ["Everything in one place", "No wasting time searching", "Ready to practice"],
      ["Start small", "Do not skip day one", "The start matters most"],
    ],
    [
      ["Follow the order shown", "No skipping steps", "Each step prepares the next"],
      ["Stuck? Go back 30 seconds", "Watch again, calmly", "Understanding comes from repetition"],
      ["Do it, do not just watch", "Practice locks in learning", "Hands on"],
      ["Compare with the result", "Adjust what was missing", "Small tweaks, big difference"],
    ],
    [
      ["See the most common mistakes", "Check if you make any", "Noticing is half the way"],
      ["Fix one mistake at a time", "No changing everything at once", "Focus on what matters most"],
      ["Repeat with the fix applied", "Feel the difference in practice", "The right way becomes automatic"],
      ["Keep the main tip", "Somewhere clearly visible", "A daily reminder of the essential"],
    ],
    [
      ["Practice without the lesson", "Trust what you learned", "You already know the path"],
      ["Check the step-by-step", "See what you do on your own", "Real progress"],
      ["Raise the challenge a little", "Just a little at a time", "Grow without getting hurt"],
      ["Celebrate your progress", "You are no longer at zero", "Every day counts"],
    ],
  ],
  it: [
    [
      ["Guardala una volta, senza pause", "Capisci tutto il percorso", "Poi torna ai dettagli"],
      ["Usa ciò che hai già in casa", "Non comprare tutto in una volta", "Inizia dalle basi"],
      ["Fallo insieme alla lezione", "Al tuo ritmo, senza fretta", "Un passo alla volta"],
      ["Annota una domanda", "Rivedila nella prossima lezione", "Una domanda annotata non ti blocca"],
    ],
    [
      ["Controlla ciò che ti serve", "Segna ciò che hai già", "Quasi pronto per iniziare"],
      ["Scegli un orario fisso", "Anche solo 10 minuti", "Un orario fisso diventa abitudine"],
      ["Tutto in un unico posto", "Niente tempo perso a cercare", "Pronto per praticare"],
      ["Inizia in piccolo", "Non saltare il primo giorno", "L'inizio conta più di tutto"],
    ],
    [
      ["Segui l'ordine mostrato", "Niente passaggi saltati", "Ogni passo prepara il prossimo"],
      ["Bloccato? Torna indietro di 30 secondi", "Guardalo di nuovo, con calma", "Capire viene dalla ripetizione"],
      ["Fallo, non guardare soltanto", "La pratica fissa l'apprendimento", "Mani in pasta"],
      ["Confronta con il risultato", "Regola ciò che mancava", "Piccole regolazioni, grande differenza"],
    ],
    [
      ["Guarda gli errori più comuni", "Controlla se ne fai qualcuno", "Accorgersene è metà del percorso"],
      ["Correggi un errore alla volta", "Non cambiare tutto in una volta", "Concentrati su ciò che conta di più"],
      ["Ripeti con la correzione applicata", "Senti la differenza nella pratica", "Il modo giusto diventa automatico"],
      ["Tieni il consiglio principale", "In un posto ben visibile", "Un promemoria quotidiano dell'essenziale"],
    ],
    [
      ["Pratica senza la lezione", "Fidati di ciò che hai imparato", "Conosci già il percorso"],
      ["Controlla il passo dopo passo", "Vedi cosa fai da solo", "Progressi veri"],
      ["Alza un po' la sfida", "Solo un po' alla volta", "Cresci senza farti male"],
      ["Celebra i tuoi progressi", "Non sei più a zero", "Ogni giorno conta"],
    ],
  ],
};

const STEP_ICONS = ["pen", "check", "activity", "flag"];

const SCENE_ELABORATIONS: Record<Lang, string[]> = {
  pt: [
    "Faça com calma, sem pressa de terminar. O que importa é entender o caminho e repetir do seu jeito, um dia de cada vez.",
    "Se parecer difícil no começo, é normal. Todo mundo começa do zero, e é a repetição tranquila que transforma o passo em hábito.",
    "Observe como você se sente fazendo isso. Ajuste o ritmo ao seu corpo e à sua rotina, sem se comparar com ninguém.",
    "Guarde este ponto na memória, porque ele volta nas próximas aulas. Quem domina o básico avança muito mais rápido depois.",
  ],
  es: [
    "Hazlo con calma, sin prisa por terminar. Lo que importa es entender el camino y repetirlo a tu manera, un día a la vez.",
    "Si parece difícil al comienzo, es normal. Todo el mundo empieza desde cero, y es la repetición tranquila la que convierte el paso en hábito.",
    "Observa cómo te sientes haciéndolo. Ajusta el ritmo a tu cuerpo y a tu rutina, sin compararte con nadie.",
    "Guarda este punto en la memoria, porque vuelve en las próximas lecciones. Quien domina lo básico avanza mucho más rápido después.",
  ],
  en: [
    "Take it calmly, with no rush to finish. What matters is understanding the path and repeating it your way, one day at a time.",
    "If it feels hard at first, that is normal. Everyone starts from zero, and calm repetition is what turns a step into a habit.",
    "Notice how you feel doing this. Adjust the pace to your body and your routine, without comparing yourself to anyone.",
    "Keep this point in mind, because it comes back in the next lessons. Mastering the basics makes everything after it much faster.",
  ],
  it: [
    "Fallo con calma, senza fretta di finire. Ciò che conta è capire il percorso e ripeterlo a modo tuo, un giorno alla volta.",
    "Se all'inizio sembra difficile, è normale. Tutti partono da zero, e la ripetizione tranquilla trasforma un passo in abitudine.",
    "Osserva come ti senti mentre lo fai. Regola il ritmo sul tuo corpo e sulla tua routine, senza confrontarti con nessuno.",
    "Tieni a mente questo punto, perché torna nelle prossime lezioni. Padroneggiare le basi rende tutto ciò che viene dopo molto più veloce.",
  ],
};

/**
 * Todos os trechos de narração gravados, por idioma e id. O script de
 * geração de áudio lê este mapa e grava um MP3 por trecho e idioma;
 * o player toca os trechos de cada cena em sequência.
 */
const FIXED_SEGMENTS: Record<Lang, Record<string, string>> = {
  pt: {
    // Mini app — trechos fixos
    "mini-intro-tail":
      "Nesta aula você avança um passo de cada vez, sem complicação e no seu ritmo. Respire fundo, acompanhe a narração e as legendas, e faça junto comigo até o final.",
    "mini-why":
      "Antes do passo a passo, entenda o porquê. Resultado não vem de esforço gigante num dia só, e sim de constância: poucos minutos bem feitos, todos os dias. É isso que esta aula constrói em você, com calma e sem culpa quando um dia sair do plano.",
    "mini-cuidado":
      "O erro mais comum é querer fazer tudo perfeito logo no primeiro dia e desistir no segundo. Aqui é o contrário: feito com calma vale mais que perfeito com pressa. Se hoje rendeu pouco, amanhã você continua de onde parou, e o progresso segue guardado para você.",
    "mini-suavez":
      "Agora é com você. Repita o passo principal desta aula mais uma vez, do seu jeito, prestando atenção em cada detalhe. Depois marque a aula como concluída e siga para a próxima quando estiver pronto. Você está construindo o seu caminho, um dia de cada vez.",
    "mini-fim":
      "Parabéns por chegar até aqui. Na próxima aula, a gente continua exatamente deste ponto. Descanse, celebre o avanço de hoje e volte amanhã. Até já!",
    "mini-fim-final":
      "Parabéns, você concluiu a última aula! Agora é manter a rotina que você construiu e revisar o caminho sempre que precisar. Obrigado por caminhar até aqui.",
    // Treinamento resumido — 1 aula principal + 4 opcionais curtinhas.
    // A principal em PT é vídeo gerado da apresentadora falando: o texto
    // abaixo é exatamente o roteiro falado no vídeo (enxutado para caber
    // nos trechos gerados sem cortar palavra), e a legenda segue ele.
    "treino-principal-1":
      "Bem-vindo à Emerald Mini Apps. Como tudo aqui é automático, esta é a única aula que você precisa assistir. São três passos simples: você escolhe o tema, a inteligência artificial faz tudo, e você aprova.",
    "treino-principal-2":
      "Passo um: escolha o tema. No catálogo, toque no assunto que combina com você. São temas prontos em português, espanhol, inglês e italiano, com aulas, quiz e progresso do cliente.",
    "treino-principal-3":
      "Passo dois: a inteligência artificial faz tudo. Ela coloca a sua marca, escreve a página, monta o funil e prepara os criativos. Você só confere e troca o que quiser.",
    "treino-principal-4":
      "Passo três: aprove a campanha. A inteligência artificial cria e instala o pixel, e monta o anúncio. Você confere o resumo, aprova o orçamento, e pronto: é só acompanhar as vendas. Se quiser detalhe, as aulas opcionais abaixo são curtinhas.",
    "treino-marca-1":
      "Personalizar a sua marca leva minutos. No Editor, nome, cor, logo e preço já vêm preenchidos pela inteligência artificial.",
    "treino-marca-2":
      "Troque só o que não combinar com você: o nome do mini app, a cor principal e as iniciais da logo. A prévia mostra na hora como o cliente vai ver.",
    "treino-marca-3":
      "Confira como se fosse o cliente comprando, publique com um clique e pegue o seu link. Pronto, o mini app já é seu, com a sua marca.",
    "treino-pagina-1":
      "A página de vendas é gerada automaticamente a partir do tema que você escolheu. A inteligência artificial escreve o título, os benefícios e o que o cliente recebe.",
    "treino-pagina-2":
      "Confira o preço, a garantia e a promessa: nada de prometer o que você não pode cumprir. Ajustar agora leva minutos.",
    "treino-pagina-3":
      "Cole o link do seu checkout para receber cem por cento do valor de cada venda, direto na sua conta. Depois é só publicar.",
    "treino-funil-1":
      "Funil é simples: depois que o cliente compra, você oferece um produto extra que combina. Isso é o upsell. Se ele recusar, uma oferta menor aparece: o downsell.",
    "treino-funil-2":
      "Você não precisa montar nada na mão. A inteligência artificial sugere os produtos certos para cada etapa, a partir do seu tema.",
    "treino-funil-3":
      "Confira as ofertas, aprove, e o funil passa a trabalhar sozinho em cada venda, aumentando o valor de cada cliente.",
    "treino-campanha-1":
      "Pixel é um código que avisa o Meta e o Google quem visitou, quem chegou ao checkout e quem comprou. É isso que faz o anúncio encontrar mais compradores.",
    "treino-campanha-2":
      "Na tela Campanha com IA, a inteligência artificial cria o pixel, instala na página e monta a campanha inteira: público, orçamento e criativos.",
    "treino-campanha-3":
      "Você confere o resumo e só aprova se estiver tudo certo. Nada gasta sem a sua aprovação. Depois, acompanhe impressões, cliques e vendas todo dia.",
  },
  es: {
    "mini-intro-tail":
      "En esta lección avanzas un paso a la vez, sin complicaciones y a tu ritmo. Respira profundo, sigue la narración y los subtítulos, y hazlo conmigo hasta el final.",
    "mini-why":
      "Antes del paso a paso, entiende el porqué. El resultado no viene de un esfuerzo gigante en un solo día, sino de la constancia: pocos minutos bien hechos, todos los días. Eso es lo que esta lección construye en ti, con calma y sin culpa cuando un día se salga del plan.",
    "mini-cuidado":
      "El error más común es querer hacer todo perfecto el primer día y abandonar el segundo. Aquí es al contrario: hecho con calma vale más que perfecto con prisa. Si hoy rindió poco, mañana continúas donde quedaste, y tu progreso sigue guardado para ti.",
    "mini-suavez":
      "Ahora es tu turno. Repite el paso principal de esta lección una vez más, a tu manera, prestando atención a cada detalle. Después marca la lección como completada y sigue a la próxima cuando estés listo. Estás construyendo tu camino, un día a la vez.",
    "mini-fim":
      "Felicidades por llegar hasta aquí. En la próxima lección continuamos exactamente desde este punto. Descansa, celebra el avance de hoy y vuelve mañana. ¡Hasta pronto!",
    "mini-fim-final":
      "¡Felicidades, completaste la última lección! Ahora toca mantener la rutina que construiste y revisar el camino siempre que lo necesites. Gracias por caminar hasta aquí.",
    "treino-principal-1":
      "Te damos la bienvenida a Emerald Mini Apps. Como todo aquí es automático, esta es la única lección que necesitas ver. Son tres pasos simples: eliges el tema, la inteligencia artificial hace todo y tú apruebas.",
    "treino-principal-2":
      "Paso uno: elige el tema. En el catálogo, toca el asunto que combina contigo. Son temas listos en portugués, español, inglés e italiano, ya con lecciones, quiz y seguimiento del progreso del cliente.",
    "treino-principal-3":
      "Paso dos: la inteligencia artificial hace todo. Coloca tu marca, escribe la página de ventas, arma el embudo de ofertas y prepara los creativos. Tú solo revisas y cambias lo que no combine contigo.",
    "treino-principal-4":
      "Paso tres: aprueba la campaña. La inteligencia artificial crea el píxel, lo instala en la página y arma el anuncio. Revisas el resumen, apruebas el presupuesto y listo: solo queda seguir las ventas. Si quieres detalle, las lecciones opcionales de abajo son cortitas.",
    "treino-marca-1":
      "Personalizar tu marca lleva minutos. En el Editor, nombre, color, logo y precio ya vienen completados por la inteligencia artificial.",
    "treino-marca-2":
      "Cambia solo lo que no combine contigo: el nombre de la mini app, el color principal y las iniciales del logo. La vista previa muestra al instante cómo lo verá el cliente.",
    "treino-marca-3":
      "Revísalo como si fueras el cliente comprando, publica con un clic y toma tu enlace. Listo, la mini app ya es tuya, con tu marca.",
    "treino-pagina-1":
      "La página de ventas se genera automáticamente desde el tema que elegiste. La inteligencia artificial escribe el título, los beneficios y lo que recibe el cliente.",
    "treino-pagina-2":
      "Revisa el precio, la garantía y la promesa: nada de prometer lo que no puedes cumplir. Ajustarlo ahora lleva minutos.",
    "treino-pagina-3":
      "Pega el enlace de tu checkout para recibir el cien por ciento del valor de cada venta, directo en tu cuenta. Después solo queda publicar.",
    "treino-funil-1":
      "El embudo es simple: después de que el cliente compra, ofreces un producto extra que combina. Eso es el upsell. Si lo rechaza, aparece una oferta menor: el downsell.",
    "treino-funil-2":
      "No necesitas armar nada a mano. La inteligencia artificial sugiere los productos correctos para cada etapa, desde tu tema.",
    "treino-funil-3":
      "Revisa las ofertas, aprueba, y el embudo pasa a trabajar solo en cada venta, aumentando el valor de cada cliente.",
    "treino-campanha-1":
      "El píxel es un código que avisa a Meta y a Google quién visitó, quién llegó al checkout y quién compró. Eso es lo que hace que el anuncio encuentre más compradores.",
    "treino-campanha-2":
      "En la pantalla Campaña con IA, la inteligencia artificial crea el píxel, lo instala en la página y arma la campaña entera: público, presupuesto y creativos.",
    "treino-campanha-3":
      "Revisas el resumen y solo apruebas si está todo correcto. Nada se gasta sin tu aprobación. Después, sigue impresiones, clics y ventas todos los días.",
  },
  en: {
    "mini-intro-tail":
      "In this lesson you move one step at a time, with no complications and at your own pace. Take a deep breath, follow the narration and the captions, and do it with me until the end.",
    "mini-why":
      "Before the step-by-step, understand the why. Results do not come from one giant effort in a single day, but from consistency: a few well-done minutes, every day. That is what this lesson builds in you, calmly and with no guilt when a day goes off plan.",
    "mini-cuidado":
      "The most common mistake is wanting everything perfect on day one and quitting on day two. Here it is the opposite: done calmly beats perfect in a hurry. If today was slow, tomorrow you continue where you left off, and your progress stays saved for you.",
    "mini-suavez":
      "Now it is your turn. Repeat this lesson's main step once more, your way, paying attention to every detail. Then mark the lesson as complete and move to the next one when you are ready. You are building your path, one day at a time.",
    "mini-fim":
      "Congratulations on making it this far. In the next lesson, we continue exactly from this point. Rest, celebrate today's progress and come back tomorrow. See you soon!",
    "mini-fim-final":
      "Congratulations, you completed the last lesson! Now keep the routine you built and review the path whenever you need. Thank you for walking all the way here.",
    "treino-principal-1":
      "Welcome to Emerald Mini Apps. Since everything here is automatic, this is the only lesson you need to watch. There are three simple steps: you pick the theme, the artificial intelligence does everything, and you approve.",
    "treino-principal-2":
      "Step one: pick the theme. In the catalog, tap the subject that fits you. The themes are ready in Portuguese, Spanish, English and Italian, already with lessons, a quiz and customer progress tracking.",
    "treino-principal-3":
      "Step two: the artificial intelligence does everything. It applies your brand, writes the sales page, builds the offer funnel and prepares the creatives. You just review and change whatever does not fit you.",
    "treino-principal-4":
      "Step three: approve the campaign. The artificial intelligence creates the pixel, installs it on the page and builds the ad. You review the summary, approve the budget, and that is it: just track your sales. If you want detail, the optional lessons below are short.",
    "treino-marca-1":
      "Customizing your brand takes minutes. In the Editor, name, color, logo and price already come filled in by the artificial intelligence.",
    "treino-marca-2":
      "Change only what does not fit you: the mini app name, the main color and the logo initials. The preview instantly shows how the customer will see it.",
    "treino-marca-3":
      "Review it as if you were the customer buying, publish with one click and grab your link. Done: the mini app is yours, with your brand.",
    "treino-pagina-1":
      "The sales page is generated automatically from the theme you picked. The artificial intelligence writes the headline, the benefits and what the customer receives.",
    "treino-pagina-2":
      "Check the price, the guarantee and the promise: never promise what you cannot deliver. Adjusting it now takes minutes.",
    "treino-pagina-3":
      "Paste your checkout link to receive one hundred percent of every sale, straight into your account. Then just publish.",
    "treino-funil-1":
      "A funnel is simple: after the customer buys, you offer an extra product that fits. That is the upsell. If they decline, a smaller offer appears: the downsell.",
    "treino-funil-2":
      "You do not need to build anything by hand. The artificial intelligence suggests the right products for each stage, based on your theme.",
    "treino-funil-3":
      "Review the offers, approve, and the funnel starts working on its own in every sale, increasing the value of each customer.",
    "treino-campanha-1":
      "A pixel is a code that tells Meta and Google who visited, who reached checkout and who bought. That is what makes the ad find more buyers.",
    "treino-campanha-2":
      "On the Campaign with AI screen, the artificial intelligence creates the pixel, installs it on the page and builds the whole campaign: audience, budget and creatives.",
    "treino-campanha-3":
      "You review the summary and only approve if everything is right. Nothing is spent without your approval. Then track impressions, clicks and sales every day.",
  },
  it: {
    "mini-intro-tail":
      "In questa lezione avanzi un passo alla volta, senza complicazioni e al tuo ritmo. Respira profondamente, segui la narrazione e i sottotitoli, e fallo con me fino alla fine.",
    "mini-why":
      "Prima del passo dopo passo, capisci il perché. I risultati non vengono da uno sforzo gigante in un solo giorno, ma dalla costanza: pochi minuti fatti bene, ogni giorno. È questo che questa lezione costruisce in te, con calma e senza sensi di colpa quando una giornata esce dai piani.",
    "mini-cuidado":
      "L'errore più comune è volere tutto perfetto il primo giorno e mollare il secondo. Qui è il contrario: fatto con calma vale più di perfetto in fretta. Se oggi è andata piano, domani continui da dove hai lasciato, e i tuoi progressi restano salvati per te.",
    "mini-suavez":
      "Ora tocca a te. Ripeti il passo principale di questa lezione ancora una volta, a modo tuo, facendo attenzione a ogni dettaglio. Poi segna la lezione come completata e passa alla prossima quando sei pronto. Stai costruendo il tuo percorso, un giorno alla volta.",
    "mini-fim":
      "Complimenti per essere arrivato fin qui. Nella prossima lezione continuiamo esattamente da questo punto. Riposa, celebra i progressi di oggi e torna domani. A presto!",
    "mini-fim-final":
      "Complimenti, hai completato l'ultima lezione! Ora mantieni la routine che hai costruito e rivedi il percorso ogni volta che ne hai bisogno. Grazie per aver camminato fin qui.",
    "treino-principal-1":
      "Benvenuto in Emerald Mini Apps. Siccome qui è tutto automatico, questa è l'unica lezione che devi guardare. Sono tre passi semplici: scegli il tema, l'intelligenza artificiale fa tutto e tu approvi.",
    "treino-principal-2":
      "Passo uno: scegli il tema. Nel catalogo, tocca l'argomento che fa per te. I temi sono pronti in portoghese, spagnolo, inglese e italiano, già con lezioni, quiz e monitoraggio dei progressi del cliente.",
    "treino-principal-3":
      "Passo due: l'intelligenza artificiale fa tutto. Applica il tuo brand, scrive la pagina di vendita, crea il funnel di offerte e prepara le creatività. Tu controlli e cambi ciò che non fa per te.",
    "treino-principal-4":
      "Passo tre: approva la campagna. L'intelligenza artificiale crea il pixel, lo installa sulla pagina e prepara l'annuncio. Controlli il riepilogo, approvi il budget e basta: segui le tue vendite. Se vuoi i dettagli, le lezioni facoltative qui sotto sono brevi.",
    "treino-marca-1":
      "Personalizzare il tuo brand richiede pochi minuti. Nell'Editor, nome, colore, logo e prezzo sono già compilati dall'intelligenza artificiale.",
    "treino-marca-2":
      "Cambia solo ciò che non fa per te: il nome della mini app, il colore principale e le iniziali del logo. L'anteprima mostra subito come la vedrà il cliente.",
    "treino-marca-3":
      "Controllala come se fossi il cliente che compra, pubblicala con un clic e prendi il tuo link. Fatto: la mini app è tua, con il tuo brand.",
    "treino-pagina-1":
      "La pagina di vendita viene generata automaticamente dal tema che hai scelto. L'intelligenza artificiale scrive il titolo, i benefici e ciò che riceve il cliente.",
    "treino-pagina-2":
      "Controlla prezzo, garanzia e promessa: non promettere mai ciò che non puoi mantenere. Regolarlo ora richiede pochi minuti.",
    "treino-pagina-3":
      "Incolla il link del tuo checkout per ricevere il cento per cento di ogni vendita, direttamente sul tuo conto. Poi pubblica.",
    "treino-funil-1":
      "Un funnel è semplice: dopo che il cliente compra, offri un prodotto extra che si abbina. Questo è l'upsell. Se rifiuta, appare un'offerta più piccola: il downsell.",
    "treino-funil-2":
      "Non devi costruire nulla a mano. L'intelligenza artificiale suggerisce i prodotti giusti per ogni passaggio, in base al tuo tema.",
    "treino-funil-3":
      "Controlla le offerte, approva, e il funnel inizia a lavorare da solo in ogni vendita, aumentando il valore di ogni cliente.",
    "treino-campanha-1":
      "Un pixel è un codice che dice a Meta e a Google chi ha visitato, chi è arrivato al checkout e chi ha comprato. È questo che fa trovare all'annuncio più compratori.",
    "treino-campanha-2":
      "Nella schermata Campagna con IA, l'intelligenza artificiale crea il pixel, lo installa sulla pagina e prepara tutta la campagna: pubblico, budget e creatività.",
    "treino-campanha-3":
      "Controlli il riepilogo e approvi solo se è tutto giusto. Nulla viene speso senza la tua approvazione. Poi segui impressioni, clic e vendite ogni giorno.",
  },
};

const INTRO_TEMPLATES: Record<Lang, (name: string) => string> = {
  pt: (name) => `Bem-vindo a esta aula de ${name}.`,
  es: (name) => `Te damos la bienvenida a esta lección de ${name}.`,
  en: (name) => `Welcome to this ${name} lesson.`,
  it: (name) => `Benvenuto in questa lezione di ${name}.`,
};

function buildSegmentTexts(lang: Lang): Record<string, string> {
  const out: Record<string, string> = { ...FIXED_SEGMENTS[lang] };
  STEP_SETS[lang].forEach((set, s) =>
    set.forEach((step, i) => {
      out[`step-${s}-${i}`] = step;
    }),
  );
  SCENE_ELABORATIONS[lang].forEach((text, i) => {
    out[`elab-${i}`] = text;
  });
  for (const theme of THEMES) {
    out[`intro-${theme.slug}`] = INTRO_TEMPLATES[lang](theme.names[lang]);
    out[`tagline-${theme.slug}`] = theme.taglines[lang];
  }
  return out;
}

export const SEGMENT_TEXTS_BY_LANG: Record<Lang, Record<string, string>> = {
  pt: buildSegmentTexts("pt"),
  es: buildSegmentTexts("es"),
  en: buildSegmentTexts("en"),
  it: buildSegmentTexts("it"),
};

function scene(
  lang: Lang,
  kicker: string,
  title: string,
  segments: string[],
  icon: string,
  points: string[],
): LessonScene {
  const texts = SEGMENT_TEXTS_BY_LANG[lang];
  return {
    kicker,
    title,
    segments,
    icon,
    points,
    text: segments.map((id) => texts[id] ?? "").filter(Boolean).join(" "),
  };
}

const MINI_SCENE_COPY: Record<
  Lang,
  {
    lessonOf: (i: number, total: number) => string;
    introPoints: string[];
    whyKicker: string;
    whyTitle: string;
    whyPoints: string[];
    stepOf: (i: number, total: number) => string;
    stepTitle: (i: number) => string;
    careKicker: string;
    careTitle: string;
    carePoints: string[];
    yourTurnKicker: string;
    yourTurnTitle: string;
    yourTurnPoints: string[];
    closingKicker: string;
    closingTitle: string;
    closingPoints: string[];
    closingFinalPoints: string[];
  }
> = {
  pt: {
    lessonOf: (i, total) => `Aula ${i} de ${total}`,
    introPoints: ["Um passo de cada vez", "No seu ritmo, sem complicação", "Faça junto até o final"],
    whyKicker: "Por que isso importa",
    whyTitle: "Um passo por dia muda tudo",
    whyPoints: ["Constância vence esforço gigante", "Poucos minutos, todos os dias", "Sem culpa se um dia sair do plano"],
    stepOf: (i, total) => `Passo ${i} de ${total}`,
    stepTitle: (i) => `Passo ${i}`,
    careKicker: "Cuidado",
    careTitle: "O erro que mais atrapalha",
    carePoints: ["Perfeito no 1º dia trava", "Feito com calma vale mais", "Continue de onde parou"],
    yourTurnKicker: "Sua vez",
    yourTurnTitle: "Pratique agora",
    yourTurnPoints: ["Repita o passo principal", "Preste atenção nos detalhes", "Marque a aula como concluída"],
    closingKicker: "Fechamento",
    closingTitle: "Você conseguiu",
    closingPoints: ["Celebre o avanço de hoje", "Descanse e volte amanhã", "A próxima continua daqui"],
    closingFinalPoints: ["Você concluiu o caminho", "Mantenha a rotina criada", "Revise sempre que precisar"],
  },
  es: {
    lessonOf: (i, total) => `Lección ${i} de ${total}`,
    introPoints: ["Un paso a la vez", "A tu ritmo, sin complicaciones", "Hazlo junto hasta el final"],
    whyKicker: "Por qué importa",
    whyTitle: "Un paso por día lo cambia todo",
    whyPoints: ["La constancia vence al esfuerzo gigante", "Pocos minutos, todos los días", "Sin culpa si un día se sale del plan"],
    stepOf: (i, total) => `Paso ${i} de ${total}`,
    stepTitle: (i) => `Paso ${i}`,
    careKicker: "Cuidado",
    careTitle: "El error que más estorba",
    carePoints: ["Perfecto el primer día traba", "Hecho con calma vale más", "Continúa donde quedaste"],
    yourTurnKicker: "Tu turno",
    yourTurnTitle: "Practica ahora",
    yourTurnPoints: ["Repite el paso principal", "Presta atención a los detalles", "Marca la lección como completada"],
    closingKicker: "Cierre",
    closingTitle: "Lo lograste",
    closingPoints: ["Celebra el avance de hoy", "Descansa y vuelve mañana", "La próxima continúa desde aquí"],
    closingFinalPoints: ["Completaste el camino", "Mantén la rutina creada", "Revisa siempre que lo necesites"],
  },
  en: {
    lessonOf: (i, total) => `Lesson ${i} of ${total}`,
    introPoints: ["One step at a time", "At your pace, no complications", "Do it along until the end"],
    whyKicker: "Why it matters",
    whyTitle: "One step a day changes everything",
    whyPoints: ["Consistency beats giant effort", "A few minutes, every day", "No guilt if a day goes off plan"],
    stepOf: (i, total) => `Step ${i} of ${total}`,
    stepTitle: (i) => `Step ${i}`,
    careKicker: "Watch out",
    careTitle: "The mistake that gets in the way most",
    carePoints: ["Perfect on day one blocks you", "Done calmly is worth more", "Continue where you left off"],
    yourTurnKicker: "Your turn",
    yourTurnTitle: "Practice now",
    yourTurnPoints: ["Repeat the main step", "Pay attention to the details", "Mark the lesson as complete"],
    closingKicker: "Wrap-up",
    closingTitle: "You did it",
    closingPoints: ["Celebrate today's progress", "Rest and come back tomorrow", "The next one continues from here"],
    closingFinalPoints: ["You completed the path", "Keep the routine you built", "Review whenever you need"],
  },
  it: {
    lessonOf: (i, total) => `Lezione ${i} di ${total}`,
    introPoints: ["Un passo alla volta", "Al tuo ritmo, senza complicazioni", "Fallo insieme fino alla fine"],
    whyKicker: "Perché conta",
    whyTitle: "Un passo al giorno cambia tutto",
    whyPoints: ["La costanza batte lo sforzo gigante", "Pochi minuti, ogni giorno", "Niente sensi di colpa se una giornata esce dai piani"],
    stepOf: (i, total) => `Passo ${i} di ${total}`,
    stepTitle: (i) => `Passo ${i}`,
    careKicker: "Attenzione",
    careTitle: "L'errore che ostacola di più",
    carePoints: ["Perfetto il primo giorno ti blocca", "Fatto con calma vale di più", "Continua da dove hai lasciato"],
    yourTurnKicker: "Tocca a te",
    yourTurnTitle: "Pratica ora",
    yourTurnPoints: ["Ripeti il passo principale", "Fai attenzione ai dettagli", "Segna la lezione come completata"],
    closingKicker: "Conclusione",
    closingTitle: "Ce l'hai fatta",
    closingPoints: ["Celebra i progressi di oggi", "Riposa e torna domani", "La prossima continua da qui"],
    closingFinalPoints: ["Hai completato il percorso", "Mantieni la routine creata", "Rivedilo ogni volta che serve"],
  },
};

export function miniLessonScenes(
  theme: Theme,
  index: number,
  title: string,
  total: number,
  lang: Lang,
): LessonScene[] {
  const copy = MINI_SCENE_COPY[lang];
  const steps = miniLessonSteps(index, lang);
  const setIdx = index % STEP_SETS[lang].length;
  // Tema do catálogo tem abertura gravada com o nome dele; tema criado
  // depois (pelos agentes) usa só o trecho fixo, para a legenda bater
  // exatamente com o que é falado.
  const hasIntro = `intro-${theme.slug}` in SEGMENT_TEXTS_BY_LANG[lang];
  const introSegments = hasIntro
    ? [`intro-${theme.slug}`, `tagline-${theme.slug}`, "mini-intro-tail"]
    : ["mini-intro-tail"];
  return [
    scene(lang, copy.lessonOf(index + 1, total), title, introSegments, theme.icon, copy.introPoints),
    scene(lang, copy.whyKicker, copy.whyTitle, ["mini-why"], "trending", copy.whyPoints),
    ...steps.map((_, i) =>
      scene(
        lang,
        copy.stepOf(i + 1, steps.length),
        copy.stepTitle(i + 1),
        [`step-${setIdx}-${i}`, `elab-${(index + i) % SCENE_ELABORATIONS[lang].length}`],
        STEP_ICONS[i % STEP_ICONS.length] ?? "check",
        STEP_POINTS[lang][setIdx]?.[i] ?? [],
      ),
    ),
    scene(lang, copy.careKicker, copy.careTitle, ["mini-cuidado"], "lightbulb", copy.carePoints),
    scene(lang, copy.yourTurnKicker, copy.yourTurnTitle, ["mini-suavez"], "play", copy.yourTurnPoints),
    scene(
      lang,
      copy.closingKicker,
      copy.closingTitle,
      [index + 1 < total ? "mini-fim" : "mini-fim-final"],
      "crown",
      index + 1 < total ? copy.closingPoints : copy.closingFinalPoints,
    ),
  ];
}

interface TrainingSceneCopy {
  kicker: string;
  title: string;
  points: string[];
}

const TRAINING_SCENE_COPY: Record<Lang, Record<string, TrainingSceneCopy[]>> = {
  pt: {
    "treino-principal": [
      { kicker: "Aula principal", title: "Você escolhe, a IA faz, você aprova", points: ["Tudo automático por aqui", "Três passos simples", "Você só confere e aprova"] },
      { kicker: "Passo 1 de 3", title: "Escolha o tema", points: ["Temas prontos no catálogo", "Português, espanhol, inglês e italiano", "Aulas, quiz e progresso inclusos"] },
      { kicker: "Passo 2 de 3", title: "A IA faz tudo", points: ["Sua marca aplicada", "Página e funil escritos", "Criativos preparados"] },
      { kicker: "Passo 3 de 3", title: "Aprove a campanha", points: ["Pixel criado e instalado", "Você aprova o orçamento", "É só acompanhar as vendas"] },
    ],
    "treino-marca": [
      { kicker: "Aula opcional", title: "Sua marca em minutos", points: ["Nome, cor, logo e preço", "Tudo já vem preenchido", "Personalizar leva minutos"] },
      { kicker: "Confira", title: "Troque só o que quiser", points: ["Nome do mini app", "Cor principal e iniciais", "Prévia mostra na hora"] },
      { kicker: "Publique", title: "Pegue seu link", points: ["Confira como o cliente", "Publique com um clique", "O mini app já é seu"] },
    ],
    "treino-pagina": [
      { kicker: "Aula opcional", title: "Página gerada pela IA", points: ["Gerada a partir do tema", "Título e benefícios escritos", "O que o cliente recebe"] },
      { kicker: "Confira", title: "Preço, garantia e promessa", points: ["Confira o preço", "Garantia clara", "Promessa que você cumpre"] },
      { kicker: "Receba", title: "O checkout é seu", points: ["Cole o link do seu checkout", "100% de cada venda é seu", "Depois é só publicar"] },
    ],
    "treino-funil": [
      { kicker: "Aula opcional", title: "Upsell e downsell, sem jargão", points: ["Upsell: produto extra que combina", "Downsell: oferta menor se recusar", "Simples assim"] },
      { kicker: "Automático", title: "A IA sugere as ofertas", points: ["Nada de montar na mão", "Produtos certos por etapa", "A partir do seu tema"] },
      { kicker: "Aprove", title: "O funil trabalha sozinho", points: ["Confira as ofertas", "Aprove uma vez", "Mais valor por cliente"] },
    ],
    "treino-campanha": [
      { kicker: "Aula opcional", title: "Pixel sem mistério", points: ["Avisa quem visitou", "Quem chegou ao checkout", "E quem comprou"] },
      { kicker: "Automático", title: "A IA monta a campanha", points: ["Pixel criado e instalado", "Público e orçamento prontos", "Criativos incluídos"] },
      { kicker: "Aprove", title: "Nada gasta sem você", points: ["Confira o resumo", "Só aprova se estiver certo", "Acompanhe todo dia"] },
    ],
  },
  es: {
    "treino-principal": [
      { kicker: "Lección principal", title: "Tú eliges, la IA hace, tú apruebas", points: ["Todo automático por aquí", "Tres pasos simples", "Tú solo revisas y apruebas"] },
      { kicker: "Paso 1 de 3", title: "Elige el tema", points: ["Temas listos en el catálogo", "Portugués, español, inglés e italiano", "Lecciones, quiz y progreso incluidos"] },
      { kicker: "Paso 2 de 3", title: "La IA hace todo", points: ["Tu marca aplicada", "Página y embudo escritos", "Creativos preparados"] },
      { kicker: "Paso 3 de 3", title: "Aprueba la campaña", points: ["Píxel creado e instalado", "Tú apruebas el presupuesto", "Solo queda seguir las ventas"] },
    ],
    "treino-marca": [
      { kicker: "Lección opcional", title: "Tu marca en minutos", points: ["Nombre, color, logo y precio", "Todo ya viene completado", "Personalizar lleva minutos"] },
      { kicker: "Revisa", title: "Cambia solo lo que quieras", points: ["Nombre de la mini app", "Color principal e iniciales", "La vista previa lo muestra al instante"] },
      { kicker: "Publica", title: "Toma tu enlace", points: ["Revísalo como el cliente", "Publica con un clic", "La mini app ya es tuya"] },
    ],
    "treino-pagina": [
      { kicker: "Lección opcional", title: "Página generada por la IA", points: ["Generada desde el tema", "Título y beneficios escritos", "Lo que recibe el cliente"] },
      { kicker: "Revisa", title: "Precio, garantía y promesa", points: ["Revisa el precio", "Garantía clara", "Promesa que sí cumples"] },
      { kicker: "Recibe", title: "El checkout es tuyo", points: ["Pega el enlace de tu checkout", "El 100% de cada venta es tuyo", "Después solo queda publicar"] },
    ],
    "treino-funil": [
      { kicker: "Lección opcional", title: "Upsell y downsell, sin jerga", points: ["Upsell: producto extra que combina", "Downsell: oferta menor si rechaza", "Así de simple"] },
      { kicker: "Automático", title: "La IA sugiere las ofertas", points: ["Nada de armar a mano", "Productos correctos por etapa", "Desde tu tema"] },
      { kicker: "Aprueba", title: "El embudo trabaja solo", points: ["Revisa las ofertas", "Aprueba una vez", "Más valor por cliente"] },
    ],
    "treino-campanha": [
      { kicker: "Lección opcional", title: "Píxel sin misterio", points: ["Avisa quién visitó", "Quién llegó al checkout", "Y quién compró"] },
      { kicker: "Automático", title: "La IA arma la campaña", points: ["Píxel creado e instalado", "Público y presupuesto listos", "Creativos incluidos"] },
      { kicker: "Aprueba", title: "Nada se gasta sin ti", points: ["Revisa el resumen", "Solo aprueba si está correcto", "Síguelo todos los días"] },
    ],
  },
  en: {
    "treino-principal": [
      { kicker: "Main lesson", title: "You pick, the AI builds, you approve", points: ["Everything is automatic here", "Three simple steps", "You just review and approve"] },
      { kicker: "Step 1 of 3", title: "Pick the theme", points: ["Ready themes in the catalog", "Portuguese, Spanish, English and Italian", "Lessons, quiz and progress included"] },
      { kicker: "Step 2 of 3", title: "The AI does everything", points: ["Your brand applied", "Page and funnel written", "Creatives prepared"] },
      { kicker: "Step 3 of 3", title: "Approve the campaign", points: ["Pixel created and installed", "You approve the budget", "Just track your sales"] },
    ],
    "treino-marca": [
      { kicker: "Optional lesson", title: "Your brand in minutes", points: ["Name, color, logo and price", "Everything pre-filled", "Customizing takes minutes"] },
      { kicker: "Review", title: "Change only what you want", points: ["Mini app name", "Main color and initials", "Preview shows it instantly"] },
      { kicker: "Publish", title: "Grab your link", points: ["Review it like the customer", "Publish with one click", "The mini app is yours"] },
    ],
    "treino-pagina": [
      { kicker: "Optional lesson", title: "Page generated by the AI", points: ["Generated from the theme", "Headline and benefits written", "What the customer receives"] },
      { kicker: "Review", title: "Price, guarantee and promise", points: ["Check the price", "Clear guarantee", "A promise you can keep"] },
      { kicker: "Get paid", title: "The checkout is yours", points: ["Paste your checkout link", "100% of every sale is yours", "Then just publish"] },
    ],
    "treino-funil": [
      { kicker: "Optional lesson", title: "Upsell and downsell, no jargon", points: ["Upsell: a fitting extra product", "Downsell: a smaller offer if they decline", "That simple"] },
      { kicker: "Automatic", title: "The AI suggests the offers", points: ["No building by hand", "Right products per stage", "Based on your theme"] },
      { kicker: "Approve", title: "The funnel works on its own", points: ["Review the offers", "Approve once", "More value per customer"] },
    ],
    "treino-campanha": [
      { kicker: "Optional lesson", title: "Pixel, no mystery", points: ["Reports who visited", "Who reached checkout", "And who bought"] },
      { kicker: "Automatic", title: "The AI builds the campaign", points: ["Pixel created and installed", "Audience and budget ready", "Creatives included"] },
      { kicker: "Approve", title: "Nothing is spent without you", points: ["Review the summary", "Only approve if it is right", "Track it every day"] },
    ],
  },
  it: {
    "treino-principal": [
      { kicker: "Lezione principale", title: "Tu scegli, l'IA crea, tu approvi", points: ["Qui è tutto automatico", "Tre passi semplici", "Tu controlli e approvi"] },
      { kicker: "Passo 1 di 3", title: "Scegli il tema", points: ["Temi pronti nel catalogo", "Portoghese, spagnolo, inglese e italiano", "Lezioni, quiz e progressi inclusi"] },
      { kicker: "Passo 2 di 3", title: "L'IA fa tutto", points: ["Il tuo brand applicato", "Pagina e funnel scritti", "Creatività preparate"] },
      { kicker: "Passo 3 di 3", title: "Approva la campagna", points: ["Pixel creato e installato", "Tu approvi il budget", "Segui le tue vendite"] },
    ],
    "treino-marca": [
      { kicker: "Lezione facoltativa", title: "Il tuo brand in pochi minuti", points: ["Nome, colore, logo e prezzo", "Tutto già compilato", "Personalizzare richiede pochi minuti"] },
      { kicker: "Controlla", title: "Cambia solo ciò che vuoi", points: ["Nome della mini app", "Colore principale e iniziali", "L'anteprima lo mostra subito"] },
      { kicker: "Pubblica", title: "Prendi il tuo link", points: ["Controllala come il cliente", "Pubblica con un clic", "La mini app è tua"] },
    ],
    "treino-pagina": [
      { kicker: "Lezione facoltativa", title: "Pagina generata dall'IA", points: ["Generata dal tema", "Titolo e benefici scritti", "Ciò che riceve il cliente"] },
      { kicker: "Controlla", title: "Prezzo, garanzia e promessa", points: ["Controlla il prezzo", "Garanzia chiara", "Una promessa che puoi mantenere"] },
      { kicker: "Ricevi", title: "Il checkout è tuo", points: ["Incolla il link del tuo checkout", "Il 100% di ogni vendita è tuo", "Poi pubblica"] },
    ],
    "treino-funil": [
      { kicker: "Lezione facoltativa", title: "Upsell e downsell, senza gergo", points: ["Upsell: un prodotto extra che si abbina", "Downsell: un'offerta più piccola se rifiuta", "Così semplice"] },
      { kicker: "Automatico", title: "L'IA suggerisce le offerte", points: ["Niente da costruire a mano", "Prodotti giusti per ogni passaggio", "In base al tuo tema"] },
      { kicker: "Approva", title: "Il funnel lavora da solo", points: ["Controlla le offerte", "Approva una volta", "Più valore per cliente"] },
    ],
    "treino-campanha": [
      { kicker: "Lezione facoltativa", title: "Pixel, senza misteri", points: ["Segnala chi ha visitato", "Chi è arrivato al checkout", "E chi ha comprato"] },
      { kicker: "Automatico", title: "L'IA prepara la campagna", points: ["Pixel creato e installato", "Pubblico e budget pronti", "Creatività incluse"] },
      { kicker: "Approva", title: "Nulla viene speso senza di te", points: ["Controlla il riepilogo", "Approva solo se è giusto", "Seguilo ogni giorno"] },
    ],
  },
};

const TRAINING_SCENE_SEGMENTS: Record<string, Array<{ segment: string; icon: string }>> = {
  "treino-principal": [
    { segment: "treino-principal-1", icon: "sparkles" },
    { segment: "treino-principal-2", icon: "layout" },
    { segment: "treino-principal-3", icon: "wand" },
    { segment: "treino-principal-4", icon: "megaphone" },
  ],
  "treino-marca": [
    { segment: "treino-marca-1", icon: "palette" },
    { segment: "treino-marca-2", icon: "pen" },
    { segment: "treino-marca-3", icon: "link" },
  ],
  "treino-pagina": [
    { segment: "treino-pagina-1", icon: "layout" },
    { segment: "treino-pagina-2", icon: "check" },
    { segment: "treino-pagina-3", icon: "wallet" },
  ],
  "treino-funil": [
    { segment: "treino-funil-1", icon: "funnel" },
    { segment: "treino-funil-2", icon: "sparkles" },
    { segment: "treino-funil-3", icon: "trending" },
  ],
  "treino-campanha": [
    { segment: "treino-campanha-1", icon: "target" },
    { segment: "treino-campanha-2", icon: "megaphone" },
    { segment: "treino-campanha-3", icon: "chart" },
  ],
};

export function trainingLessonScenes(lesson: { id: string }, lang: Lang): LessonScene[] {
  const segments = TRAINING_SCENE_SEGMENTS[lesson.id] ?? [];
  const copy = TRAINING_SCENE_COPY[lang][lesson.id] ?? [];
  return segments.map((s, i) => {
    const c = copy[i] ?? { kicker: "", title: "", points: [] };
    return scene(lang, c.kicker, c.title, [s.segment], s.icon, c.points);
  });
}
