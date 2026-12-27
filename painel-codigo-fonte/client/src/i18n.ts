// Idioma da plataforma (PT/ES/EN/IT).
//
// O painel inteiro foi escrito em português; este módulo traduz a
// interface para espanhol, inglês e italiano sem recarregar a página: um
// dicionário completo (texto em português -> [espanhol, inglês, italiano]) mais regras para
// textos com números e nomes no meio. Conteúdo já localizado na origem
// (temas, aulas, página de vendas, criativos) não passa por aqui — ele
// já nasce no idioma certo. Texto digitado pelo dono (nome do app,
// marca, mensagens salvas) nunca é traduzido: só nós de texto e os
// atributos placeholder/aria-label/title/alt entram, e valores de
// campos ficam intactos.

import { useEffect } from "react";
import type { Lang } from "./data";

type Trio = [es: string, en: string, it: string];

/** Regras para textos montados com números/nomes (ordem importa). */
const PATTERNS: Array<{
  re: RegExp;
  es: string;
  en: string;
  it: string;
}> = [
  // Contagens do catálogo e do dashboard
  { re: /^(\d+) temas × 4 idiomas = (\d+) versões prontas\. Escolha um tema e a IA faz o resto: sua marca, página, funil e campanha\.$/,
    es: "$1 temas × 4 idiomas = $2 versiones listas. Elige un tema y la IA hace el resto: tu marca, página, embudo y campaña.",
    en: "$1 themes × 4 languages = $2 ready versions. Pick a theme and the AI does the rest: your brand, page, funnel and campaign.", it: "$1 temi × 4 lingue = $2 versioni pronte. Scegli un tema e l'IA fa il resto: il tuo brand, pagina, funnel e campagna." },
  { re: /^versões de mini apps \((\d+) temas × 4 idiomas\)$/,
    es: "versiones de mini apps ($1 temas × 4 idiomas)",
    en: "mini app versions ($1 themes × 4 languages)", it: "versioni di mini app ($1 temi × 4 lingue)" },
  { re: /^aulas curtas de treinamento \((\d+) concluídas\)$/,
    es: "lecciones cortas de entrenamiento ($1 completadas)",
    en: "short training lessons ($1 completed)", it: "lezioni brevi di formazione ($1 completate)" },
  { re: /^(\d+) temas prontos em 4 idiomas$/,
    es: "$1 temas listos en 4 idiomas", en: "$1 ready themes in 4 languages", it: "$1 temi pronti in 4 lingue" },
  { re: /^(\d+) criativos \((\d+) temas × 4 idiomas × 2 versões\)\. A IA já marcou os melhores para você começar\.$/,
    es: "$1 creativos ($2 temas × 4 idiomas × 2 versiones). La IA ya marcó los mejores para que empieces.",
    en: "$1 creatives ($2 themes × 4 languages × 2 versions). The AI already marked the best ones for you to start.", it: "$1 creatività ($2 temi × 4 lingue × 2 versioni). L'IA ha già segnato le migliori per iniziare." },
  { re: /^(\d+) materiais \((\d+) temas × 4 idiomas × 3 tipos\): capa, kit de checkout e entregável para baixar\.$/,
    es: "$1 materiales ($2 temas × 4 idiomas × 3 tipos): portada, kit de checkout y entregable para descargar.",
    en: "$1 materials ($2 themes × 4 languages × 3 types): cover, checkout kit and deliverable to download.", it: "$1 materiali ($2 temi × 4 lingue × 3 tipi): copertina, kit di checkout e contenuto da scaricare." },
  { re: /^Como é tudo automático, nada de trilha longa: 1 aula principal e 4 curtinhas opcionais\. (\d+) de (\d+) concluídas\.$/,
    es: "Como todo es automático, nada de ruta larga: 1 lección principal y 4 cortitas opcionales. $1 de $2 completadas.",
    en: "Since everything is automatic, no long track: 1 main lesson and 4 short optional ones. $1 of $2 completed.", it: "Siccome è tutto automatico, niente percorso lungo: 1 lezione principale e 4 brevi facoltative. $1 di $2 completate." },
  { re: /^(\d+) mini apps \((\d+) temas × 4 idiomas\)$/,
    es: "$1 mini apps ($2 temas × 4 idiomas)", en: "$1 mini apps ($2 themes × 4 languages)", it: "$1 mini app ($2 temi × 4 lingue)" },
  { re: /^(\d+) módulos · (\d+) aulas · preço sugerido (.+)$/,
    es: "$1 módulos · $2 lecciones · precio sugerido $3",
    en: "$1 modules · $2 lessons · suggested price $3", it: "$1 moduli · $2 lezioni · prezzo consigliato $3" },
  { re: /^(\d+) módulos · (\d+) aulas · quiz de perfil · áudios guiados$/,
    es: "$1 módulos · $2 lecciones · quiz de perfil · audios guiados",
    en: "$1 modules · $2 lessons · profile quiz · guided audios", it: "$1 moduli · $2 lezioni · quiz del profilo · audio guidati" },
  { re: /^Mostrar mais criativos \((\d+) restantes\)$/,
    es: "Mostrar más creativos ($1 restantes)", en: "Show more creatives ($1 remaining)", it: "Mostra altre creatività ($1 rimanenti)" },
  { re: /^Mostrando 18 de (\d+) temas — use a busca para encontrar o seu\.$/,
    es: "Mostrando 18 de $1 temas: usa la búsqueda para encontrar el tuyo.",
    en: "Showing 18 of $1 themes — use search to find yours.", it: "Mostrando 18 di $1 temi — usa la ricerca per trovare il tuo." },
  // Minhas Páginas / Assinantes / Guia
  { re: /^(\d+) (página gerada|páginas geradas) · (\d+) publicada(s)? · (\d+) em rascunho\.$/,
    es: "$1 páginas generadas · $3 publicadas · $5 en borrador.",
    en: "$1 generated pages · $3 published · $5 in draft.", it: "$1 pagine generate · $3 pubblicate · $5 in bozza." },
  { re: /^Mostrando (\d+) de (\d+) clientes$/,
    es: "Mostrando $1 de $2 clientes", en: "Showing $1 of $2 customers", it: "Mostrando $1 di $2 clienti" },
  { re: /^(\d+) de (\d+) passos · (\d+)%$/,
    es: "$1 de $2 pasos · $3%", en: "$1 of $2 steps · $3%", it: "$1 di $2 passi · $3%" },
  { re: /^Ajustes em massa: aplique de uma vez em todos os seus (\d+) mini apps? salvos\.$/,
    es: "Ajustes en masa: aplícalos de una vez en todas tus $1 mini apps guardadas.",
    en: "Bulk settings: apply them at once to all your $1 saved mini apps.", it: "Impostazioni in massa: applicale in una volta a tutte le tue $1 mini app salvate." },
  { re: /^Aplicar em (\d+) mini apps?$/,
    es: "Aplicar en $1 mini apps", en: "Apply to $1 mini apps", it: "Applica a $1 mini app" },
  { re: /^Ajustes aplicados em (\d+) mini apps?\.$/,
    es: "Ajustes aplicados en $1 mini apps.", en: "Settings applied to $1 mini apps.", it: "Impostazioni applicate a $1 mini app." },
  // Aulas e prévia
  { re: /^Aula (\d+) de (\d+)$/, es: "Lección $1 de $2", en: "Lesson $1 of $2", it: "Lezione $1 di $2" },
  { re: /^Aula (\d+) — (.+)$/, es: "Lección $1 — $2", en: "Lesson $1 — $2", it: "Lezione $1 — $2" },
  { re: /^Aula (\d+) bloqueada$/, es: "Lección $1 bloqueada", en: "Lesson $1 locked", it: "Lezione $1 bloccata" },
  { re: /^Concluir e ir para a Aula (\d+)$/,
    es: "Completar e ir a la Lección $1", en: "Complete and go to Lesson $1", it: "Completa e vai alla Lezione $1" },
  { re: /^(\d+) de (\d+) aulas concluídas$/,
    es: "$1 de $2 lecciones completadas", en: "$1 of $2 lessons completed", it: "$1 di $2 lezioni completate" },
  { re: /^As (\d+) aulas liberam logo depois da compra\.$/,
    es: "Las $1 lecciones se liberan justo después de la compra.",
    en: "All $1 lessons unlock right after purchase.", it: "Tutte le $1 lezioni si sbloccano subito dopo l'acquisto." },
  { re: /^Quiz de perfil · pergunta (\d+) de (\d+)$/,
    es: "Quiz de perfil · pregunta $1 de $2", en: "Profile quiz · question $1 of $2", it: "Quiz del profilo · domanda $1 di $2" },
  { re: /^Próxima transmissão: (.+), às 10h$/,
    es: "Próxima transmisión: $1, a las 10h", en: "Next broadcast: $1, at 10 AM", it: "Prossima trasmissione: $1, alle 10:00" },
  { re: /^(.+) · replay \(demonstração\)$/,
    es: "$1 · repetición (demostración)", en: "$1 · replay (demo)", it: "$1 · replay (demo)" },
  // Editor / campanha / premium
  { re: /^Editor: (.+)$/, es: "Editor: $1", en: "Editor: $1", it: "Editor: $1" },
  { re: /^Orçamento por dia: (.+)$/, es: "Presupuesto por día: $1", en: "Budget per day: $1", it: "Budget al giorno: $1" },
  { re: /^(.+)\/dia · pixel (instalado e conferido|ainda não instalado)$/,
    es: "$1/día · píxel $2", en: "$1/day · pixel $2", it: "$1/giorno · pixel $2" },
  { re: /^Comissão de (\d+)% sobre cada venda pelo seu link, paga na sua conta\.$/,
    es: "Comisión del $1% sobre cada venta por tu enlace, pagada en tu cuenta.",
    en: "$1% commission on every sale through your link, paid into your account.", it: "Commissione del $1% su ogni vendita tramite il tuo link, pagata sul tuo conto." },
  { re: /^Anúncio 1 — “Conheça o (.+)” \(imagem \+ texto pronto\)$/,
    es: "Anuncio 1 — “Conoce $1” (imagen + texto listo)",
    en: "Ad 1 — “Meet $1” (image + ready copy)", it: "Annuncio 1 — “Conosci $1” (immagine + testo pronto)" },
  { re: /^Vídeo de apresentação do (.+) \(1 min\)$/,
    es: "Video de presentación de $1 (1 min)", en: "$1 presentation video (1 min)", it: "Video di presentazione di $1 (1 min)" },
  { re: /^Legenda pronta: “Se você quer avançar de verdade, o (.+) foi feito para você\. Link na bio\.”$/,
    es: "Texto listo: “Si quieres avanzar de verdad, $1 fue hecho para ti. Enlace en la bio.”",
    en: "Ready caption: “If you really want to move forward, $1 was made for you. Link in bio.”", it: "Didascalia pronta: “Se vuoi davvero avanzare, $1 è stato creato per te. Link in bio.”" },
  { re: /^Mensagem de WhatsApp: “Oi! Lembrei de você: abriu a turma do (.+)\. Quer que eu te mande os detalhes\?”$/,
    es: "Mensaje de WhatsApp: “¡Hola! Me acordé de ti: abrió el grupo de $1. ¿Quieres que te mande los detalles?”",
    en: "WhatsApp message: “Hi! I thought of you: enrollment opened for $1. Want me to send you the details?”", it: "Messaggio WhatsApp: “Ciao! Ho pensato a te: si sono aperte le iscrizioni per $1. Vuoi che ti mandi i dettagli?”" },
  { re: /^Identidade do (.+): use as cores oficiais e a assinatura sonora nos seus vídeos\.$/,
    es: "Identidad de $1: usa los colores oficiales y la firma sonora en tus videos.",
    en: "$1 identity: use the official colors and sound signature in your videos.", it: "Identità di $1: usa i colori ufficiali e la firma sonora nei tuoi video." },
  { re: /^Central do parceiro — (.+)$/, es: "Central del socio — $1", en: "Partner center — $1", it: "Centro partner — $1" },
  // Toasts e avisos com nome/valor no meio
  { re: /^Idioma da plataforma: (.+)\.$/, es: "Idioma de la plataforma: $1.", en: "Platform language: $1.", it: "Lingua della piattaforma: $1." },
  { re: /^Afiliação registrada \(demonstração\): (.+)\.$/,
    es: "Afiliación registrada (demostración): $1.", en: "Affiliation registered (demo): $1.", it: "Affiliazione registrata (demo): $1." },
  { re: /^Seção “(.+)” salva\.$/, es: "Sección “$1” guardada.", en: "Section “$1” saved.", it: "Sezione “$1” salvata." },
  { re: /^Demonstração: (.+) seria baixado aqui\.$/,
    es: "Demostración: $1 se descargaría aquí.", en: "Demo: $1 would be downloaded here.", it: "Demo: $1 verrebbe scaricato qui." },
  { re: /^Cor (.+) copiada!$/, es: "¡Color $1 copiado!", en: "Color $1 copied!", it: "Colore $1 copiato!" },
  { re: /^Vamos te lembrar em (.+) antes de começar \(demonstração\)\.$/,
    es: "Te recordaremos en $1 antes de empezar (demostración).",
    en: "We will remind you at $1 before it starts (demo).", it: "Ti ricorderemo a $1 prima che inizi (demo)." },
  { re: /^Lembrete ligado: avisaremos (.+) antes da live \(demonstração\)\.$/,
    es: "Recordatorio activado: avisaremos a $1 antes de la live (demostración).",
    en: "Reminder on: we will notify $1 before the live (demo).", it: "Promemoria attivo: avviseremo $1 prima della live (demo)." },
  { re: /^Demonstração: aqui abriria seu checkout \((.+)\)\.$/,
    es: "Demostración: aquí se abriría tu checkout ($1).",
    en: "Demo: your checkout would open here ($1).", it: "Demo: il tuo checkout si aprirebbe qui ($1)." },
  // Rótulos acessíveis com nome no meio
  { re: /^Prévia de (.+)$/, es: "Vista previa de $1", en: "Preview of $1", it: "Anteprima di $1" },
  { re: /^Prévia: (.+)$/, es: "Vista previa: $1", en: "Preview: $1", it: "Anteprima: $1" },
  { re: /^Prévia do mini app (.+)$/, es: "Vista previa de la mini app $1", en: "Preview of the $1 mini app", it: "Anteprima della mini app $1" },
  { re: /^Personalizar (.+) com IA$/, es: "Personalizar $1 con IA", en: "Customize $1 with AI", it: "Personalizza $1 con IA" },
  { re: /^Remover tema (.+)$/, es: "Quitar tema $1", en: "Remove theme $1", it: "Rimuovi tema $1" },
  { re: /^Copiar link da página (.+)$/, es: "Copiar enlace de la página $1", en: "Copy link of page $1", it: "Copia link della pagina $1" },
  { re: /^Abrir página (.+)$/, es: "Abrir página $1", en: "Open page $1", it: "Apri pagina $1" },
  { re: /^Voltar (.+) para rascunho$/, es: "Volver $1 a borrador", en: "Move $1 back to draft", it: "Riporta $1 in bozza" },
  { re: /^Publicar (.+)$/, es: "Publicar $1", en: "Publish $1", it: "Pubblica $1" },
  { re: /^Excluir página (.+)$/, es: "Eliminar página $1", en: "Delete page $1", it: "Elimina pagina $1" },
  { re: /^Assistir replay: (.+)$/, es: "Ver repetición: $1", en: "Watch replay: $1", it: "Guarda replay: $1" },
  { re: /^Ligar mensagem: (.+)$/, es: "Activar mensaje: $1", en: "Turn on message: $1", it: "Attiva messaggio: $1" },
  { re: /^Texto da mensagem: (.+)$/, es: "Texto del mensaje: $1", en: "Message text: $1", it: "Testo del messaggio: $1" },
  { re: /^Conteúdo da seção (.+)$/, es: "Contenido de la sección $1", en: "Content of section $1", it: "Contenuto della sezione $1" },
  { re: /^Cor em massa (.+)$/, es: "Color en masa $1", en: "Bulk color $1", it: "Colore in massa $1" },
  { re: /^Cor (.+)$/, es: "Color $1", en: "Color $1", it: "Colore $1" },
  { re: /^Baixar arquivo (.+)$/, es: "Descargar archivo $1", en: "Download file $1", it: "Scarica file $1" },
  { re: /^Excluir arquivo (.+)$/, es: "Eliminar archivo $1", en: "Delete file $1", it: "Elimina file $1" },
  { re: /^Tema do (.+)$/, es: "Tema de $1", en: "Theme for $1", it: "Tema per $1" },
  { re: /^Preço do (.+) \(R\$\)$/, es: "Precio de $1 (R$)", en: "Price for $1 (R$)", it: "Prezzo per $1 (R$)" },
  { re: /^Copiar criativo de (.+) versão (\d+)$/,
    es: "Copiar creativo de $1 versión $2", en: "Copy $1 creative version $2", it: "Copia creatività di $1 versione $2" },
  { re: /^Anunciar (.+) com IA$/, es: "Anunciar $1 con IA", en: "Advertise $1 with AI", it: "Pubblicizza $1 con IA" },
  { re: /^Baixar (.+) de (.+)$/, es: "Descargar $1 de $2", en: "Download $1 of $2", it: "Scarica $1 di $2" },
  { re: /^Desmarcar aula (.+)$/, es: "Desmarcar lección $1", en: "Unmark lesson $1", it: "Deseleziona lezione $1" },
  { re: /^Marcar aula (.+) como concluída$/,
    es: "Marcar lección $1 como completada", en: "Mark lesson $1 as complete", it: "Segna lezione $1 come completata" },
  { re: /^Fechar aula (.+)$/, es: "Cerrar lección $1", en: "Close lesson $1", it: "Chiudi lezione $1" },
  { re: /^Abrir aula (.+)$/, es: "Abrir lección $1", en: "Open lesson $1", it: "Apri lezione $1" },
  { re: /^Marcar passo concluído: (.+)$/,
    es: "Marcar paso completado: $1", en: "Mark step as done: $1", it: "Segna passo come fatto: $1" },
  { re: /^Abrir tela do passo: (.+)$/, es: "Abrir pantalla del paso: $1", en: "Open step screen: $1", it: "Apri schermata del passo: $1" },
  { re: /^Você já é afiliado de (.+)$/, es: "Ya eres afiliado de $1", en: "You are already an affiliate of $1", it: "Sei già affiliato di $1" },
  { re: /^Quero me afiliar ao (.+)$/, es: "Quiero afiliarme a $1", en: "I want to affiliate with $1", it: "Voglio affiliarmi a $1" },
  { re: /^Abrir central do parceiro do (.+)$/,
    es: "Abrir central del socio de $1", en: "Open partner center for $1", it: "Apri centro partner di $1" },
  { re: /^Baixar (.+)$/, es: "Descargar $1", en: "Download $1", it: "Scarica $1" },
  { re: /^Usar (.+)$/, es: "Usar $1", en: "Use $1", it: "Usa $1" },
  { re: /^Copiar cor (.+)$/, es: "Copiar color $1", en: "Copy color $1", it: "Copia colore $1" },
  { re: /^Editar (.+)$/, es: "Editar $1", en: "Edit $1", it: "Modifica $1" },
  { re: /^Página de vendas de (.+)$/, es: "Página de ventas de $1", en: "Sales page for $1", it: "Pagina di vendita per $1" },
  { re: /^Funil de (.+)$/, es: "Embudo de $1", en: "Funnel for $1", it: "Funnel per $1" },
  { re: /^Campanha de (.+)$/, es: "Campaña de $1", en: "Campaign for $1", it: "Campagna per $1" },
  { re: /^Excluir (.+)$/, es: "Eliminar $1", en: "Delete $1", it: "Elimina $1" },
  { re: /^Idioma da plataforma: (.+)$/, es: "Idioma de la plataforma: $1", en: "Platform language: $1", it: "Lingua della piattaforma: $1" },
  { re: /^Player da aula (.+)$/, es: "Reproductor de la lección $1", en: "Player for lesson $1", it: "Player della lezione $1" },
  { re: /^Áudio da aula (.+)$/, es: "Audio de la lección $1", en: "Audio for lesson $1", it: "Audio della lezione $1" },
  { re: /^Assistir de novo: (.+)$/, es: "Ver de nuevo: $1", en: "Watch again: $1", it: "Guarda di nuovo: $1" },
  { re: /^Pausar aula (.+)$/, es: "Pausar lección $1", en: "Pause lesson $1", it: "Metti in pausa la lezione $1" },
  { re: /^Assistir aula (.+)$/, es: "Ver lección $1", en: "Watch lesson $1", it: "Guarda la lezione $1" },
  { re: /^Capa do mini app (.+)$/, es: "Portada de la mini app $1", en: "Cover of the $1 mini app", it: "Copertina della mini app $1" },
  { re: /^Abrir a Aula 1 de (.+) para testar$/,
    es: "Abrir la Lección 1 de $1 para probar", en: "Open Lesson 1 of $1 to test", it: "Apri la Lezione 1 di $1 per provare" },
  { re: /^Abrir (.+) de (.+) para testar$/,
    es: "Abrir $1 de $2 para probar", en: "Open $1 of $2 to test", it: "Apri $1 di $2 per provare" },
  { re: /^Aula (\d+) — (.+) \(bloqueada, libera após a compra\)$/,
    es: "Lección $1 — $2 (bloqueada, se libera tras la compra)",
    en: "Lesson $1 — $2 (locked, unlocks after purchase)", it: "Lezione $1 — $2 (bloccata, si sblocca dopo l'acquisto)" },
  { re: /^Abrir Aula (\d+) — (.+)$/, es: "Abrir Lección $1 — $2", en: "Open Lesson $1 — $2", it: "Apri Lezione $1 — $2" },
  // Valores em reais dentro de frases (formato do idioma)
  { re: /R\$ (\d{1,3}(?:\.\d{3})*),(\d{2})/g, es: "R$ $1,$2", en: "R$$$1.$2", it: "R$ $1,$2" },
];

const DICT: Record<string, Trio> = {
  // Menu e navegação
  "Início": ["Inicio", "Home", "Home"],
  "Emerald Mini Apps": ["Emerald Mini Apps", "Emerald Mini Apps", "Emerald Mini Apps"],
  "Meus Apps": ["Mis Apps", "My Apps", "Le Mie App"],
  "Mini Apps": ["Mini Apps", "Mini Apps", "Mini App"],
  "Editor": ["Editor", "Editor", "Editor"],
  "Gerar Página": ["Generar Página", "Generate Page", "Genera Pagina"],
  "Minhas Páginas": ["Mis Páginas", "My Pages", "Le Mie Pagine"],
  "Funil de Upsells": ["Embudo de Upsells", "Upsell Funnel", "Funnel di Upsell"],
  "Funil": ["Embudo", "Funnel", "Funnel"],
  "Criativos": ["Creativos", "Creatives", "Creatività"],
  "Materiais Extras": ["Materiales Extra", "Extra Materials", "Materiali Extra"],
  "Assinantes": ["Suscriptores", "Subscribers", "Abbonati"],
  "Campanha com IA": ["Campaña con IA", "Campaign with AI", "Campagna con IA"],
  "Campanha": ["Campaña", "Campaign", "Campagna"],
  "Treinamento rápido": ["Entrenamiento rápido", "Quick training", "Formazione rapida"],
  "Bastidores ao Vivo": ["Detrás de Cámaras en Vivo", "Live Behind the Scenes", "Dietro le Quinte dal Vivo"],
  "Comunidade": ["Comunidad", "Community", "Comunità"],
  "Sua Opinião": ["Tu Opinión", "Your Opinion", "La Tua Opinione"],
  "Guia Completo": ["Guía Completa", "Complete Guide", "Guida Completa"],
  "Produtos Premium": ["Productos Premium", "Premium Products", "Prodotti Premium"],
  "Os 15 Agentes": ["Los 15 Agentes", "The 15 Agents", "I 15 Agenti"],
  "Ajuda": ["Ayuda", "Help", "Aiuto"],
  "Minha Conta": ["Mi Cuenta", "My Account", "Il Mio Account"],
  "Sair da conta": ["Salir de la cuenta", "Log out", "Esci dall'account"],
  "Idioma": ["Idioma", "Language", "Lingua"],
  "Idioma da plataforma": ["Idioma de la plataforma", "Platform language", "Lingua della piattaforma"],
  "Menu": ["Menú", "Menu", "Menu"],
  "Mais": ["Más", "More", "Altro"],
  "Menu completo": ["Menú completo", "Full menu", "Menu completo"],
  "Menu principal": ["Menú principal", "Main menu", "Menu principale"],
  "Abrir menu completo": ["Abrir menú completo", "Open full menu", "Apri menu completo"],
  "Fechar menu": ["Cerrar menú", "Close menu", "Chiudi menu"],
  "Mais opções do menu": ["Más opciones del menú", "More menu options", "Altre opzioni del menu"],
  "Navegação rápida": ["Navegación rápida", "Quick navigation", "Navigazione rapida"],
  "QUA 10H": ["MIÉ 10H", "WED 10AM", "MER 10:00"],
  "AO VIVO": ["EN VIVO", "LIVE", "DAL VIVO"],
  "Ao vivo agora": ["En vivo ahora", "Live now", "Dal vivo ora"],
  "Nível Raiz · 2 de 3": ["Nivel Raíz · 2 de 3", "Root Level · 2 of 3", "Livello Radice · 2 di 3"],
  "Nível Raiz · Nível 2 de 3": ["Nivel Raíz · Nivel 2 de 3", "Root Level · Level 2 of 3", "Livello Radice · Livello 2 di 3"],
  "Emerald Mini Apps · Nível Raiz": ["Emerald Mini Apps · Nivel Raíz", "Emerald Mini Apps · Root Level", "Emerald Mini Apps · Livello Radice"],
  "Raiz": ["Raíz", "Root", "Radice"],
  "Próximo: Copas (Nível 3)": ["Siguiente: Copas (Nivel 3)", "Next: Canopy (Level 3)", "Prossimo: Chioma (Livello 3)"],
  "Progresso do nível Raiz": ["Progreso del nivel Raíz", "Root level progress", "Progresso del livello Radice"],
  "Você escolhe, a IA faz, você aprova.": ["Tú eliges, la IA hace, tú apruebas.", "You pick, the AI builds, you approve.", "Tu scegli, l'IA crea, tu approvi."],
  // Botões e ações comuns
  "Abrir": ["Abrir", "Open", "Apri"],
  "Editar": ["Editar", "Edit", "Modifica"],
  "Excluir": ["Eliminar", "Delete", "Elimina"],
  "Copiar": ["Copiar", "Copy", "Copia"],
  "Baixar": ["Descargar", "Download", "Scarica"],
  "Cancelar": ["Cancelar", "Cancel", "Annulla"],
  "Trocar": ["Cambiar", "Change", "Cambia"],
  "Publicar": ["Publicar", "Publish", "Pubblica"],
  "Assistir": ["Ver", "Watch", "Guarda"],
  "Fazer": ["Hacer", "Do it", "Fallo"],
  "Tentar de novo": ["Intentar de nuevo", "Try again", "Riprova"],
  "Entrar de novo": ["Entrar de nuevo", "Log in again", "Accedi di nuovo"],
  "Ver página": ["Ver página", "View page", "Vedi pagina"],
  "Copiar link": ["Copiar enlace", "Copy link", "Copia link"],
  "Copiar meu link": ["Copiar mi enlace", "Copy my link", "Copia il mio link"],
  "Copiar URL Base": ["Copiar URL Base", "Copy Base URL", "Copia URL Base"],
  "Link copiado!": ["¡Enlace copiado!", "Link copied!", "Link copiato!"],
  "URL base copiada!": ["¡URL base copiada!", "Base URL copied!", "URL base copiata!"],
  "Link da página copiado!": ["¡Enlace de la página copiado!", "Page link copied!", "Link della pagina copiato!"],
  "Link de parceiro copiado!": ["¡Enlace de socio copiado!", "Partner link copied!", "Link partner copiato!"],
  "Texto copiado!": ["¡Texto copiado!", "Text copied!", "Testo copiato!"],
  "Criativo copiado!": ["¡Creativo copiado!", "Creative copied!", "Creatività copiata!"],
  "Arquivo baixado.": ["Archivo descargado.", "File downloaded.", "File scaricato."],
  "Todas": ["Todas", "All", "Tutte"],
  "Todos os status": ["Todos los estados", "All statuses", "Tutti gli stati"],
  "Todos os mini apps": ["Todas las mini apps", "All mini apps", "Tutte le mini app"],
  "Todas as categorias": ["Todas las categorías", "All categories", "Tutte le categorie"],
  "Categoria": ["Categoría", "Category", "Categoria"],
  "Categorias": ["Categorías", "Categories", "Categorie"],
  "Status": ["Estado", "Status", "Stato"],
  "Ativo": ["Activo", "Active", "Attivo"],
  "Ativos": ["Activos", "Active", "Attivi"],
  "Em teste": ["En prueba", "On trial", "In prova"],
  "Cancelado": ["Cancelado", "Canceled", "Annullato"],
  "Cancelados": ["Cancelados", "Canceled", "Annullati"],
  "Rascunho": ["Borrador", "Draft", "Bozza"],
  "Publicada": ["Publicada", "Published", "Pubblicata"],
  "Publicado": ["Publicado", "Published", "Pubblicato"],
  "Cliente": ["Cliente", "Customer", "Cliente"],
  "Clientes": ["Clientes", "Customers", "Clienti"],
  "Desde": ["Desde", "Since", "Da"],
  "Valor": ["Valor", "Amount", "Importo"],
  "Plano": ["Plan", "Plan", "Piano"],
  "Nome": ["Nombre", "Name", "Nome"],
  "E-mail": ["Correo", "Email", "Email"],
  "Telefone": ["Teléfono", "Phone", "Telefono"],
  "Idiomas": ["Idiomas", "Languages", "Lingue"],
  "Português, Espanhol, Inglês": ["Portugués, Español, Inglés", "Portuguese, Spanish, English", "Portoghese, Spagnolo, Inglese, Italiano"],
  "Mini app": ["Mini app", "Mini app", "Mini app"],
  "Mini apps": ["Mini apps", "Mini apps", "Mini app"],
  "Página": ["Página", "Page", "Pagina"],
  "Bônus": ["Bono", "Bonus", "Bonus"],
  "Resultados": ["Resultados", "Results", "Risultati"],
  "Progresso": ["Progreso", "Progress", "Progresso"],
  "Aulas": ["Lecciones", "Lessons", "Lezioni"],
  "Quiz": ["Quiz", "Quiz", "Quiz"],
  "Destaque": ["Destacado", "Featured", "In evidenza"],
  "Novo · feito pelos agentes": ["Nuevo · hecho por los agentes", "New · made by the agents", "Nuovo · creato dagli agenti"],
  "Opcional": ["Opcional", "Optional", "Facoltativo"],
  "Aula principal": ["Lección principal", "Main lesson", "Lezione principale"],
  "Aula opcional": ["Lección opcional", "Optional lesson", "Lezione facoltativa"],
  "Aula": ["Lección", "Lesson", "Lezione"],
  "Saiba mais": ["Más información", "Learn More", "Scopri di più"],
  "Más información": ["Más información", "Learn More", "Scopri di più"],
  "Learn More": ["Más información", "Learn More", "Scopri di più"],
  "Preço (R$)": ["Precio (R$)", "Price (R$)", "Prezzo (R$)"],
  "Preço de todos (R$)": ["Precio de todas (R$)", "Price for all (R$)", "Prezzo per tutte (R$)"],
  "Carregando seu painel…": ["Cargando tu panel…", "Loading your dashboard…", "Caricamento del tuo pannello…"],
  "Não consegui carregar seus dados agora.": ["No pude cargar tus datos ahora.", "I could not load your data right now.", "Non sono riuscito a caricare i tuoi dati ora."],
  // Dashboard
  "Bem-vindo à Emerald Agency": ["Bienvenido a Emerald Agency", "Welcome to Emerald Agency", "Benvenuto in Emerald Agency"],
  "Você escolhe o tema.": ["Tú eliges el tema.", "You pick the theme.", "Tu scegli il tema."],
  "A IA faz o resto.": ["La IA hace el resto.", "The AI does the rest.", "L'IA fa il resto."],
  "Mini aplicativos prontos para vender com a sua marca: a IA personaliza, gera a página, monta o funil, cria o pixel e prepara a campanha. Você só aprova.":
    ["Mini aplicaciones listas para vender con tu marca: la IA personaliza, genera la página, arma el embudo, crea el píxel y prepara la campaña. Tú solo apruebas.",
     "Mini apps ready to sell under your brand: the AI customizes, generates the page, builds the funnel, creates the pixel and prepares the campaign. You just approve.", "Mini app pronte da vendere con il tuo brand: l'IA personalizza, genera la pagina, crea il funnel, crea il pixel e prepara la campagna. Tu approvi soltanto."],
  "Escolher meu mini app": ["Elegir mi mini app", "Choose my mini app", "Scegli la mia mini app"],
  "criativos prontos para anunciar": ["creativos listos para anunciar", "creatives ready to advertise", "creatività pronte da pubblicizzare"],
  "materiais extras (capas e entregáveis)": ["materiales extra (portadas y entregables)", "extra materials (covers and deliverables)", "materiali extra (copertine e contenuti)"],
  "Comece por aqui — 5 passos": ["Empieza por aquí — 5 pasos", "Start here — 5 steps", "Inizia da qui — 5 passi"],
  "Assista à aula principal": ["Mira la lección principal", "Watch the main lesson", "Guarda la lezione principale"],
  "Menos de 1 minuto: você escolhe, a IA faz, você aprova":
    ["Menos de 1 minuto: tú eliges, la IA hace, tú apruebas",
     "Under 1 minute: you pick, the AI builds, you approve", "Meno di 1 minuto: tu scegli, l'IA crea, tu approvi"],
  "Escolha seu mini app": ["Elige tu mini app", "Choose your mini app", "Scegli la tua mini app"],
  "A IA coloca sua marca": ["La IA coloca tu marca", "The AI applies your brand", "L'IA applica il tuo brand"],
  "Nome, cor e textos já preenchidos": ["Nombre, color y textos ya completados", "Name, color and copy already filled in", "Nome, colore e testi già compilati"],
  "Publique e pegue seu link": ["Publica y toma tu enlace", "Publish and grab your link", "Pubblica e prendi il tuo link"],
  "Um clique e está no ar": ["Un clic y está en línea", "One click and it is live", "Un clic ed è online"],
  "Anuncie com a IA": ["Anuncia con la IA", "Advertise with AI", "Pubblicizza con l'IA"],
  "Pixel e campanha montados para você aprovar":
    ["Píxel y campaña armados para que apruebes", "Pixel and campaign built for your approval", "Pixel e campagna pronti per la tua approvazione"],
  "Atalhos rápidos": ["Atajos rápidos", "Quick shortcuts", "Scorciatoie rapide"],
  "Seus mini apps recentes": ["Tus mini apps recientes", "Your recent mini apps", "Le tue mini app recenti"],
  "Continuar editando": ["Seguir editando", "Continue editing", "Continua a modificare"],
  "Rascunho salvo": ["Borrador guardado", "Draft saved", "Bozza salvata"],
  // Catálogo
  "Idioma do catálogo": ["Idioma del catálogo", "Catalog language", "Lingua del catalogo"],
  "Buscar tema": ["Buscar tema", "Search theme", "Cerca tema"],
  "Buscar tema… ex.: oração, pilates, receitas":
    ["Buscar tema… ej.: oración, pilates, recetas", "Search themes… e.g. prayer, pilates, recipes", "Cerca temi… es. preghiera, pilates, ricette"],
  "Nenhum tema encontrado. Tente outra palavra ou peça aos agentes para criarem esse tema.":
    ["Ningún tema encontrado. Prueba otra palabra o pide a los agentes que creen ese tema.",
     "No theme found. Try another word or ask the agents to create that theme.", "Nessun tema trovato. Prova un'altra parola o chiedi agli agenti di creare quel tema."],
  "Criar tema novo com os agentes": ["Crear tema nuevo con los agentes", "Create a new theme with the agents", "Crea un nuovo tema con gli agenti"],
  "Prévia": ["Vista previa", "Preview", "Anteprima"],
  "Personalizar": ["Personalizar", "Customize", "Personalizza"],
  "Remover tema": ["Quitar tema", "Remove theme", "Rimuovi tema"],
  "Tema removido do catálogo.": ["Tema quitado del catálogo.", "Theme removed from the catalog.", "Tema rimosso dal catalogo."],
  "Não consegui remover o tema agora.": ["No pude quitar el tema ahora.", "I could not remove the theme right now.", "Non sono riuscito a rimuovere il tema ora."],
  "Mente e espiritualidade": ["Mente y espiritualidad", "Mind & spirituality", "Mente e spiritualità"],
  "Saúde e forma": ["Salud y forma", "Health & fitness", "Salute e forma"],
  "Culinária": ["Cocina", "Cooking", "Cucina"],
  "Beleza e profissões": ["Belleza y profesiones", "Beauty & trades", "Bellezza e professioni"],
  "Renda e marketing": ["Ingresos y marketing", "Income & marketing", "Reddito e marketing"],
  "Família": ["Familia", "Family", "Famiglia"],
  // Editor
  "Editor — sua marca no mini app": ["Editor — tu marca en la mini app", "Editor — your brand on the mini app", "Editor — il tuo brand nella mini app"],
  "Escolha um tema no catálogo e a IA já entrega tudo preenchido: nome, cor, preço e textos. Você só aprova ou troca o que quiser.":
    ["Elige un tema en el catálogo y la IA ya entrega todo completado: nombre, color, precio y textos. Tú solo apruebas o cambias lo que quieras.",
     "Pick a theme from the catalog and the AI delivers everything filled in: name, color, price and copy. You just approve or change whatever you want.", "Scegli un tema dal catalogo e l'IA ti consegna tutto compilato: nome, colore, prezzo e testi. Tu approvi o cambi ciò che vuoi."],
  "Escolher um tema para a IA montar": ["Elegir un tema para que la IA lo arme", "Pick a theme for the AI to build", "Scegli un tema che l'IA prepari"],
  "· toque para editar": ["· toca para editar", "· tap to edit", "· tocca per modificare"],
  "A IA já preencheu tudo para você. Confira na prévia do celular, troque o que quiser e publique.":
    ["La IA ya completó todo para ti. Revísalo en la vista previa del celular, cambia lo que quieras y publica.",
     "The AI already filled in everything for you. Check the phone preview, change whatever you want and publish.", "L'IA ha già compilato tutto per te. Controlla l'anteprima sul cellulare, cambia ciò che vuoi e pubblica."],
  "Fazer por mim com IA": ["Hacerlo por mí con IA", "Do it for me with AI", "Fallo per me con l'IA"],
  "Publicação e link são demonstração neste protótipo":
    ["Publicación y enlace son demostración en este prototipo", "Publishing and the link are a demo in this prototype", "Pubblicazione e link sono una demo in questo prototipo"],
  "Os agentes estão montando seu mini app…": ["Los agentes están armando tu mini app…", "The agents are building your mini app…", "Gli agenti stanno creando la tua mini app…"],
  "Estrategista definiu preço e oferta": ["El Estratega definió precio y oferta", "The Strategist set the price and offer", "Lo Stratega ha definito prezzo e offerta"],
  "Copywriter escreveu nome, subtítulo e descrição":
    ["El Copywriter escribió nombre, subtítulo y descripción", "The Copywriter wrote the name, subtitle and description", "Il Copywriter ha scritto nome, sottotitolo e descrizione"],
  "Diretor de Criativo escolheu cor e logo": ["El Director Creativo eligió color y logo", "The Creative Director chose the color and logo", "Il Direttore Creativo ha scelto colore e logo"],
  "Gestor de Campanhas preparou pixel e links de upsell":
    ["El Gestor de Campañas preparó el píxel y los enlaces de upsell", "The Campaign Manager prepared the pixel and upsell links", "Il Gestore Campagne ha preparato pixel e link di upsell"],
  "Revisor conferiu tudo": ["El Revisor revisó todo", "The Reviewer checked everything", "Il Revisore ha controllato tutto"],
  "Pronto! A IA preencheu tudo. Confira e publique.":
    ["¡Listo! La IA completó todo. Revisa y publica.", "Done! The AI filled in everything. Review and publish.", "Fatto! L'IA ha compilato tutto. Controlla e pubblica."],
  "Nome do app": ["Nombre de la app", "App name", "Nome dell'app"],
  "Sua marca (nome da sua empresa)": ["Tu marca (nombre de tu empresa)", "Your brand (your company name)", "Il tuo brand (nome della tua azienda)"],
  "Subtítulo": ["Subtítulo", "Subtitle", "Sottotitolo"],
  "Descrição": ["Descripción", "Description", "Descrizione"],
  "Cor principal": ["Color principal", "Main color", "Colore principale"],
  "Logo (iniciais)": ["Logo (iniciales)", "Logo (initials)", "Logo (iniziali)"],
  "Pixel do Meta": ["Píxel de Meta", "Meta Pixel", "Pixel di Meta"],
  "A IA cria para você na campanha": ["La IA lo crea para ti en la campaña", "The AI creates it for you in the campaign", "L'IA lo crea per te nella campagna"],
  "Banner de boas-vindas": ["Banner de bienvenida", "Welcome banner", "Banner di benvenuto"],
  "Link do seu checkout (onde você recebe)": ["Enlace de tu checkout (donde recibes)", "Your checkout link (where you get paid)", "Link del tuo checkout (dove ricevi)"],
  "Texto do upsell (oferta extra)": ["Texto del upsell (oferta extra)", "Upsell text (extra offer)", "Testo dell'upsell (offerta extra)"],
  "Link do upsell": ["Enlace del upsell", "Upsell link", "Link dell'upsell"],
  "Texto do downsell (oferta menor)": ["Texto del downsell (oferta menor)", "Downsell text (smaller offer)", "Testo del downsell (offerta più piccola)"],
  "Link do downsell": ["Enlace del downsell", "Downsell link", "Link del downsell"],
  "Link de afiliado (se tiver)": ["Enlace de afiliado (si tienes)", "Affiliate link (if you have one)", "Link di affiliazione (se ce l'hai)"],
  "Remover o selo “Feito com Emerald Agency”": ["Quitar el sello “Hecho con Emerald Agency”", "Remove the “Made with Emerald Agency” badge", "Rimuovi il badge “Creato con Emerald Agency”"],
  "R$ 15/mês (demonstração — nada é cobrado neste protótipo).":
    ["R$ 15/mes (demostración: nada se cobra en este prototipo).", "R$ 15/month (demo — nothing is charged in this prototype).", "R$ 15/mese (demo — nulla viene addebitato in questo prototipo)."],
  "Pré-visualizar": ["Vista previa", "Preview", "Anteprima"],
  "Salvar rascunho": ["Guardar borrador", "Save draft", "Salva bozza"],
  "Publicar app": ["Publicar app", "Publish app", "Pubblica app"],
  "Seu mini app está no ar (demonstração)": ["Tu mini app está en línea (demostración)", "Your mini app is live (demo)", "La tua mini app è online (demo)"],
  "Próximo passo: gerar página de vendas": ["Siguiente paso: generar página de ventas", "Next step: generate the sales page", "Prossimo passo: genera la pagina di vendita"],
  "Prévia ao vivo no celular": ["Vista previa en vivo en el celular", "Live preview on the phone", "Anteprima dal vivo sul cellulare"],
  "Seu mini app": ["Tu mini app", "Your mini app", "La tua mini app"],
  "Sua marca": ["Tu marca", "Your brand", "Il tuo brand"],
  "Minha Marca": ["Mi Marca", "My Brand", "Il Mio Brand"],
  "Aula de hoje · toque para abrir e testar": ["Lección de hoy · toca para abrir y probar", "Today's lesson · tap to open and test", "Lezione di oggi · tocca per aprire e provare"],
  "Aula 1 — Começando do jeito certo": ["Lección 1 — Empezando de la manera correcta", "Lesson 1 — Starting the right way", "Lezione 1 — Iniziare nel modo giusto"],
  "Seu progresso: 25%": ["Tu progreso: 25%", "Your progress: 25%", "I tuoi progressi: 25%"],
  "Módulo 1 — Fundamentos": ["Módulo 1 — Fundamentos", "Module 1 — Fundamentals", "Modulo 1 — Fondamenti"],
  "Módulo 2 — Na prática": ["Módulo 2 — En la práctica", "Module 2 — In practice", "Modulo 2 — In pratica"],
  "Quiz de perfil": ["Quiz de perfil", "Profile quiz", "Quiz del profilo"],
  "Começar agora ·": ["Empezar ahora ·", "Start now ·", "Inizia ora ·"],
  "Feito com Emerald Agency": ["Hecho con Emerald Agency", "Made with Emerald Agency", "Creato con Emerald Agency"],
  "“Feito com Emerald Agency”": ["“Hecho con Emerald Agency”", "“Made with Emerald Agency”", "“Creato con Emerald Agency”"],
  "Demonstração: aqui o cliente entra no mini app dele.":
    ["Demostración: aquí el cliente entra a su mini app.", "Demo: this is where the customer enters their mini app.", "Demo: qui il cliente entra nella sua mini app."],
  "Mini app publicado! Seu link já está pronto abaixo.":
    ["¡Mini app publicada! Tu enlace ya está listo abajo.", "Mini app published! Your link is ready below.", "Mini app pubblicata! Il tuo link è pronto qui sotto."],
  "Rascunho salvo. Você pode continuar quando quiser.":
    ["Borrador guardado. Puedes continuar cuando quieras.", "Draft saved. You can continue whenever you want.", "Bozza salvata. Puoi continuare quando vuoi."],
  "Não consegui salvar agora. Confira os campos e tente de novo.":
    ["No pude guardar ahora. Revisa los campos e inténtalo de nuevo.", "I could not save right now. Check the fields and try again.", "Non sono riuscito a salvare ora. Controlla i campi e riprova."],
  "Mini app excluído.": ["Mini app eliminada.", "Mini app deleted.", "Mini app eliminata."],
  "Não consegui excluir agora.": ["No pude eliminar ahora.", "I could not delete right now.", "Non sono riuscito a eliminare ora."],
  // Seções internas do editor
  "Dentro do seu mini app": ["Dentro de tu mini app", "Inside your mini app", "Dentro la tua mini app"],
  "Todas as seções já vêm preenchidas pela IA. Edite só se quiser — ou nem abra, está tudo pronto.":
    ["Todas las secciones ya vienen completadas por la IA. Edita solo si quieres, o ni las abras: está todo listo.",
     "Every section comes pre-filled by the AI. Edit only if you want — or don't even open them, everything is ready.", "Ogni sezione è già compilata dall'IA. Modifica solo se vuoi — o non aprirle nemmeno, è tutto pronto."],
  "Seções do editor": ["Secciones del editor", "Editor sections", "Sezioni dell'editor"],
  "Tela inicial": ["Pantalla inicial", "Home screen", "Schermata iniziale"],
  "Seus módulos": ["Tus módulos", "Your modules", "I tuoi moduli"],
  "Aulas em vídeo": ["Lecciones en video", "Video lessons", "Lezioni video"],
  "Plano semanal": ["Plan semanal", "Weekly plan", "Piano settimanale"],
  "Artigos": ["Artículos", "Articles", "Articoli"],
  "Áudios": ["Audios", "Audios", "Audio"],
  "E-book": ["E-book", "E-book", "E-book"],
  "Loja Premium": ["Tienda Premium", "Premium Store", "Negozio Premium"],
  "Notificações": ["Notificaciones", "Notifications", "Notifiche"],
  "Todos os apps": ["Todas las apps", "All apps", "Tutte le app"],
  "Menu e textos": ["Menú y textos", "Menu and texts", "Menu e testi"],
  "Meus arquivos": ["Mis archivos", "My files", "I miei file"],
  "Preenchido pela IA": ["Completado por la IA", "Filled in by the AI", "Compilato dall'IA"],
  "Ajustes em massa: aplique de uma vez em todos os seus":
    ["Ajustes en masa: aplícalos de una vez en todas tus", "Bulk settings: apply them at once to all your", "Impostazioni in massa: applicale in una volta a tutte le tue"],
  "mini apps salvos.": ["mini apps guardadas.", "saved mini apps.", "mini app salvate."],
  "mini app salvo.": ["mini app guardada.", "saved mini app.", "mini app salvata."],
  "Cor principal de todos": ["Color principal de todas", "Main color for all", "Colore principale per tutte"],
  "Remover o selo de todos": ["Quitar el sello de todas", "Remove the badge from all", "Rimuovi il badge da tutte"],
  "Salve um mini app primeiro": ["Guarda una mini app primero", "Save a mini app first", "Salva prima una mini app"],
  "Não consegui aplicar os ajustes em massa agora.":
    ["No pude aplicar los ajustes en masa ahora.", "I could not apply the bulk settings right now.", "Non sono riuscito ad applicare le impostazioni in massa ora."],
  "Arquivo removido da lista.": ["Archivo quitado de la lista.", "File removed from the list.", "File rimosso dall'elenco."],
  "Nome do novo arquivo": ["Nombre del nuevo archivo", "New file name", "Nome del nuovo file"],
  "Ex.: bonus-semana-1.pdf": ["Ej.: bono-semana-1.pdf", "E.g. week-1-bonus.pdf", "Es. bonus-settimana-1.pdf"],
  "Adicionar arquivo": ["Agregar archivo", "Add file", "Aggiungi file"],
  "Escreva o nome do arquivo para adicionar.":
    ["Escribe el nombre del archivo para agregarlo.", "Type the file name to add it.", "Scrivi il nome del file da aggiungere."],
  "Arquivo adicionado (demonstração de envio).":
    ["Archivo agregado (demostración de envío).", "File added (upload demo).", "File aggiunto (demo di caricamento)."],
  "Conteúdo da seção": ["Contenido de la sección", "Section content", "Contenuto della sezione"],
  "Uma linha por item. A IA já preencheu — troque só o que quiser.":
    ["Una línea por ítem. La IA ya lo completó: cambia solo lo que quieras.",
     "One line per item. The AI already filled it in — change only what you want.", "Una riga per elemento. L'IA ha già compilato — cambia solo ciò che vuoi."],
  "Salvar seção": ["Guardar sección", "Save section", "Salva sezione"],
  "Restaurar texto da IA": ["Restaurar texto de la IA", "Restore AI text", "Ripristina testo dell'IA"],
  "Seção restaurada para o texto da IA.": ["Sección restaurada al texto de la IA.", "Section restored to the AI text.", "Sezione ripristinata al testo dell'IA."],
  "Não consegui salvar esse ajuste agora.": ["No pude guardar ese ajuste ahora.", "I could not save that setting right now.", "Non sono riuscito a salvare questa impostazione ora."],
  // Página de vendas
  "Gerar Página de Vendas": ["Generar Página de Ventas", "Generate Sales Page", "Genera Pagina di Vendita"],
  "Um clique e a IA escreve a página inteira do seu mini app: chamada, benefícios, bônus, garantia e perguntas frequentes.":
    ["Un clic y la IA escribe la página entera de tu mini app: titular, beneficios, bono, garantía y preguntas frecuentes.",
     "One click and the AI writes your mini app's whole page: headline, benefits, bonus, guarantee and FAQ.", "Un clic e l'IA scrive tutta la pagina della tua mini app: titolo, benefici, bonus, garanzia e domande frequenti."],
  "Mini app anunciado": ["Mini app anunciada", "Advertised mini app", "Mini app pubblicizzata"],
  "Link do checkout": ["Enlace del checkout", "Checkout link", "Link del checkout"],
  "Gerar página com IA (1 clique)": ["Generar página con IA (1 clic)", "Generate page with AI (1 click)", "Genera pagina con IA (1 clic)"],
  "Gerar VSL (roteiro do vídeo)": ["Generar VSL (guion del video)", "Generate VSL (video script)", "Genera VSL (script del video)"],
  "Botão de compra e pixel são demonstração":
    ["Botón de compra y píxel son demostración", "Buy button and pixel are a demo", "Pulsante di acquisto e pixel sono una demo"],
  "Os agentes estão escrevendo sua página…": ["Los agentes están escribiendo tu página…", "The agents are writing your page…", "Gli agenti stanno scrivendo la tua pagina…"],
  "Estrategista definiu a oferta": ["El Estratega definió la oferta", "The Strategist defined the offer", "Lo Stratega ha definito l'offerta"],
  "Copywriter escreveu a chamada e os benefícios":
    ["El Copywriter escribió el titular y los beneficios", "The Copywriter wrote the headline and benefits", "Il Copywriter ha scritto titolo e benefici"],
  "Página de Vendas montou o layout": ["Página de Ventas armó el diseño", "Sales Page built the layout", "Pagina di Vendita ha creato il layout"],
  "Gestor de Campanhas instalou o pixel (demonstração)":
    ["El Gestor de Campañas instaló el píxel (demostración)", "The Campaign Manager installed the pixel (demo)", "Il Gestore Campagne ha installato il pixel (demo)"],
  "Revisor conferiu promessas e garantia": ["El Revisor revisó promesas y garantía", "The Reviewer checked promises and guarantee", "Il Revisore ha controllato promesse e garanzia"],
  "Página gerada e guardada em Minhas Páginas! Confira abaixo.":
    ["¡Página generada y guardada en Mis Páginas! Revísala abajo.", "Page generated and saved in My Pages! Check it below.", "Pagina generata e salvata in Le Mie Pagine! Controlla qui sotto."],
  "A página foi gerada, mas não consegui guardar em Minhas Páginas.":
    ["La página se generó, pero no pude guardarla en Mis Páginas.", "The page was generated, but I could not save it in My Pages.", "La pagina è stata generata, ma non sono riuscito a salvarla in Le Mie Pagine."],
  "O que você recebe": ["Lo que recibes", "What you get", "Cosa ricevi"],
  "Lo que recibes": ["Lo que recibes", "What you get", "Cosa ricevi"],
  "What you get": ["Lo que recibes", "What you get", "Cosa ricevi"],
  "Para quem é": ["Para quién es", "Who it is for", "Per chi è"],
  "Para quién es": ["Para quién es", "Who it is for", "Per chi è"],
  "Who it is for": ["Para quién es", "Who it is for", "Per chi è"],
  "módulos": ["módulos", "modules", "moduli"],
  "Perguntas frequentes": ["Preguntas frecuentes", "FAQ", "Domande frequenti"],
  "Preguntas frecuentes": ["Preguntas frecuentes", "FAQ", "Domande frequenti"],
  "Pixel do Meta instalado nesta página (demonstração) · Feito com Emerald Agency":
    ["Píxel de Meta instalado en esta página (demostración) · Hecho con Emerald Agency",
     "Meta Pixel installed on this page (demo) · Made with Emerald Agency", "Pixel di Meta installato su questa pagina (demo) · Creato con Emerald Agency"],
  "Próximo passo: anunciar com a IA": ["Siguiente paso: anunciar con la IA", "Next step: advertise with AI", "Prossimo passo: pubblicizza con l'IA"],
  "Baixar texto da página": ["Descargar texto de la página", "Download page text", "Scarica testo della pagina"],
  "Demonstração: cole o link do seu checkout acima para ligar este botão.":
    ["Demostración: pega el enlace de tu checkout arriba para activar este botón.",
     "Demo: paste your checkout link above to activate this button.", "Demo: incolla il link del tuo checkout qui sopra per attivare questo pulsante."],
  "Roteiro da VSL —": ["Guion de la VSL —", "VSL script —", "Script della VSL —"],
  "0–15s · Gancho:": ["0–15s · Gancho:", "0–15s · Hook:", "0–15s · Gancio:"],
  "15–45s · Problema:": ["15–45s · Problema:", "15–45s · Problem:", "15–45s · Problema:"],
  "45–90s · Solução:": ["45–90s · Solución:", "45–90s · Solution:", "45–90s · Soluzione:"],
  "90–120s · O que recebe:": ["90–120s · Lo que recibe:", "90–120s · What they get:", "90–120s · Cosa riceve:"],
  "120–150s · Bônus e garantia:": ["120–150s · Bono y garantía:", "120–150s · Bonus and guarantee:", "120–150s · Bonus e garanzia:"],
  "150–180s · Chamada:": ["150–180s · Llamada:", "150–180s · Call to action:", "150–180s · Chiamata all'azione:"],
  "“Se você já tentou de tudo e nada funcionou, presta atenção nos próximos 2 minutos.”":
    ["“Si ya probaste de todo y nada funcionó, presta atención a los próximos 2 minutos.”",
     "“If you have tried everything and nothing worked, pay attention for the next 2 minutes.”", "“Se hai già provato di tutto e nulla ha funzionato, fai attenzione ai prossimi 2 minuti.”"],
  "descreva a dor de quem procura o tema, em linguagem simples, falando “você”.":
    ["describe el dolor de quien busca el tema, en lenguaje simple, hablando de “tú”.",
     "describe the pain of people looking for this theme, in simple language, speaking to “you”.", "descrivi il dolore di chi cerca questo tema, in linguaggio semplice, parlando a “tu”."],
  "apresente o": ["presenta", "introduce", "presenta"],
  "abrindo no celular: módulos, aulas curtas e quiz de perfil.":
    ["abriéndose en el celular: módulos, lecciones cortas y quiz de perfil.",
     "opening on the phone: modules, short lessons and profile quiz.", "che si apre sul cellulare: moduli, lezioni brevi e quiz del profilo."],
  "“Toque no botão abaixo e comece hoje por":
    ["“Toca el botón de abajo y empieza hoy por", "“Tap the button below and start today for", "“Tocca il pulsante qui sotto e inizia oggi per"],
  "Baixar roteiro": ["Descargar guion", "Download script", "Scarica script"],
  // Funil
  "Depois que a pessoa compra, o funil oferece produtos que combinam. A IA monta tudo automaticamente — você só aprova ou troca.":
    ["Después de que la persona compra, el embudo ofrece productos que combinan. La IA arma todo automáticamente: tú solo apruebas o cambias.",
     "After someone buys, the funnel offers products that fit. The AI builds everything automatically — you just approve or swap.", "Dopo che qualcuno compra, il funnel offre prodotti che si abbinano. L'IA crea tutto automaticamente — tu approvi o cambi."],
  "Montar funil automático com IA": ["Armar embudo automático con IA", "Build automatic funnel with AI", "Crea funnel automatico con IA"],
  "Funil de demonstração neste protótipo": ["Embudo de demostración en este prototipo", "Demo funnel in this prototype", "Funnel demo in questo prototipo"],
  "Os agentes estão montando seu funil…": ["Los agentes están armando tu embudo…", "The agents are building your funnel…", "Gli agenti stanno creando il tuo funnel…"],
  "Estrategista escolheu os produtos que combinam":
    ["El Estratega eligió los productos que combinan", "The Strategist picked the products that fit", "Lo Stratega ha scelto i prodotti che si abbinano"],
  "Copywriter escreveu as ofertas": ["El Copywriter escribió las ofertas", "The Copywriter wrote the offers", "Il Copywriter ha scritto le offerte"],
  "Página de Vendas ligou cada etapa": ["Página de Ventas conectó cada etapa", "Sales Page connected each stage", "Pagina di Vendita ha collegato ogni passaggio"],
  "Revisor conferiu preços e links": ["El Revisor revisó precios y enlaces", "The Reviewer checked prices and links", "Il Revisore ha controllato prezzi e link"],
  "Funil montado e salvo!": ["¡Embudo armado y guardado!", "Funnel built and saved!", "Funnel creato e salvato!"],
  "Não consegui salvar o funil agora.": ["No pude guardar el embudo ahora.", "I could not save the funnel right now.", "Non sono riuscito a salvare il funnel ora."],
  "Produto principal": ["Producto principal", "Main product", "Prodotto principale"],
  "O mini app que a pessoa compra primeiro": ["La mini app que la persona compra primero", "The mini app people buy first", "La mini app che le persone comprano per prima"],
  "Upsell 1": ["Upsell 1", "Upsell 1", "Upsell 1"],
  "Oferta extra logo depois da compra": ["Oferta extra justo después de la compra", "Extra offer right after purchase", "Offerta extra subito dopo l'acquisto"],
  "Upsell 2": ["Upsell 2", "Upsell 2", "Upsell 2"],
  "Segunda oferta para quem aceitou a primeira":
    ["Segunda oferta para quien aceptó la primera", "Second offer for those who accepted the first", "Seconda offerta per chi ha accettato la prima"],
  "Downsell 1": ["Downsell 1", "Downsell 1", "Downsell 1"],
  "Oferta menor para quem recusou o upsell": ["Oferta menor para quien rechazó el upsell", "Smaller offer for those who declined the upsell", "Offerta più piccola per chi ha rifiutato l'upsell"],
  "Downsell 2": ["Downsell 2", "Downsell 2", "Downsell 2"],
  "Última oferta antes de finalizar": ["Última oferta antes de finalizar", "Last offer before finishing", "Ultima offerta prima di finire"],
  "Tema do": ["Tema de", "Theme for", "Tema per"],
  "Preço do": ["Precio de", "Price for", "Prezzo per"],
  "Página de obrigado": ["Página de gracias", "Thank-you page", "Pagina di ringraziamento"],
  "Mensagem para quem comprou": ["Mensaje para quien compró", "Message for buyers", "Messaggio per i compratori"],
  "Gerar Funil": ["Generar Embudo", "Generate Funnel", "Genera Funnel"],
  "Próximo passo: campanha com IA": ["Siguiente paso: campaña con IA", "Next step: campaign with AI", "Prossimo passo: campagna con IA"],
  "Funil gerado e salvo!": ["¡Embudo generado y guardado!", "Funnel generated and saved!", "Funnel generato e salvato!"],
  "Resumo do seu funil": ["Resumen de tu embudo", "Your funnel summary", "Riepilogo del tuo funnel"],
  "Se a pessoa aceitar tudo, o pedido pode chegar a":
    ["Si la persona acepta todo, el pedido puede llegar a", "If they accept everything, the order can reach", "Se accettano tutto, l'ordine può arrivare a"],
  "Sem promessa de ganho: o funil só aumenta a chance de a pessoa levar mais de um produto. O resultado depende do seu anúncio e do seu público.":
    ["Sin promesa de ganancia: el embudo solo aumenta la chance de que la persona se lleve más de un producto. El resultado depende de tu anuncio y de tu público.",
     "No earnings promise: the funnel only raises the chance of someone taking more than one product. Results depend on your ad and your audience.", "Nessuna promessa di guadagno: il funnel aumenta solo la possibilità che qualcuno prenda più di un prodotto. I risultati dipendono dal tuo annuncio e dal tuo pubblico."],
  // Criativos e materiais
  "Criativos prontos": ["Creativos listos", "Ready creatives", "Creatività pronte"],
  "Idioma dos criativos": ["Idioma de los creativos", "Creatives language", "Lingua delle creatività"],
  "Buscar criativo por tema": ["Buscar creativo por tema", "Search creatives by theme", "Cerca creatività per tema"],
  "Buscar por tema…": ["Buscar por tema…", "Search by theme…", "Cerca per tema…"],
  "Categoria dos criativos": ["Categoría de los creativos", "Creatives category", "Categoria delle creatività"],
  "Selecionado pela IA": ["Seleccionado por la IA", "Selected by AI", "Selezionata dall'IA"],
  "Texto principal:": ["Texto principal:", "Primary text:", "Testo principale:"],
  "Título:": ["Título:", "Headline:", "Titolo:"],
  "Roteiro do vídeo:": ["Guion del video:", "Video script:", "Script del video:"],
  "Anunciar com IA": ["Anunciar con IA", "Advertise with AI", "Pubblicizza con l'IA"],
  "Nenhum criativo encontrado para essa busca.":
    ["Ningún creativo encontrado para esa búsqueda.", "No creatives found for that search.", "Nessuna creatività trovata per questa ricerca."],
  "Idioma dos materiais": ["Idioma de los materiales", "Materials language", "Lingua dei materiali"],
  "Buscar material por tema": ["Buscar material por tema", "Search materials by theme", "Cerca materiale per tema"],
  "Capa do mini app": ["Portada de la mini app", "Mini app cover", "Copertina della mini app"],
  "Kit de checkout": ["Kit de checkout", "Checkout kit", "Kit di checkout"],
  "Entregável (guia + checklist)": ["Entregable (guía + lista)", "Deliverable (guide + checklist)", "Contenuto (guida + checklist)"],
  "Mostrando 18 de": ["Mostrando 18 de", "Showing 18 of", "Mostrando 18 di"],
  "temas — use a busca para encontrar o seu.":
    ["temas: usa la búsqueda para encontrar el tuyo.", "themes — use search to find yours.", "temi — usa la ricerca per trovare il tuo."],
  // Treinamento e player
  "Como é tudo automático, nada de trilha longa: 1 aula principal e 4 curtinhas opcionais.":
    ["Como todo es automático, nada de ruta larga: 1 lección principal y 4 cortitas opcionales.",
     "Since everything is automatic, no long track: 1 main lesson and 4 short optional ones.", "Siccome è tutto automatico, niente percorso lungo: 1 lezione principale e 4 brevi facoltative."],
  "Aulas opcionais — só se quiser detalhe": ["Lecciones opcionales — solo si quieres detalle", "Optional lessons — only if you want detail", "Lezioni facoltative — solo se vuoi i dettagli"],
  "Progresso do treinamento": ["Progreso del entrenamiento", "Training progress", "Progresso della formazione"],
  "▶ Abrir aula": ["▶ Abrir lección", "▶ Open lesson", "▶ Apri lezione"],
  "Fechar aula": ["Cerrar lección", "Close lesson", "Chiudi lezione"],
  "Concluir esta aula": ["Completar esta lección", "Complete this lesson", "Completa questa lezione"],
  "Aula concluída — desmarcar": ["Lección completada — desmarcar", "Lesson complete — unmark", "Lezione completata — deseleziona"],
  "Aula concluída": ["Lección completada", "Lesson complete", "Lezione completata"],
  "Toque em “Abrir aula” e depois no play grande: na aula principal, a apresentadora da Emerald fala com você em vídeo, com legenda frase por frase — pessoa fictícia criada por IA, sem problema de direito de imagem.":
    ["Toca “Abrir lección” y después el play grande: la presentadora de Emerald narra la lección con voz y subtítulos frase por frase — persona ficticia creada por IA, sin problema de derechos de imagen.",
     "Tap “Open lesson” and then the big play button: the Emerald presenter narrates the lesson with voice and sentence-by-sentence captions — a fictional AI-created person, no image-rights issues.", "Tocca “Apri lezione” e poi il grande pulsante play: la presentatrice di Emerald narra la lezione con voce e sottotitoli frase per frase — persona fittizia creata dall'IA, nessun problema di diritti d'immagine."],
  "Tocando agora · a apresentadora da Emerald está narrando a aula.":
    ["Reproduciendo ahora · la presentadora de Emerald está narrando la lección.", "Playing now · the Emerald presenter is narrating the lesson.", "In riproduzione · la presentatrice di Emerald sta narrando la lezione."],
  "Toque no play: a apresentadora da Emerald narra a aula para você.":
    ["Toca play: la presentadora de Emerald narra la lección para ti.", "Tap play: the Emerald presenter narrates the lesson for you.", "Tocca play: la presentatrice di Emerald narra la lezione per te."],
  "Apresentadora realista da Emerald Agency":
    ["Presentadora realista de Emerald Agency", "Realistic Emerald Agency presenter", "Presentatrice realistica di Emerald Agency"],
  "Não consegui salvar seu progresso agora.":
    ["No pude guardar tu progreso ahora.", "I could not save your progress right now.", "Non sono riuscito a salvare i tuoi progressi ora."],
  "Progresso da aula": ["Progreso de la lección", "Lesson progress", "Progresso della lezione"],
  "Cena anterior": ["Escena anterior", "Previous scene", "Scena precedente"],
  "Próxima cena": ["Siguiente escena", "Next scene", "Scena successiva"],
  "Pausar": ["Pausar", "Pause", "Pausa"],
  "Tocar": ["Reproducir", "Play", "Riproduci"],
  "Assistir de novo": ["Ver de nuevo", "Watch again", "Guarda di nuovo"],
  "Reiniciar": ["Reiniciar", "Restart", "Riavvia"],
  "Reiniciar aula": ["Reiniciar lección", "Restart lesson", "Riavvia lezione"],
  "Voz ligada": ["Voz activada", "Voice on", "Voce attiva"],
  "Voz desligada": ["Voz desactivada", "Voice off", "Voce disattivata"],
  "Ligar a voz da narração": ["Activar la voz de la narración", "Turn narration voice on", "Attiva la voce della narrazione"],
  "Desligar a voz da narração": ["Desactivar la voz de la narración", "Turn narration voice off", "Disattiva la voce della narrazione"],
  "Legenda": ["Subtítulos", "Captions", "Sottotitoli"],
  "ligada": ["activados", "on", "attivi"],
  "desligada": ["desactivados", "off", "disattivati"],
  "Ligar legenda": ["Activar subtítulos", "Turn captions on", "Attiva sottotitoli"],
  "Desligar legenda": ["Desactivar subtítulos", "Turn captions off", "Disattiva sottotitoli"],
  "Tela cheia": ["Pantalla completa", "Full screen", "Schermo intero"],
  "Não consegui tocar o áudio desta aula. Confira sua conexão e o volume, e toque no play para tentar de novo.":
    ["No pude reproducir el audio de esta lección. Revisa tu conexión y el volumen, y toca play para intentarlo de nuevo.",
     "I could not play this lesson's audio. Check your connection and volume, then tap play to try again.", "Non sono riuscito a riprodurre l'audio di questa lezione. Controlla la connessione e il volume, poi tocca play per riprovare."],
  "Aula terminada — toque no play para ouvir de novo.":
    ["Lección terminada: toca play para escucharla de nuevo.", "Lesson finished — tap play to listen again.", "Lezione terminata — tocca play per ascoltarla di nuovo."],
  "Preparando a aula… já começa, sem precisar clicar de novo.":
    ["Preparando la lección… ya empieza, sin necesidad de tocar de nuevo.",
     "Preparing the lesson… it will start shortly, no need to tap again.", "Preparazione della lezione… inizia tra poco, non serve toccare di nuovo."],
  "Tocando agora · narração original, sem pessoa falando.":
    ["Reproduciendo ahora · narración original, sin persona hablando.", "Playing now · original narration, no person on camera.", "In riproduzione · narrazione originale, nessuna persona in camera."],
  "Preparando a aula…": ["Preparando la lección…", "Preparing the lesson…", "Preparazione della lezione…"],
  "Pausado — toque no play para continuar.": ["Pausado: toca play para continuar.", "Paused — tap play to continue.", "In pausa — tocca play per continuare."],
  "Toque no play para ouvir a aula · narração original, sem pessoa falando.":
    ["Toca play para escuchar la lección · narración original, sin persona hablando.",
     "Tap play to listen to the lesson · original narration, no person on camera.", "Tocca play per ascoltare la lezione · narrazione originale, nessuna persona in camera."],
  // Guia
  "Tudo em linguagem simples: você escolhe, a IA faz, você aprova e acompanha. Marque cada passo conforme for fazendo — o progresso fica salvo.":
    ["Todo en lenguaje simple: tú eliges, la IA hace, tú apruebas y sigues. Marca cada paso a medida que avanzas: el progreso queda guardado.",
     "Everything in simple language: you pick, the AI builds, you approve and track. Check each step as you go — progress is saved.", "Tutto in linguaggio semplice: tu scegli, l'IA crea, tu approvi e segui. Segna ogni passo man mano — i progressi sono salvati."],
  "Seu progresso no guia": ["Tu progreso en la guía", "Your guide progress", "I tuoi progressi nella guida"],
  "Progresso do Guia Completo": ["Progreso de la Guía Completa", "Complete Guide progress", "Progresso della Guida Completa"],
  "Guia completo! Agora é acompanhar os números e a live de quarta.":
    ["¡Guía completa! Ahora toca seguir los números y la live del miércoles.",
     "Guide complete! Now track the numbers and the Wednesday live.", "Guida completa! Ora segui i numeri e la live del mercoledì."],
  "1. Escolha o tema": ["1. Elige el tema", "1. Pick the theme", "1. Scegli il tema"],
  "No catálogo Emerald Mini Apps, escolha o assunto que combina com você. São temas prontos em português, espanhol, inglês e italiano.":
    ["En el catálogo Emerald Mini Apps, elige el asunto que combina contigo. Son temas listos en portugués, español, inglés e italiano.",
     "In the Emerald Mini Apps catalog, pick the subject that fits you. Themes are ready in Portuguese, Spanish, English and Italian.", "Nel catalogo Emerald Mini Apps, scegli l'argomento che fa per te. I temi sono pronti in portoghese, spagnolo, inglese e italiano."],
  "2. A IA coloca sua marca": ["2. La IA coloca tu marca", "2. The AI applies your brand", "2. L'IA applica il tuo brand"],
  "No Editor, nome, cor, logo, preço e textos já vêm preenchidos. Troque só o que quiser e publique para receber seu link.":
    ["En el Editor, nombre, color, logo, precio y textos ya vienen completados. Cambia solo lo que quieras y publica para recibir tu enlace.",
     "In the Editor, name, color, logo, price and copy come pre-filled. Change only what you want and publish to get your link.", "Nell'Editor, nome, colore, logo, prezzo e testi sono già compilati. Cambia solo ciò che vuoi e pubblica per ricevere il tuo link."],
  "3. Gere a página de vendas": ["3. Genera la página de ventas", "3. Generate the sales page", "3. Genera la pagina di vendita"],
  "Um clique e a IA escreve a página inteira. Cole o link do seu checkout para receber 100% do valor. A página fica guardada em Minhas Páginas.":
    ["Un clic y la IA escribe la página entera. Pega el enlace de tu checkout para recibir el 100% del valor. La página queda guardada en Mis Páginas.",
     "One click and the AI writes the whole page. Paste your checkout link to receive 100% of the amount. The page is saved in My Pages.", "Un clic e l'IA scrive tutta la pagina. Incolla il link del tuo checkout per ricevere il 100% dell'importo. La pagina è salvata in Le Mie Pagine."],
  "4. Monte o funil": ["4. Arma el embudo", "4. Build the funnel", "4. Crea il funnel"],
  "A IA sugere upsells e downsells que combinam com o produto principal.":
    ["La IA sugiere upsells y downsells que combinan con el producto principal.",
     "The AI suggests upsells and downsells that fit the main product.", "L'IA suggerisce upsell e downsell che si abbinano al prodotto principale."],
  "5. Anuncie com a IA": ["5. Anuncia con la IA", "5. Advertise with AI", "5. Pubblicizza con l'IA"],
  "A IA cria o pixel, instala na página e monta a campanha no Meta e no Google. Você confere o resumo e aprova.":
    ["La IA crea el píxel, lo instala en la página y arma la campaña en Meta y Google. Tú revisas el resumen y apruebas.",
     "The AI creates the pixel, installs it on the page and builds the campaign on Meta and Google. You review the summary and approve.", "L'IA crea il pixel, lo installa sulla pagina e prepara la campagna su Meta e Google. Tu controlli il riepilogo e approvi."],
  "6. Acompanhe os números": ["6. Sigue los números", "6. Track the numbers", "6. Segui i numeri"],
  "Clientes em Assinantes e resultados da campanha, sempre com a fonte indicada.":
    ["Clientes en Suscriptores y resultados de la campaña, siempre con la fuente indicada.",
     "Customers in Subscribers and campaign results, always with the source shown.", "Clienti in Abbonati e risultati della campagna, sempre con la fonte indicata."],
  "Sua licença, sem letra miúda": ["Tu licencia, sin letra pequeña", "Your license, no fine print", "La tua licenza, senza clausole in piccolo"],
  "Você revende os mini apps com a sua marca e fica com 100% do valor de cada venda.":
    ["Revendes las mini apps con tu marca y te quedas con el 100% del valor de cada venta.",
     "You resell the mini apps under your brand and keep 100% of every sale.", "Rivendi le mini app con il tuo brand e tieni il 100% di ogni vendita."],
  "O checkout é seu: o dinheiro cai direto na sua conta.":
    ["El checkout es tuyo: el dinero cae directo en tu cuenta.", "The checkout is yours: money goes straight into your account.", "Il checkout è tuo: i soldi arrivano direttamente sul tuo conto."],
  "Você não pode repassar o direito de revenda para outra pessoa (a licença é só sua).":
    ["No puedes traspasar el derecho de reventa a otra persona (la licencia es solo tuya).",
     "You cannot pass the resale right to anyone else (the license is yours only).", "Non puoi trasferire il diritto di rivendita a nessun altro (la licenza è solo tua)."],
  "Os anúncios são seus: você aprova orçamento e criativos antes de qualquer gasto.":
    ["Los anuncios son tuyos: apruebas presupuesto y creativos antes de cualquier gasto.",
     "The ads are yours: you approve budget and creatives before any spending.", "Gli annunci sono tuoi: approvi budget e creatività prima di qualsiasi spesa."],
  "Nada de promessa de ganho garantido nos seus anúncios — além de errado, o Meta e o Google reprovam.":
    ["Nada de promesas de ganancia garantizada en tus anuncios: además de estar mal, Meta y Google los rechazan.",
     "No guaranteed-earnings promises in your ads — besides being wrong, Meta and Google will reject them.", "Niente promesse di guadagno garantito nei tuoi annunci — oltre a essere sbagliato, Meta e Google li rifiutano."],
  "Reembolso: ofereça pelo menos 7 dias de garantia aos seus clientes, como pede a lei do consumidor.":
    ["Reembolso: ofrece al menos 7 días de garantía a tus clientes, como pide la ley del consumidor.",
     "Refunds: offer your customers at least a 7-day guarantee, as consumer law requires.", "Rimborsi: offri ai tuoi clienti almeno 7 giorni di garanzia, come richiede la legge sui consumatori."],
  "Termos de demonstração deste protótipo. Na plataforma final, os termos completos e a política de reembolso ficam publicados nesta tela.":
    ["Términos de demostración de este prototipo. En la plataforma final, los términos completos y la política de reembolso quedan publicados en esta pantalla.",
     "Demo terms for this prototype. On the final platform, the full terms and refund policy are published on this screen.", "Termini demo di questo prototipo. Sulla piattaforma finale, i termini completi e la politica di rimborso sono pubblicati in questa schermata."],
  "Preciso assistir a muitas aulas?": ["¿Necesito ver muchas lecciones?", "Do I need to watch many lessons?", "Devo guardare molte lezioni?"],
  "Não. Como é tudo automático, o treinamento é bem resumido: uma aula principal curtinha (menos de 1 minuto) e quatro opcionais, só para quem quiser detalhe.":
    ["No. Como todo es automático, el entrenamiento es bien resumido: una lección principal cortita (menos de 1 minuto) y cuatro opcionales, solo para quien quiera detalle.",
     "No. Since everything is automatic, training is very short: one short main lesson (under 1 minute) and four optional ones, only for those who want detail.", "No. Siccome è tutto automatico, la formazione è molto breve: una lezione principale breve (meno di 1 minuto) e quattro facoltative, solo per chi vuole i dettagli."],
  "Preciso entender de tecnologia?": ["¿Necesito entender de tecnología?", "Do I need to understand technology?", "Devo capire di tecnologia?"],
  "Não. O fluxo foi feito para quem não entende: você escolhe o tema, a IA monta tudo e você só aprova cada etapa.":
    ["No. El flujo fue hecho para quien no entiende: eliges el tema, la IA arma todo y tú solo apruebas cada etapa.",
     "No. The flow was made for non-technical people: you pick the theme, the AI builds everything and you just approve each step.", "No. Il flusso è stato creato per chi non è tecnico: scegli il tema, l'IA crea tutto e tu approvi ogni passaggio."],
  "Quanto custa anunciar?": ["¿Cuánto cuesta anunciar?", "How much does advertising cost?", "Quanto costa pubblicizzare?"],
  "Você define o orçamento diário (a IA sugere começar com R$ 30/dia). Nada gasta sem a sua aprovação.":
    ["Tú defines el presupuesto diario (la IA sugiere empezar con R$ 30/día). Nada se gasta sin tu aprobación.",
     "You set the daily budget (the AI suggests starting at R$ 30/day). Nothing is spent without your approval.", "Decidi tu il budget giornaliero (l'IA suggerisce di iniziare con R$ 30/giorno). Nulla viene speso senza la tua approvazione."],
  "E se eu quiser um tema que não existe?": ["¿Y si quiero un tema que no existe?", "What if I want a theme that does not exist?", "E se voglio un tema che non esiste?"],
  "Peça aos 15 agentes na tela “Os 15 Agentes”: eles criam o tema novo e ele entra no catálogo.":
    ["Pídelo a los 15 agentes en la pantalla “Los 15 Agentes”: crean el tema nuevo y entra al catálogo.",
     "Ask the 15 agents on the “The 15 Agents” screen: they create the new theme and it joins the catalog.", "Chiedi ai 15 agenti nella schermata “I 15 Agenti”: creano il nuovo tema e lo aggiungono al catalogo."],
  "O selo da Emerald aparece no meu app?": ["¿El sello de Emerald aparece en mi app?", "Does the Emerald badge show in my app?", "Il badge Emerald appare nella mia app?"],
  "Sim, pequeno no rodapé. Se quiser remover, custa R$ 15/mês (demonstração neste protótipo).":
    ["Sí, pequeño en el pie. Si quieres quitarlo, cuesta R$ 15/mes (demostración en este prototipo).",
     "Yes, small in the footer. Removing it costs R$ 15/month (demo in this prototype).", "Sì, piccolo nel piè di pagina. Rimuoverlo costa R$ 15/mese (demo in questo prototipo)."],
  "Não consegui salvar seu progresso do guia agora.":
    ["No pude guardar tu progreso de la guía ahora.", "I could not save your guide progress right now.", "Non sono riuscito a salvare i progressi della guida ora."],
  // Premium e central do parceiro
  "Indique os produtos da Emerald e ganhe comissão em cada venda. Afiliação de demonstração neste protótipo.":
    ["Indica los productos de Emerald y gana comisión en cada venta. Afiliación de demostración en este prototipo.",
     "Refer Emerald products and earn commission on every sale. Demo affiliation in this prototype.", "Consiglia i prodotti Emerald e guadagna una commissione su ogni vendita. Affiliazione demo in questo prototipo."],
  "comissão de": ["comisión del", "commission of", "commissione del"],
  "por venda": ["por venta", "per sale", "per vendita"],
  "Quero me afiliar": ["Quiero afiliarme", "I want to affiliate", "Voglio affiliarmi"],
  "Você já é afiliado ✓": ["Ya eres afiliado ✓", "You are already an affiliate ✓", "Sei già affiliato ✓"],
  "Central do parceiro": ["Central del socio", "Partner center", "Centro partner"],
  "Material de demonstração, original Emerald":
    ["Material de demostración, original Emerald", "Demo material, original Emerald", "Materiale demo, originale Emerald"],
  "Comissão de": ["Comisión del", "Commission of", "Commissione del"],
  "Tudo pronto para divulgar: página, vídeos, imagens, anúncios e textos.":
    ["Todo listo para divulgar: página, videos, imágenes, anuncios y textos.",
     "Everything ready to promote: page, videos, images, ads and copy.", "Tutto pronto per promuovere: pagina, video, immagini, annunci e testi."],
  "Página pronta": ["Página lista", "Ready page", "Pagina pronta"],
  "Vídeos": ["Videos", "Videos", "Video"],
  "Imagens": ["Imágenes", "Images", "Immagini"],
  "Anúncios prontos": ["Anuncios listos", "Ready ads", "Annunci pronti"],
  "Marca & áudio": ["Marca y audio", "Brand & audio", "Brand e audio"],
  "Copies": ["Textos", "Copy", "Copy"],
  "Regras": ["Reglas", "Rules", "Regole"],
  "Sua página de divulgação já está pronta": ["Tu página de divulgación ya está lista", "Your promotion page is ready", "La tua pagina promozionale è pronta"],
  "Vídeo de depoimento de aluno (45 s)": ["Video de testimonio de alumno (45 s)", "Student testimonial video (45 s)", "Video testimonianza di uno studente (45 s)"],
  "Vídeo curto para Reels e TikTok (30 s)": ["Video corto para Reels y TikTok (30 s)", "Short video for Reels and TikTok (30 s)", "Video breve per Reels e TikTok (30 s)"],
  "Demonstração: o vídeo seria baixado aqui.":
    ["Demostración: el video se descargaría aquí.", "Demo: the video would be downloaded here.", "Demo: il video verrebbe scaricato qui."],
  "Feed quadrado": ["Feed cuadrado", "Square feed", "Feed quadrato"],
  "Stories vertical": ["Stories vertical", "Vertical stories", "Storie verticali"],
  "Capa de destaque": ["Portada de destacado", "Highlight cover", "Copertina in evidenza"],
  "Banner largo": ["Banner ancho", "Wide banner", "Banner largo"],
  "Demonstração: a imagem seria baixada aqui.":
    ["Demostración: la imagen se descargaría aquí.", "Demo: the image would be downloaded here.", "Demo: l'immagine verrebbe scaricata qui."],
  "Anúncio 2 — dor e solução em 15 segundos (vídeo)":
    ["Anuncio 2 — dolor y solución en 15 segundos (video)", "Ad 2 — pain and solution in 15 seconds (video)", "Annuncio 2 — dolore e soluzione in 15 secondi (video)"],
  "Anúncio 3 — prova social e garantia (carrossel)":
    ["Anuncio 3 — prueba social y garantía (carrusel)", "Ad 3 — social proof and guarantee (carousel)", "Annuncio 3 — prova sociale e garanzia (carosello)"],
  "Usar na campanha": ["Usar en la campaña", "Use in campaign", "Usa nella campagna"],
  "Anúncio pronto copiado para a Campanha com IA (demonstração).":
    ["Anuncio listo copiado a Campaña con IA (demostración).", "Ready ad copied to Campaign with AI (demo).", "Annuncio pronto copiato in Campagna con IA (demo)."],
  "Identidade do": ["Identidad de", "Identity of", "Identità di"],
  ": use as cores oficiais e a assinatura sonora nos seus vídeos.":
    [": usa los colores oficiales y la firma sonora en tus videos.",
     ": use the official colors and sound signature in your videos.", ": usa i colori ufficiali e la firma sonora nei tuoi video."],
  "Baixar áudio da marca": ["Descargar audio de la marca", "Download brand audio", "Scarica audio del brand"],
  "Demonstração: o áudio da marca seria baixado aqui.":
    ["Demostración: el audio de la marca se descargaría aquí.", "Demo: the brand audio would be downloaded here.", "Demo: l'audio del brand verrebbe scaricato qui."],
  "Kit de marca completo": ["Kit de marca completo", "Complete brand kit", "Kit brand completo"],
  "Demonstração: o kit de marca seria baixado aqui.":
    ["Demostración: el kit de marca se descargaría aquí.", "Demo: the brand kit would be downloaded here.", "Demo: il kit brand verrebbe scaricato qui."],
  "Copiar texto pronto": ["Copiar texto listo", "Copy ready text", "Copia testo pronto"],
  "E-mail curto: assunto “Um passo de cada vez” + texto de 5 linhas pronto para enviar.":
    ["Correo corto: asunto “Un paso a la vez” + texto de 5 líneas listo para enviar.",
     "Short email: subject “One step at a time” + 5-line text ready to send.", "Email breve: oggetto “Un passo alla volta” + testo di 5 righe pronto da inviare."],
  "Nada de promessa de ganho garantido — além de errado, o Meta e o Google reprovam o anúncio.":
    ["Nada de promesas de ganancia garantizada: además de estar mal, Meta y Google rechazan el anuncio.",
     "No guaranteed-earnings promises — besides being wrong, Meta and Google will reject the ad.", "Niente promesse di guadagno garantito — oltre a essere sbagliato, Meta e Google rifiutano l'annuncio."],
  "Não compre pelo seu próprio link para gerar comissão.":
    ["No compres por tu propio enlace para generar comisión.", "Do not buy through your own link to earn commission.", "Non comprare tramite il tuo link per guadagnare commissioni."],
  "Use só o material oficial desta central nos anúncios pagos.":
    ["Usa solo el material oficial de esta central en los anuncios pagos.",
     "Use only this center's official material in paid ads.", "Usa solo il materiale ufficiale di questo centro negli annunci a pagamento."],
  "Reembolso do cliente cancela a comissão daquela venda.":
    ["El reembolso del cliente cancela la comisión de esa venta.", "A customer refund cancels that sale's commission.", "Un rimborso del cliente annulla la commissione di quella vendita."],
  "Quando recebo minha comissão?": ["¿Cuándo recibo mi comisión?", "When do I receive my commission?", "Quando ricevo la mia commissione?"],
  "Após o prazo de garantia da venda, direto na conta cadastrada (demonstração).":
    ["Después del plazo de garantía de la venta, directo en la cuenta registrada (demostración).",
     "After the sale's guarantee period, straight into your registered account (demo).", "Dopo il periodo di garanzia della vendita, direttamente sul conto registrato (demo)."],
  "Posso anunciar no Meta e no Google?": ["¿Puedo anunciar en Meta y Google?", "Can I advertise on Meta and Google?", "Posso pubblicizzare su Meta e Google?"],
  "Sim, com o material oficial desta central e sem promessa de ganho garantido.":
    ["Sí, con el material oficial de esta central y sin promesa de ganancia garantizada.",
     "Yes, with this center's official material and no guaranteed-earnings promises.", "Sì, con il materiale ufficiale di questo centro e senza promesse di guadagno garantito."],
  "Onde tiro dúvidas de parceiro?": ["¿Dónde resuelvo dudas de socio?", "Where do I get partner help?", "Dove ottengo aiuto come partner?"],
  "Na Comunidade e na live dos Bastidores, toda quarta às 10h.":
    ["En la Comunidad y en la live de Detrás de Cámaras, cada miércoles a las 10h.",
     "In the Community and the Behind the Scenes live, every Wednesday at 10 AM.", "Nella Comunità e nella live Dietro le Quinte, ogni mercoledì alle 10:00."],
  "Abrir Central de Ajuda": ["Abrir Central de Ayuda", "Open Help Center", "Apri Centro Assistenza"],
  "Demonstração: a página do parceiro abre aqui.":
    ["Demostración: la página del socio se abre aquí.", "Demo: the partner page opens here.", "Demo: la pagina partner si apre qui."],
  // Campanha
  "O diferencial da Emerald: a IA cria o pixel, instala, monta a campanha no Meta e no Google — e você só aprova. Nada gasta de verdade aqui.":
    ["El diferencial de Emerald: la IA crea el píxel, lo instala, arma la campaña en Meta y Google, y tú solo apruebas. Nada se gasta de verdad aquí.",
     "Emerald's edge: the AI creates the pixel, installs it, builds the campaign on Meta and Google — and you just approve. Nothing is really spent here.", "Il vantaggio Emerald: l'IA crea il pixel, lo installa, prepara la campagna su Meta e Google — e tu approvi soltanto. Qui nulla viene davvero speso."],
  "Simulação completa — nenhum anúncio real é criado":
    ["Simulación completa: ningún anuncio real se crea", "Full simulation — no real ad is created", "Simulazione completa — nessun annuncio reale viene creato"],
  "Fazer tudo por mim com IA": ["Hacer todo por mí con IA", "Do everything for me with AI", "Fai tutto per me con l'IA"],
  "O Gestor de Campanhas está trabalhando…": ["El Gestor de Campañas está trabajando…", "The Campaign Manager is working…", "Il Gestore Campagne sta lavorando…"],
  "Conectando Meta e Google (demonstração)": ["Conectando Meta y Google (demostración)", "Connecting Meta and Google (demo)", "Collegamento a Meta e Google (demo)"],
  "Criando o pixel do seu mini app": ["Creando el píxel de tu mini app", "Creating your mini app pixel", "Creazione del pixel della tua mini app"],
  "Instalando o pixel na página e no checkout":
    ["Instalando el píxel en la página y en el checkout", "Installing the pixel on the page and checkout", "Installazione del pixel sulla pagina e sul checkout"],
  "Conferindo eventos: visita, checkout e compra":
    ["Revisando eventos: visita, checkout y compra", "Checking events: visit, checkout and purchase", "Controllo degli eventi: visita, checkout e acquisto"],
  "Montando público, orçamento e posicionamentos":
    ["Armando público, presupuesto y ubicaciones", "Building audience, budget and placements", "Creazione di pubblico, budget e posizionamenti"],
  "Revisor conferindo o resumo para sua aprovação":
    ["El Revisor revisando el resumen para tu aprobación", "The Reviewer checking the summary for your approval", "Il Revisore controlla il riepilogo per la tua approvazione"],
  "Tudo pronto! Confira o resumo e aprove quando quiser.":
    ["¡Todo listo! Revisa el resumen y aprueba cuando quieras.", "All set! Review the summary and approve whenever you want.", "Tutto pronto! Controlla il riepilogo e approva quando vuoi."],
  "1. Conexões e pixel": ["1. Conexiones y píxel", "1. Connections and pixel", "1. Connessioni e pixel"],
  "Conectar Meta (Facebook/Instagram)": ["Conectar Meta (Facebook/Instagram)", "Connect Meta (Facebook/Instagram)", "Collega Meta (Facebook/Instagram)"],
  "Conectar Google Ads": ["Conectar Google Ads", "Connect Google Ads", "Collega Google Ads"],
  "Criar o pixel automaticamente": ["Crear el píxel automáticamente", "Create the pixel automatically", "Crea il pixel automaticamente"],
  "Instalar o pixel na página e no checkout":
    ["Instalar el píxel en la página y en el checkout", "Install the pixel on the page and checkout", "Installa il pixel sulla pagina e sul checkout"],
  "Conferir os eventos (visita, checkout, compra)":
    ["Revisar los eventos (visita, checkout, compra)", "Check the events (visit, checkout, purchase)", "Controlla gli eventi (visita, checkout, acquisto)"],
  "Pixel (demonstração):": ["Píxel (demostración):", "Pixel (demo):", "Pixel (demo):"],
  "PageView — visita na página ✓": ["PageView — visita a la página ✓", "PageView — page visit ✓", "PageView — visita alla pagina ✓"],
  "InitiateCheckout — início do checkout ✓": ["InitiateCheckout — inicio del checkout ✓", "InitiateCheckout — checkout started ✓", "InitiateCheckout — checkout iniziato ✓"],
  "Purchase — compra concluída ✓": ["Purchase — compra completada ✓", "Purchase — purchase completed ✓", "Purchase — acquisto completato ✓"],
  "2. Sua campanha": ["2. Tu campaña", "2. Your campaign", "2. La tua campagna"],
  "Público (sugerido pela IA)": ["Público (sugerido por la IA)", "Audience (suggested by AI)", "Pubblico (suggerito dall'IA)"],
  "Mulheres e homens, 25–54, Brasil — interesse no tema":
    ["Mujeres y hombres, 25–54, Brasil — interés en el tema", "Women and men, 25–54, Brazil — interested in the theme", "Donne e uomini, 25–54, Brasile — interessati al tema"],
  "Orçamento por dia:": ["Presupuesto por día:", "Budget per day:", "Budget al giorno:"],
  "A IA sugere começar com R$ 30/dia e ajustar pelos resultados.":
    ["La IA sugiere empezar con R$ 30/día y ajustar según los resultados.",
     "The AI suggests starting at R$ 30/day and adjusting based on results.", "L'IA suggerisce di iniziare con R$ 30/giorno e regolare in base ai risultati."],
  "Onde o anúncio aparece (Meta)": ["Dónde aparece el anuncio (Meta)", "Where the ad appears (Meta)", "Dove appare l'annuncio (Meta)"],
  "Feed do Instagram": ["Feed de Instagram", "Instagram Feed", "Feed di Instagram"],
  "Reels": ["Reels", "Reels", "Reels"],
  "Feed do Facebook": ["Feed de Facebook", "Facebook Feed", "Feed di Facebook"],
  "Stories": ["Stories", "Stories", "Storie"],
  "Palavras-chave do Google Ads": ["Palabras clave de Google Ads", "Google Ads keywords", "Parole chiave di Google Ads"],
  "A IA preenche para você": ["La IA lo completa por ti", "The AI fills it in for you", "L'IA lo compila per te"],
  "3. Resumo para você aprovar": ["3. Resumen para que apruebes", "3. Summary for your approval", "3. Riepilogo per la tua approvazione"],
  "Produto:": ["Producto:", "Product:", "Prodotto:"],
  "· página de vendas gerada pela IA": ["· página de ventas generada por la IA", "· sales page generated by AI", "· pagina di vendita generata dall'IA"],
  "Meta Ads:": ["Meta Ads:", "Meta Ads:", "Meta Ads:"],
  "Google Ads:": ["Google Ads:", "Google Ads:", "Google Ads:"],
  "palavras-chave “": ["palabras clave “", "keywords “", "parole chiave “"],
  "a IA preenche ao montar": ["la IA lo completa al armar", "the AI fills it in when building", "l'IA lo compila durante la creazione"],
  "Orçamento:": ["Presupuesto:", "Budget:", "Budget:"],
  "/dia · pixel": ["/día · píxel", "/day · pixel", "/giorno · pixel"],
  "instalado e conferido": ["instalado y revisado", "installed and checked", "installato e controllato"],
  "ainda não instalado": ["aún no instalado", "not installed yet", "non ancora installato"],
  "nenhum posicionamento": ["ninguna ubicación", "no placements", "nessun posizionamento"],
  "Aprovar e subir (simulação)": ["Aprobar y subir (simulación)", "Approve and launch (simulation)", "Approva e lancia (simulazione)"],
  "Campanha no ar (simulação) ✓": ["Campaña en línea (simulación) ✓", "Campaign live (simulation) ✓", "Campagna online (simulazione) ✓"],
  "Campanha aprovada (simulação). Veja os resultados simulados abaixo.":
    ["Campaña aprobada (simulación). Mira los resultados simulados abajo.",
     "Campaign approved (simulation). See the simulated results below.", "Campagna approvata (simulazione). Vedi i risultati simulati qui sotto."],
  "Neste protótipo nada é cobrado e nenhum anúncio real é criado.":
    ["En este prototipo nada se cobra y ningún anuncio real se crea.",
     "In this prototype nothing is charged and no real ad is created.", "In questo prototipo nulla viene addebitato e nessun annuncio reale viene creato."],
  "Simulação — números de exemplo": ["Simulación — números de ejemplo", "Simulation — sample numbers", "Simulazione — numeri di esempio"],
  "Impressões (Meta)": ["Impresiones (Meta)", "Impressions (Meta)", "Impressioni (Meta)"],
  "Cliques (Meta + Google)": ["Clics (Meta + Google)", "Clicks (Meta + Google)", "Clic (Meta + Google)"],
  "Checkouts iniciados (pixel)": ["Checkouts iniciados (píxel)", "Checkouts started (pixel)", "Checkout iniziati (pixel)"],
  "Vendas (checkout)": ["Ventas (checkout)", "Sales (checkout)", "Vendite (checkout)"],
  "Na plataforma real, cada número mostra a fonte (Meta, Google ou checkout), porque os números podem ser diferentes entre eles. Resultado de verdade depende do produto, do criativo e do público.":
    ["En la plataforma real, cada número muestra la fuente (Meta, Google o checkout), porque los números pueden diferir entre ellos. El resultado real depende del producto, del creativo y del público.",
     "On the real platform, every number shows its source (Meta, Google or checkout), because numbers can differ between them. Real results depend on the product, the creative and the audience.", "Sulla piattaforma reale, ogni numero mostra la fonte (Meta, Google o checkout), perché i numeri possono differire tra loro. I risultati veri dipendono dal prodotto, dalla creatività e dal pubblico."],
  "Pausar campanha (simulação)": ["Pausar campaña (simulación)", "Pause campaign (simulation)", "Metti in pausa la campagna (simulazione)"],
  // Meus Apps
  "Tudo que você personalizou e publicou neste protótipo, salvo aqui para continuar quando quiser.":
    ["Todo lo que personalizaste y publicaste en este prototipo, guardado aquí para continuar cuando quieras.",
     "Everything you customized and published in this prototype, saved here so you can continue whenever you want.", "Tutto ciò che hai personalizzato e pubblicato in questo prototipo, salvato qui per continuare quando vuoi."],
  "Você ainda não tem mini apps.": ["Aún no tienes mini apps.", "You don't have any mini apps yet.", "Non hai ancora mini app."],
  "Escolha um tema e a IA monta o primeiro para você.":
    ["Elige un tema y la IA arma la primera para ti.", "Pick a theme and the AI builds your first one.", "Scegli un tema e l'IA crea la prima per te."],
  "Escolher meu primeiro mini app": ["Elegir mi primera mini app", "Choose my first mini app", "Scegli la mia prima mini app"],
  // Agentes
  "Os 15 Agentes da Emerald Agency": ["Los 15 Agentes de Emerald Agency", "The 15 Emerald Agency Agents", "I 15 Agenti di Emerald Agency"],
  "A máquina geradora: cada agente cuida de uma parte, e o Chefe coordena todos. Você escolhe e aprova; eles fazem.":
    ["La máquina generadora: cada agente cuida una parte y el Jefe coordina a todos. Tú eliges y apruebas; ellos hacen.",
     "The generator machine: each agent handles one part, and the Chief coordinates them all. You pick and approve; they do the work.", "La macchina generatrice: ogni agente si occupa di una parte e il Capo li coordina tutti. Tu scegli e approvi; loro fanno il lavoro."],
  "Criar mini app novo com os agentes": ["Crear mini app nueva con los agentes", "Create a new mini app with the agents", "Crea una nuova mini app con gli agenti"],
  "Conte sua ideia em uma frase. Os agentes pesquisam, escrevem e colocam o tema novo no catálogo (simulação neste protótipo).":
    ["Cuenta tu idea en una frase. Los agentes investigan, escriben y colocan el tema nuevo en el catálogo (simulación en este prototipo).",
     "Tell your idea in one sentence. The agents research, write and add the new theme to the catalog (simulation in this prototype).", "Racconta la tua idea in una frase. Gli agenti ricercano, scrivono e aggiungono il nuovo tema al catalogo (simulazione in questo prototipo)."],
  "Nome do tema": ["Nombre del tema", "Theme name", "Nome del tema"],
  "Ex.: Jardinagem em Apartamento": ["Ej.: Jardinería en Apartamento", "E.g. Apartment Gardening", "Es. Giardinaggio in Appartamento"],
  "Sua ideia em uma frase": ["Tu idea en una frase", "Your idea in one sentence", "La tua idea in una frase"],
  "Ex.: ensinar a cuidar de plantas em apartamento pequeno":
    ["Ej.: enseñar a cuidar plantas en un apartamento pequeño", "E.g. teach plant care in a small apartment", "Es. insegnare a curare le piante in un piccolo appartamento"],
  "Os agentes criam para mim": ["Los agentes crean por mí", "The agents create it for me", "Gli agenti lo creano per me"],
  "Dê um nome ao tema para os agentes começarem.":
    ["Dale un nombre al tema para que los agentes empiecen.", "Give the theme a name so the agents can start.", "Dai un nome al tema perché gli agenti possano iniziare."],
  "A máquina geradora está trabalhando…": ["La máquina generadora está trabajando…", "The generator machine is working…", "La macchina generatrice sta lavorando…"],
  "Pesquisa estudou a demanda do tema": ["Investigación estudió la demanda del tema", "Research studied the theme's demand", "Ricerca ha studiato la domanda del tema"],
  "Estrategista definiu público e promessa": ["El Estratega definió público y promesa", "The Strategist defined audience and promise", "Lo Stratega ha definito pubblico e promessa"],
  "Copywriter escreveu aulas e descrição": ["El Copywriter escribió lecciones y descripción", "The Copywriter wrote lessons and description", "Il Copywriter ha scritto lezioni e descrizione"],
  "Diretor de Criativo fez a capa": ["El Director Creativo hizo la portada", "The Creative Director made the cover", "Il Direttore Creativo ha creato la copertina"],
  "Revisor aprovou e publicou no catálogo": ["El Revisor aprobó y publicó en el catálogo", "The Reviewer approved and published it in the catalog", "Il Revisore ha approvato e pubblicato nel catalogo"],
  "Tema novo criado pelos agentes e já está no catálogo!":
    ["¡Tema nuevo creado por los agentes y ya está en el catálogo!", "New theme created by the agents and already in the catalog!", "Nuovo tema creato dagli agenti e già nel catalogo!"],
  "Não consegui criar o tema agora. Tente de novo.":
    ["No pude crear el tema ahora. Inténtalo de nuevo.", "I could not create the theme right now. Try again.", "Non sono riuscito a creare il tema ora. Riprova."],
  "Tema novo criado pelos agentes, passo a passo no celular.":
    ["Tema nuevo creado por los agentes, paso a paso en el celular.", "New theme created by the agents, step by step on your phone.", "Nuovo tema creato dagli agenti, passo dopo passo sul cellulare."],
  // Minha Conta
  "Gerencie sua conta, domínio e configurações. Tudo no seu lugar: você só preenche e salva.":
    ["Gestiona tu cuenta, dominio y configuraciones. Todo en su lugar: tú solo completas y guardas.",
     "Manage your account, domain and settings. Everything in its place: you just fill in and save.", "Gestisci il tuo account, dominio e impostazioni. Tutto al suo posto: compili e salvi."],
  "Informações da Conta": ["Información de la Cuenta", "Account Information", "Informazioni dell'Account"],
  "Mini apps inclusos": ["Mini apps incluidas", "Included mini apps", "Mini app incluse"],
  "Idioma da plataforma salvo.": ["Idioma de la plataforma guardado.", "Platform language saved.", "Lingua della piattaforma salvata."],
  "Editar Perfil": ["Editar Perfil", "Edit Profile", "Modifica Profilo"],
  "Nome completo": ["Nombre completo", "Full name", "Nome completo"],
  "Escreva seu nome completo para salvar.": ["Escribe tu nombre completo para guardar.", "Type your full name to save.", "Scrivi il tuo nome completo per salvare."],
  "Perfil salvo!": ["¡Perfil guardado!", "Profile saved!", "Profilo salvato!"],
  "Salvar Perfil": ["Guardar Perfil", "Save Profile", "Salva Profilo"],
  "Sua URL Pública": ["Tu URL Pública", "Your Public URL", "Il Tuo URL Pubblico"],
  "Cada mini app que você publica fica disponível no seu link único.":
    ["Cada mini app que publicas queda disponible en tu enlace único.",
     "Every mini app you publish is available at your unique link.", "Ogni mini app che pubblichi è disponibile al tuo link unico."],
  "Não precisa de domínio próprio pra começar a vender.":
    ["No necesitas dominio propio para empezar a vender.", "You don't need your own domain to start selling.", "Non ti serve un dominio tuo per iniziare a vendere."],
  "Base do seu link": ["Base de tu enlace", "Your link base", "Base del tuo link"],
  "Seu nome de usuário": ["Tu nombre de usuario", "Your username", "Il tuo nome utente"],
  "Novo nome de usuário": ["Nuevo nombre de usuario", "New username", "Nuovo nome utente"],
  "Salvar usuário": ["Guardar usuario", "Save username", "Salva nome utente"],
  "Use de 3 a 30 letras, números ou hífen. Ex.: minha-marca":
    ["Usa de 3 a 30 letras, números o guion. Ej.: mi-marca", "Use 3 to 30 letters, numbers or hyphens. E.g. my-brand", "Usa da 3 a 30 lettere, numeri o trattini. Es. mio-brand"],
  "Nome de usuário salvo! Seu link já mudou.": ["¡Nombre de usuario guardado! Tu enlace ya cambió.", "Username saved! Your link has changed.", "Nome utente salvato! Il tuo link è cambiato."],
  "Exemplo: ao publicar o app Yoga para Iniciantes, ele fica em":
    ["Ejemplo: al publicar la app Yoga para Principiantes, queda en",
     "Example: when you publish the Yoga for Beginners app, it lives at", "Esempio: quando pubblichi l'app Yoga per Principianti, si trova su"],
  "Registrar Domínio": ["Registrar Dominio", "Register Domain", "Registra Dominio"],
  "Registre o domínio onde seu aplicativo está hospedado para ativar a licença.":
    ["Registra el dominio donde tu aplicación está alojada para activar la licencia.",
     "Register the domain where your app is hosted to activate the license.", "Registra il dominio dove la tua app è ospitata per attivare la licenza."],
  "Domínio registrado:": ["Dominio registrado:", "Registered domain:", "Dominio registrato:"],
  "Domínio (ex.: meuapp.com.br)": ["Dominio (ej.: miapp.com.br)", "Domain (e.g. myapp.com.br)", "Dominio (es. miaapp.com.br)"],
  "Registrar": ["Registrar", "Register", "Registra"],
  "Domínio inválido. Exemplo: meuapp.com.br": ["Dominio inválido. Ejemplo: miapp.com.br", "Invalid domain. Example: myapp.com.br", "Dominio non valido. Esempio: miaapp.com.br"],
  "Domínio registrado!": ["¡Dominio registrado!", "Domain registered!", "Dominio registrato!"],
  "Você pode alterar este domínio quantas vezes precisar.":
    ["Puedes cambiar este dominio cuantas veces necesites.", "You can change this domain as many times as you need.", "Puoi cambiare questo dominio tutte le volte che serve."],
  "Remover domínio": ["Quitar dominio", "Remove domain", "Rimuovi dominio"],
  "Domínio removido.": ["Dominio quitado.", "Domain removed.", "Dominio rimosso."],
  "Hospedagem dos seus apps": ["Alojamiento de tus apps", "Your apps hosting", "Hosting delle tue app"],
  "Seus mini apps e páginas ficam hospedados de graça na Emerald Agency. Por R$ 15,00/mês você remove o selo “Feito com Emerald Agency” do rodapé.":
    ["Tus mini apps y páginas quedan alojadas gratis en Emerald Agency. Por R$ 15,00/mes quitas el sello “Hecho con Emerald Agency” del pie.",
     "Your mini apps and pages are hosted for free at Emerald Agency. For R$ 15.00/month you remove the “Made with Emerald Agency” badge from the footer.", "Le tue mini app e pagine sono ospitate gratis su Emerald Agency. Per R$ 15,00/mese rimuovi il badge “Creato con Emerald Agency” dal piè di pagina."],
  "Selo removido (demonstração — nenhum valor foi cobrado).":
    ["Sello quitado (demostración: ningún valor fue cobrado).", "Badge removed (demo — nothing was charged).", "Badge rimosso (demo — nulla è stato addebitato)."],
  "Grátis — com selo": ["Gratis — con sello", "Free — with badge", "Gratis — con badge"],
  "Tudo no ar de graça, com o selo no rodapé. Assine R$ 15,00/mês pra remover.":
    ["Todo en línea gratis, con el sello en el pie. Suscríbete por R$ 15,00/mes para quitarlo.",
     "Everything live for free, with the badge in the footer. Subscribe for R$ 15.00/month to remove it.", "Tutto online gratis, con il badge nel piè di pagina. Abbonati a R$ 15,00/mese per rimuoverlo."],
  "Remover selo · R$ 15,00/mês": ["Quitar sello · R$ 15,00/mes", "Remove badge · R$ 15.00/month", "Rimuovi badge · R$ 15,00/mese"],
  "Demonstração: selo removido, nenhum valor cobrado.":
    ["Demostración: sello quitado, ningún valor cobrado.", "Demo: badge removed, nothing charged.", "Demo: badge rimosso, nulla addebitato."],
  "Alterar Senha": ["Cambiar Contraseña", "Change Password", "Cambia Password"],
  "Senha atual": ["Contraseña actual", "Current password", "Password attuale"],
  "Nova senha (mínimo 6 caracteres)": ["Nueva contraseña (mínimo 6 caracteres)", "New password (minimum 6 characters)", "Nuova password (minimo 6 caratteri)"],
  "Digite a nova senha": ["Escribe la nueva contraseña", "Type the new password", "Scrivi la nuova password"],
  "Digite sua senha atual.": ["Escribe tu contraseña actual.", "Type your current password.", "Scrivi la tua password attuale."],
  "A nova senha precisa ter pelo menos 6 caracteres.":
    ["La nueva contraseña necesita al menos 6 caracteres.", "The new password needs at least 6 characters.", "La nuova password deve avere almeno 6 caratteri."],
  "Senha alterada (demonstração — nenhuma senha real foi guardada).":
    ["Contraseña cambiada (demostración: ninguna contraseña real fue guardada).",
     "Password changed (demo — no real password was stored).", "Password cambiata (demo — nessuna password reale è stata salvata)."],
  "Senha alterada (demonstração).": ["Contraseña cambiada (demostración).", "Password changed (demo).", "Password cambiata (demo)."],
  "Não consegui salvar agora. Tente de novo.": ["No pude guardar ahora. Inténtalo de nuevo.", "I could not save right now. Try again.", "Non sono riuscito a salvare ora. Riprova."],
  "Nome de usuário precisa ter de 3 a 30 letras, números ou hífen.":
    ["El nombre de usuario necesita de 3 a 30 letras, números o guion.",
     "Username must be 3 to 30 letters, numbers or hyphens.", "Il nome utente deve avere da 3 a 30 lettere, numeri o trattini."],
  "Domínio inválido. Exemplo: meuapp.com.br.": ["Dominio inválido. Ejemplo: miapp.com.br.", "Invalid domain. Example: myapp.com.br.", "Dominio non valido. Esempio: miaapp.com.br."],
  "Escreva seu nome completo.": ["Escribe tu nombre completo.", "Type your full name.", "Scrivi il tuo nome completo."],
  // Sua Opinião
  "Você ajuda a decidir o que a Emerald Agency constrói a seguir. Vote e, se quiser, conte mais no comentário.":
    ["Ayudas a decidir qué construye Emerald Agency a continuación. Vota y, si quieres, cuenta más en el comentario.",
     "You help decide what Emerald Agency builds next. Vote and, if you like, tell us more in the comment.", "Aiuti a decidere cosa Emerald Agency costruirà dopo. Vota e, se vuoi, racconta di più nel commento."],
  "O que você mais quer ver a seguir na Emerald?":
    ["¿Qué es lo que más quieres ver a continuación en Emerald?", "What do you most want to see next at Emerald?", "Cosa vuoi vedere di più prossimamente su Emerald?"],
  "Opções da enquete": ["Opciones de la encuesta", "Poll options", "Opzioni del sondaggio"],
  "Novos temas de mini apps": ["Nuevos temas de mini apps", "New mini app themes", "Nuovi temi di mini app"],
  "Mais criativos prontos toda semana": ["Más creativos listos cada semana", "More ready creatives every week", "Più creatività pronte ogni settimana"],
  "Campanhas ainda mais automáticas": ["Campañas aún más automáticas", "Even more automatic campaigns", "Campagne ancora più automatiche"],
  "Mais lives e comunidade": ["Más lives y comunidad", "More lives and community", "Più live e comunità"],
  "Páginas e funis mais rápidos": ["Páginas y embudos más rápidos", "Faster pages and funnels", "Pagine e funnel più veloci"],
  "Quer detalhar? (opcional)": ["¿Quieres detallar? (opcional)", "Want to add detail? (optional)", "Vuoi aggiungere dettagli? (facoltativo)"],
  "Ex.: um tema de confeitaria para vender na minha cidade…":
    ["Ej.: un tema de repostería para vender en mi ciudad…", "E.g. a baking theme to sell in my city…", "Es. un tema di pasticceria da vendere nella mia città…"],
  "Escolha uma opção para votar.": ["Elige una opción para votar.", "Pick an option to vote.", "Scegli un'opzione per votare."],
  "Seu voto salvo:": ["Tu voto guardado:", "Your saved vote:", "Il tuo voto salvato:"],
  ". Pode trocar quando quiser e enviar de novo.":
    [". Puedes cambiarlo cuando quieras y enviarlo de nuevo.", ". You can change it whenever you want and send again.", ". Puoi cambiarlo quando vuoi e inviare di nuovo."],
  "Enviar minha opinião": ["Enviar mi opinión", "Send my opinion", "Invia la mia opinione"],
  "Opinião registrada. Obrigado por ajudar a Emerald a melhorar!":
    ["Opinión registrada. ¡Gracias por ayudar a Emerald a mejorar!", "Opinion recorded. Thanks for helping Emerald improve!", "Opinione registrata. Grazie per aiutare Emerald a migliorare!"],
  "Não consegui registrar seu voto agora. Tente de novo.":
    ["No pude registrar tu voto ahora. Inténtalo de nuevo.", "I could not record your vote right now. Try again.", "Non sono riuscito a registrare il tuo voto ora. Riprova."],
  // Minhas Páginas
  "As páginas de vendas que a IA gerar para você ficam guardadas aqui, com link e status.":
    ["Las páginas de ventas que la IA genere para ti quedan guardadas aquí, con enlace y estado.",
     "The sales pages the AI generates for you are kept here, with link and status.", "Le pagine di vendita che l'IA genera per te sono salvate qui, con link e stato."],
  "página gerada": ["página generada", "generated page", "pagina generata"],
  "páginas geradas": ["páginas generadas", "generated pages", "pagine generate"],
  "publicada": ["publicada", "published", "pubblicata"],
  "publicadas": ["publicadas", "published", "pubblicate"],
  "em rascunho.": ["en borrador.", "in draft.", "in bozza."],
  "Nenhuma página ainda": ["Ninguna página aún", "No pages yet", "Ancora nessuna pagina"],
  "Gere sua primeira página de vendas com um clique — a IA escreve tudo e ela aparece aqui automaticamente.":
    ["Genera tu primera página de ventas con un clic: la IA escribe todo y aparece aquí automáticamente.",
     "Generate your first sales page with one click — the AI writes everything and it appears here automatically.", "Genera la tua prima pagina di vendita con un clic — l'IA scrive tutto e appare qui automaticamente."],
  "Gerar minha primeira página": ["Generar mi primera página", "Generate my first page", "Genera la mia prima pagina"],
  "Voltar a rascunho": ["Volver a borrador", "Back to draft", "Torna a bozza"],
  "Gerar outra página com IA": ["Generar otra página con IA", "Generate another page with AI", "Genera un'altra pagina con IA"],
  "Página voltou para rascunho.": ["La página volvió a borrador.", "Page moved back to draft.", "Pagina tornata in bozza."],
  "Página publicada!": ["¡Página publicada!", "Page published!", "Pagina pubblicata!"],
  "Não consegui mudar o status agora.": ["No pude cambiar el estado ahora.", "I could not change the status right now.", "Non sono riuscito a cambiare lo stato ora."],
  "Página excluída.": ["Página eliminada.", "Page deleted.", "Pagina eliminata."],
  "Não consegui excluir a página agora.": ["No pude eliminar la página ahora.", "I could not delete the page right now.", "Non sono riuscito a eliminare la pagina ora."],
  // Bastidores
  "Toda quarta-feira, às 10h, a equipe Emerald mostra os bastidores, responde dúvidas e apresenta novidades.":
    ["Cada miércoles, a las 10h, el equipo Emerald muestra el detrás de cámaras, responde dudas y presenta novedades.",
     "Every Wednesday at 10 AM, the Emerald team shows behind the scenes, answers questions and shares what's new.", "Ogni mercoledì alle 10:00, il team Emerald mostra il dietro le quinte, risponde alle domande e presenta le novità."],
  "Live semanal · quarta 10h": ["Live semanal · miércoles 10h", "Weekly live · Wednesday 10 AM", "Live settimanale · mercoledì 10:00"],
  "Estamos ao vivo agora!": ["¡Estamos en vivo ahora!", "We are live now!", "Siamo dal vivo ora!"],
  "Próxima transmissão:": ["Próxima transmisión:", "Next broadcast:", "Prossima trasmissione:"],
  ", às 10h": [", a las 10h", ", at 10 AM", ", alle 10:00"],
  "Tema da semana: tirando seu mini app do papel — perguntas ao vivo no final.":
    ["Tema de la semana: sacando tu mini app del papel, con preguntas en vivo al final.",
     "This week's theme: getting your mini app off the ground — live questions at the end.", "Tema della settimana: far decollare la tua mini app — domande dal vivo alla fine."],
  "Entrar na live (demonstração)": ["Entrar a la live (demostración)", "Join the live (demo)", "Entra nella live (demo)"],
  "Demonstração: a sala da live abre aqui na quarta, às 10h.":
    ["Demostración: la sala de la live se abre aquí el miércoles, a las 10h.",
     "Demo: the live room opens here on Wednesday at 10 AM.", "Demo: la sala della live si apre qui mercoledì alle 10:00."],
  "Lembrete por e-mail ligado ✓": ["Recordatorio por correo activado ✓", "Email reminder on ✓", "Promemoria email attivo ✓"],
  "Lembrar por e-mail": ["Recordar por correo", "Remind me by email", "Ricordamelo via email"],
  "Vamos te lembrar em": ["Te recordaremos en", "We will remind you at", "Ti ricorderemo a"],
  "antes de começar (demonstração).": ["antes de empezar (demostración).", "before it starts (demo).", "prima che inizi (demo)."],
  "Ative o lembrete e a gente te avisa por e-mail antes de começar.":
    ["Activa el recordatorio y te avisamos por correo antes de empezar.",
     "Turn on the reminder and we'll email you before it starts.", "Attiva il promemoria e ti avviseremo via email prima che inizi."],
  "Lembrete por e-mail desligado.": ["Recordatorio por correo desactivado.", "Email reminder off.", "Promemoria email disattivato."],
  "Replays das últimas semanas": ["Repeticiones de las últimas semanas", "Replays from recent weeks", "Replay delle ultime settimane"],
  "Como escolher o tema que vende na sua cidade":
    ["Cómo elegir el tema que vende en tu ciudad", "How to pick the theme that sells in your city", "Come scegliere il tema che vende nella tua città"],
  "Pixel sem mistério: o que olhar nos números":
    ["Píxel sin misterio: qué mirar en los números", "Pixel with no mystery: what to look at in the numbers", "Pixel senza misteri: cosa guardare nei numeri"],
  "Do primeiro clique à primeira venda": ["Del primer clic a la primera venta", "From the first click to the first sale", "Dal primo clic alla prima vendita"],
  "· replay (demonstração)": ["· repetición (demostración)", "· replay (demo)", "· replay (demo)"],
  "Demonstração: o replay abre aqui.": ["Demostración: la repetición se abre aquí.", "Demo: the replay opens here.", "Demo: il replay si apre qui."],
  // Comunidade
  "Membros Emerald se ajudam, mostram resultados e tiram dúvidas juntos.":
    ["Los miembros Emerald se ayudan, muestran resultados y resuelven dudas juntos.",
     "Emerald members help each other, share results and answer questions together.", "I membri Emerald si aiutano, mostrano risultati e rispondono alle domande insieme."],
  "Grupo dos membros": ["Grupo de miembros", "Members group", "Gruppo dei membri"],
  "Conversa diária, dúvidas e vitórias de quem já está vendendo com a Emerald.":
    ["Conversación diaria, dudas y victorias de quien ya está vendiendo con Emerald.",
     "Daily conversation, questions and wins from people already selling with Emerald.", "Conversazione quotidiana, domande e vittorie di chi sta già vendendo con Emerald."],
  "Entrar no grupo (demonstração)": ["Entrar al grupo (demostración)", "Join the group (demo)", "Entra nel gruppo (demo)"],
  "Demonstração: aqui você entra no grupo dos membros.":
    ["Demostración: aquí entras al grupo de miembros.", "Demo: this is where you join the members group.", "Demo: qui entri nel gruppo dei membri."],
  "Canal de avisos": ["Canal de avisos", "Announcements channel", "Canale annunci"],
  "Só o importante: temas novos, lives e melhorias da plataforma. Sem spam.":
    ["Solo lo importante: temas nuevos, lives y mejoras de la plataforma. Sin spam.",
     "Only what matters: new themes, lives and platform improvements. No spam.", "Solo ciò che conta: nuovi temi, live e miglioramenti della piattaforma. Niente spam."],
  "Seguir avisos (demonstração)": ["Seguir avisos (demostración)", "Follow announcements (demo)", "Segui gli annunci (demo)"],
  "Demonstração: aqui você segue o canal de avisos.":
    ["Demostración: aquí sigues el canal de avisos.", "Demo: this is where you follow the announcements channel.", "Demo: qui segui il canale annunci."],
  "Links úteis": ["Enlaces útiles", "Useful links", "Link utili"],
  "Live toda quarta, às 10h": ["Live cada miércoles, a las 10h", "Live every Wednesday at 10 AM", "Live ogni mercoledì alle 10:00"],
  "Uma aula principal curtinha": ["Una lección principal cortita", "One short main lesson", "Una lezione principale breve"],
  "Passo a passo com checklist": ["Paso a paso con lista de verificación", "Step by step with a checklist", "Passo dopo passo con checklist"],
  "Vote no que vem a seguir": ["Vota por lo que viene", "Vote on what's next", "Vota ciò che viene dopo"],
  "Central de Ajuda": ["Central de Ayuda", "Help Center", "Centro Assistenza"],
  "Respostas rápidas": ["Respuestas rápidas", "Quick answers", "Risposte rapide"],
  "Perfil, link público e domínio": ["Perfil, enlace público y dominio", "Profile, public link and domain", "Profilo, link pubblico e dominio"],
  "Regras rápidas da casa": ["Reglas rápidas de la casa", "Quick house rules", "Regole rapide della casa"],
  "• Respeito sempre: dúvida de iniciante é bem-vinda.":
    ["• Respeto siempre: la duda de principiante es bienvenida.", "• Respect always: beginner questions are welcome.", "• Rispetto sempre: le domande dei principianti sono benvenute."],
  "• Nada de spam ou venda de cursos de terceiros no grupo.":
    ["• Nada de spam ni venta de cursos de terceros en el grupo.", "• No spam or selling third-party courses in the group.", "• Niente spam o vendita di corsi di terzi nel gruppo."],
  "• Resultado se mostra com número e fonte — sem promessa milagrosa.":
    ["• El resultado se muestra con número y fuente, sin promesa milagrosa.",
     "• Results are shown with numbers and sources — no miracle promises.", "• I risultati si mostrano con numeri e fonti — niente promesse miracolose."],
  // Ajuda
  "Busque sua dúvida ou navegue por categoria. Quase tudo aqui é automático — a resposta costuma ser curta.":
    ["Busca tu duda o navega por categoría. Casi todo aquí es automático: la respuesta suele ser corta.",
     "Search your question or browse by category. Almost everything here is automatic — answers are usually short.", "Cerca la tua domanda o sfoglia per categoria. Quasi tutto qui è automatico — le risposte di solito sono brevi."],
  "Buscar na ajuda": ["Buscar en la ayuda", "Search help", "Cerca nell'aiuto"],
  "Buscar… ex.: pixel, checkout, selo": ["Buscar… ej.: píxel, checkout, sello", "Search… e.g. pixel, checkout, badge", "Cerca… es. pixel, checkout, badge"],
  "Categorias de ajuda": ["Categorías de ayuda", "Help categories", "Categorie di aiuto"],
  "Nada encontrado para “": ["Nada encontrado para “", "Nothing found for “", "Niente trovato per “"],
  "”. Tente outra palavra ou fale com a gente abaixo.":
    ["”. Prueba otra palabra o habla con nosotros abajo.", "”. Try another word or talk to us below.", "”. Prova un'altra parola o parlaci qui sotto."],
  "Não achou? Fale com a gente": ["¿No lo encontraste? Habla con nosotros", "Didn't find it? Talk to us", "Non l'hai trovato? Parlaci"],
  "Suporte em português, em dias úteis. Ou pergunte ao vivo na quarta, às 10h.":
    ["Soporte en portugués, en días hábiles. O pregunta en vivo el miércoles, a las 10h.",
     "Support in Portuguese on business days. Or ask live on Wednesday at 10 AM.", "Supporto in portoghese nei giorni lavorativi. Oppure chiedi dal vivo mercoledì alle 10:00."],
  "Falar com o suporte": ["Hablar con soporte", "Talk to support", "Parla con il supporto"],
  "Demonstração: aqui abre o canal de suporte.":
    ["Demostración: aquí se abre el canal de soporte.", "Demo: the support channel opens here.", "Demo: il canale di supporto si apre qui."],
  "Começando": ["Empezando", "Getting started", "Iniziare"],
  "Páginas e funil": ["Páginas y embudo", "Pages and funnel", "Pagine e funnel"],
  "Campanhas": ["Campañas", "Campaigns", "Campagne"],
  "Conta e pagamentos": ["Cuenta y pagos", "Account and payments", "Account e pagamenti"],
  "Por onde eu começo?": ["¿Por dónde empiezo?", "Where do I start?", "Da dove inizio?"],
  "Assista à aula principal do Treinamento rápido (menos de 1 minuto), escolha um tema no catálogo e deixe a IA montar. Você só aprova.":
    ["Mira la lección principal del Entrenamiento rápido (menos de 1 minuto), elige un tema en el catálogo y deja que la IA lo arme. Tú solo apruebas.",
     "Watch the Quick training main lesson (under 1 minute), pick a theme from the catalog and let the AI build it. You just approve.", "Guarda la lezione principale della Formazione rapida (meno di 1 minuto), scegli un tema dal catalogo e lascia che l'IA lo crei. Tu approvi soltanto."],
  "Não. O fluxo foi feito para quem não entende: você escolhe o tema, a IA faz tudo e você confere cada etapa antes de publicar.":
    ["No. El flujo fue hecho para quien no entiende: eliges el tema, la IA hace todo y revisas cada etapa antes de publicar.",
     "No. The flow was made for non-technical people: you pick the theme, the AI does everything and you review each step before publishing.", "No. Il flusso è stato creato per chi non è tecnico: scegli il tema, l'IA fa tutto e tu controlli ogni passaggio prima di pubblicare."],
  "Posso trocar nome, cor e preço do meu mini app?":
    ["¿Puedo cambiar nombre, color y precio de mi mini app?", "Can I change my mini app's name, color and price?", "Posso cambiare nome, colore e prezzo della mia mini app?"],
  "Sim, no Editor. A IA já entrega tudo preenchido; troque só o que não combinar com você e publique de novo.":
    ["Sí, en el Editor. La IA ya entrega todo completado; cambia solo lo que no combine contigo y publica de nuevo.",
     "Yes, in the Editor. The AI delivers everything filled in; change only what doesn't fit you and publish again.", "Sì, nell'Editor. L'IA consegna tutto compilato; cambia solo ciò che non fa per te e pubblica di nuovo."],
  "Como removo o selo “Feito com Emerald Agency”?":
    ["¿Cómo quito el sello “Hecho con Emerald Agency”?", "How do I remove the “Made with Emerald Agency” badge?", "Come rimuovo il badge “Creato con Emerald Agency”?"],
  "No Editor, marque “Remover o selo” (R$ 15/mês; demonstração neste protótipo) ou veja a opção em Minha Conta, na hospedagem.":
    ["En el Editor, marca “Quitar el sello” (R$ 15/mes; demostración en este prototipo) o mira la opción en Mi Cuenta, en el alojamiento.",
     "In the Editor, check “Remove the badge” (R$ 15/month; demo in this prototype) or see the option in My Account, under hosting.", "Nell'Editor, seleziona “Rimuovi il badge” (R$ 15/mese; demo in questo prototipo) oppure vedi l'opzione in Il Mio Account, sotto hosting."],
  "Onde ficam as páginas que eu gero?": ["¿Dónde quedan las páginas que genero?", "Where do the pages I generate go?", "Dove vanno le pagine che genero?"],
  "Em Minhas Páginas, com link, idioma, preço e status. Você pode copiar o link, abrir, voltar para rascunho ou excluir.":
    ["En Mis Páginas, con enlace, idioma, precio y estado. Puedes copiar el enlace, abrir, volver a borrador o eliminar.",
     "In My Pages, with link, language, price and status. You can copy the link, open it, move it back to draft or delete it.", "In Le Mie Pagine, con link, lingua, prezzo e stato. Puoi copiare il link, aprirla, riportarla in bozza o eliminarla."],
  "O que é upsell e downsell?": ["¿Qué es upsell y downsell?", "What are upsell and downsell?", "Cosa sono upsell e downsell?"],
  "Upsell é um produto extra oferecido logo depois da compra. Downsell é uma oferta menor para quem recusou. A IA sugere os dois no Funil de Upsells.":
    ["Upsell es un producto extra ofrecido justo después de la compra. Downsell es una oferta menor para quien rechazó. La IA sugiere ambos en el Embudo de Upsells.",
     "An upsell is an extra product offered right after purchase. A downsell is a smaller offer for those who declined. The AI suggests both in the Upsell Funnel.", "Un upsell è un prodotto extra offerto subito dopo l'acquisto. Un downsell è un'offerta più piccola per chi ha rifiutato. L'IA suggerisce entrambi nel Funnel di Upsell."],
  "O que é o pixel?": ["¿Qué es el píxel?", "What is the pixel?", "Cos'è il pixel?"],
  "Um código que avisa o Meta e o Google quem visitou, quem chegou ao checkout e quem comprou. Na tela Campanha com IA, a IA cria e instala para você.":
    ["Un código que avisa a Meta y a Google quién visitó, quién llegó al checkout y quién compró. En la pantalla Campaña con IA, la IA lo crea e instala por ti.",
     "A code that tells Meta and Google who visited, who reached checkout and who bought. On the Campaign with AI screen, the AI creates and installs it for you.", "Un codice che dice a Meta e a Google chi ha visitato, chi è arrivato al checkout e chi ha comprato. Nella schermata Campagna con IA, l'IA lo crea e lo installa per te."],
  "Você define o orçamento diário — a IA sugere começar com R$ 30/dia. Nada gasta sem a sua aprovação.":
    ["Tú defines el presupuesto diario: la IA sugiere empezar con R$ 30/día. Nada se gasta sin tu aprobación.",
     "You set the daily budget — the AI suggests starting at R$ 30/day. Nothing is spent without your approval.", "Decidi tu il budget giornaliero — l'IA suggerisce di iniziare con R$ 30/giorno. Nulla viene speso senza la tua approvazione."],
  "Como recebo o dinheiro das vendas?": ["¿Cómo recibo el dinero de las ventas?", "How do I receive sales money?", "Come ricevo i soldi delle vendite?"],
  "O checkout é seu: cole seu link no Editor e na página. Você fica com 100% do valor, direto na sua conta.":
    ["El checkout es tuyo: pega tu enlace en el Editor y en la página. Te quedas con el 100% del valor, directo en tu cuenta.",
     "The checkout is yours: paste your link in the Editor and on the page. You keep 100% of the amount, straight into your account.", "Il checkout è tuo: incolla il tuo link nell'Editor e sulla pagina. Tieni il 100% dell'importo, direttamente sul tuo conto."],
  "Como troco meu nome de usuário e domínio?":
    ["¿Cómo cambio mi nombre de usuario y dominio?", "How do I change my username and domain?", "Come cambio nome utente e dominio?"],
  "Em Minha Conta: nome de usuário do link público, domínio registrado, perfil, idioma da plataforma e senha, tudo num lugar só.":
    ["En Mi Cuenta: nombre de usuario del enlace público, dominio registrado, perfil, idioma de la plataforma y contraseña, todo en un solo lugar.",
     "In My Account: public-link username, registered domain, profile, platform language and password, all in one place.", "In Il Mio Account: nome utente del link pubblico, dominio registrato, profilo, lingua della piattaforma e password, tutto in un unico posto."],
  "Onde vejo quem comprou meu mini app?": ["¿Dónde veo quién compró mi mini app?", "Where do I see who bought my mini app?", "Dove vedo chi ha comprato la mia mini app?"],
  "Na tela Assinantes: contadores, busca, filtros e a lista de clientes de cada mini app, com mensagens automáticas configuráveis.":
    ["En la pantalla Suscriptores: contadores, búsqueda, filtros y la lista de clientes de cada mini app, con mensajes automáticos configurables.",
     "On the Subscribers screen: counters, search, filters and the customer list for each mini app, with configurable automatic messages.", "Nella schermata Abbonati: contatori, ricerca, filtri e l'elenco dei clienti di ogni mini app, con messaggi automatici configurabili."],
  "Quando é a live dos Bastidores?": ["¿Cuándo es la live de Detrás de Cámaras?", "When is the Behind the Scenes live?", "Quando è la live Dietro le Quinte?"],
  "Toda quarta-feira, às 10h. Ative o lembrete por e-mail na tela Bastidores ao Vivo e assista aos replays quando quiser.":
    ["Cada miércoles, a las 10h. Activa el recordatorio por correo en la pantalla Detrás de Cámaras en Vivo y mira las repeticiones cuando quieras.",
     "Every Wednesday at 10 AM. Turn on the email reminder on the Live Behind the Scenes screen and watch replays whenever you want.", "Ogni mercoledì alle 10:00. Attiva il promemoria email nella schermata Dietro le Quinte dal Vivo e guarda i replay quando vuoi."],
  // Assinantes
  "Quem comprou seus mini apps, em um lugar só — com mensagens automáticas trabalhando por você.":
    ["Quién compró tus mini apps, en un solo lugar, con mensajes automáticos trabajando por ti.",
     "Everyone who bought your mini apps, in one place — with automatic messages working for you.", "Chi ha comprato le tue mini app, in un unico posto — con messaggi automatici che lavorano per te."],
  "Clientes de demonstração — suas vendas reais aparecem aqui":
    ["Clientes de demostración: tus ventas reales aparecen aquí", "Demo customers — your real sales appear here", "Clienti demo — le tue vendite reali appaiono qui"],
  "Ajustes e mensagens automáticas": ["Ajustes y mensajes automáticos", "Settings and automatic messages", "Impostazioni e messaggi automatici"],
  "clientes no total": ["clientes en total", "customers in total", "clienti in totale"],
  "assinantes ativos": ["suscriptores activos", "active subscribers", "abbonati attivi"],
  "em período de teste": ["en período de prueba", "on trial", "in prova"],
  "receita mensal dos ativos": ["ingreso mensual de los activos", "monthly revenue from active", "ricavi mensili dagli attivi"],
  "Buscar assinante": ["Buscar suscriptor", "Search subscriber", "Cerca abbonato"],
  "Buscar por nome ou e-mail…": ["Buscar por nombre o correo…", "Search by name or email…", "Cerca per nome o email…"],
  "Filtrar por status": ["Filtrar por estado", "Filter by status", "Filtra per stato"],
  "Filtrar por mini app": ["Filtrar por mini app", "Filter by mini app", "Filtra per mini app"],
  "Mostrando": ["Mostrando", "Showing", "Mostrando"],
  "de": ["de", "of", "di"],
  "clientes": ["clientes", "customers", "clienti"],
  "Nenhum cliente com esse filtro. Limpe a busca para ver todos.":
    ["Ningún cliente con ese filtro. Limpia la búsqueda para ver todos.",
     "No customers match that filter. Clear the search to see everyone.", "Nessun cliente con questo filtro. Cancella la ricerca per vederli tutti."],
  "A IA já escreveu as mensagens. Ligue ou desligue cada uma e troque o texto só se quiser — o envio é automático (demonstração).":
    ["La IA ya escribió los mensajes. Activa o desactiva cada uno y cambia el texto solo si quieres: el envío es automático (demostración).",
     "The AI already wrote the messages. Turn each one on or off and change the text only if you want — sending is automatic (demo).", "L'IA ha già scritto i messaggi. Attiva o disattiva ognuno e cambia il testo solo se vuoi — l'invio è automatico (demo)."],
  "Boas-vindas (logo após a compra)": ["Bienvenida (justo después de la compra)", "Welcome (right after purchase)", "Benvenuto (subito dopo l'acquisto)"],
  "Lembrete de retorno (3 dias sem abrir)": ["Recordatorio de regreso (3 días sin abrir)", "Come-back reminder (3 days without opening)", "Promemoria di ritorno (3 giorni senza aprire)"],
  "Recuperação (assinatura cancelada)": ["Recuperación (suscripción cancelada)", "Win-back (canceled subscription)", "Recupero (abbonamento annullato)"],
  "E-mail de suporte mostrado aos clientes": ["Correo de soporte mostrado a los clientes", "Support email shown to customers", "Email di supporto mostrata ai clienti"],
  "Salvar ajustes": ["Guardar ajustes", "Save settings", "Salva impostazioni"],
  "Ajustes e mensagens automáticas salvos.":
    ["Ajustes y mensajes automáticos guardados.", "Settings and automatic messages saved.", "Impostazioni e messaggi automatici salvati."],
  "Mini app Emerald": ["Mini app Emerald", "Emerald mini app", "Mini app Emerald"],
  // Prévia do mini app
  "Prévia:": ["Vista previa:", "Preview:", "Anteprima:"],
  "Fechar prévia": ["Cerrar vista previa", "Close preview", "Chiudi anteprima"],
  "Quem está vendo a prévia": ["Quién está viendo la vista previa", "Who is viewing the preview", "Chi sta guardando l'anteprima"],
  "Visão do dono — testar": ["Vista del dueño — probar", "Owner view — test", "Vista del proprietario — prova"],
  "Visão do cliente final": ["Vista del cliente final", "End customer view", "Vista del cliente finale"],
  "Você é o dono: aqui as aulas abrem normalmente para você testar tudo antes de vender.":
    ["Eres el dueño: aquí las lecciones se abren normalmente para que pruebes todo antes de vender.",
     "You are the owner: here lessons open normally so you can test everything before selling.", "Sei il proprietario: qui le lezioni si aprono normalmente così puoi provare tutto prima di vendere."],
  "Cliente final depois da compra (demonstração): as aulas estão liberadas.":
    ["Cliente final después de la compra (demostración): las lecciones están liberadas.",
     "End customer after purchase (demo): lessons are unlocked.", "Cliente finale dopo l'acquisto (demo): le lezioni sono sbloccate."],
  "Cliente final antes da compra: as aulas ficam bloqueadas com cadeado. Ele só entra depois de comprar.":
    ["Cliente final antes de la compra: las lecciones quedan bloqueadas con candado. Solo entra después de comprar.",
     "End customer before purchase: lessons are locked with a padlock. They only get in after buying.", "Cliente finale prima dell'acquisto: le lezioni sono bloccate con un lucchetto. Entra solo dopo aver comprato."],
  "Olá! Que bom te ver por aqui.": ["¡Hola! Qué bueno verte por aquí.", "Hi! Great to see you here.", "Ciao! Che bello vederti qui."],
  "Continue de onde parou": ["Continúa donde quedaste", "Pick up where you left off", "Riprendi da dove hai lasciato"],
  "Comece pela Aula 1": ["Empieza por la Lección 1", "Start with Lesson 1", "Inizia dalla Lezione 1"],
  "Continuar aula": ["Continuar lección", "Continue lesson", "Continua la lezione"],
  "Abrir a Aula 1": ["Abrir la Lección 1", "Open Lesson 1", "Apri la Lezione 1"],
  "As": ["Las", "All", "Tutte"],
  "aulas liberam logo depois da compra.": ["lecciones se liberan justo después de la compra.", "lessons unlock right after purchase.", "lezioni si sbloccano subito dopo l'acquisto."],
  "Comprar e liberar as aulas ·": ["Comprar y liberar las lecciones ·", "Buy and unlock the lessons ·", "Compra e sblocca le lezioni ·"],
  "Compra de demonstração — nada é cobrado aqui.":
    ["Compra de demostración: nada se cobra aquí.", "Demo purchase — nothing is charged here.", "Acquisto demo — qui nulla viene addebitato."],
  "aulas · quiz de perfil · áudios guiados":
    ["lecciones · quiz de perfil · audios guiados", "lessons · profile quiz · guided audios", "lezioni · quiz del profilo · audio guidati"],
  "Aulas bloqueadas: o cliente só abre depois de comprar.":
    ["Lecciones bloqueadas: el cliente solo abre después de comprar.",
     "Locked lessons: customers only open them after buying.", "Lezioni bloccate: i clienti le aprono solo dopo aver comprato."],
  "· concluída": ["· completada", "· completed", "· completata"],
  "· toque para abrir": ["· toca para abrir", "· tap to open", "· tocca per aprire"],
  "Bloqueada — libera após a compra": ["Bloqueada — se libera tras la compra", "Locked — unlocks after purchase", "Bloccata — si sblocca dopo l'acquisto"],
  "e todas as outras": ["y todas las demás", "and all the other", "e tutte le altre"],
  "aulas só abrem depois da compra do": ["lecciones solo se abren después de la compra de", "lessons only open after buying", "lezioni si aprono solo dopo aver comprato"],
  "Comprar agora ·": ["Comprar ahora ·", "Buy now ·", "Compra ora ·"],
  "Compra de demonstração — nada é cobrado aqui. Na plataforma, o pagamento libera o acesso na hora.":
    ["Compra de demostración: nada se cobra aquí. En la plataforma, el pago libera el acceso al instante.",
     "Demo purchase — nothing is charged here. On the platform, payment unlocks access instantly.", "Acquisto demo — qui nulla viene addebitato. Sulla piattaforma, il pagamento sblocca l'accesso all'istante."],
  "Voltar para a lista de aulas": ["Volver a la lista de lecciones", "Back to the lesson list", "Torna all'elenco delle lezioni"],
  "Todas as aulas": ["Todas las lecciones", "All lessons", "Tutte le lezioni"],
  "Passo a passo desta aula": ["Paso a paso de esta lección", "Step by step for this lesson", "Passo dopo passo di questa lezione"],
  "Concluir a última aula": ["Completar la última lección", "Complete the last lesson", "Completa l'ultima lezione"],
  "Quiz de perfil · pergunta": ["Quiz de perfil · pregunta", "Profile quiz · question", "Quiz del profilo · domanda"],
  "Quanto tempo você tem por dia?": ["¿Cuánto tiempo tienes por día?", "How much time do you have per day?", "Quanto tempo hai al giorno?"],
  "5 minutos": ["5 minutos", "5 minutes", "5 minuti"],
  "15 minutos": ["15 minutos", "15 minutes", "15 minuti"],
  "30 minutos ou mais": ["30 minutos o más", "30 minutes or more", "30 minuti o più"],
  "Você já tentou algo parecido antes?": ["¿Ya probaste algo parecido antes?", "Have you tried something like this before?", "Hai già provato qualcosa di simile prima?"],
  "Nunca tentei": ["Nunca lo probé", "Never tried", "Mai provato"],
  "Tentei e parei": ["Lo probé y paré", "Tried and stopped", "Provato e smesso"],
  "Já faço, quero melhorar": ["Ya lo hago, quiero mejorar", "I already do it, I want to improve", "Lo faccio già, voglio migliorare"],
  "O que você mais quer agora?": ["¿Qué es lo que más quieres ahora?", "What do you want most right now?", "Cosa vuoi di più in questo momento?"],
  "Começar do zero": ["Empezar desde cero", "Start from zero", "Iniziare da zero"],
  "Criar o hábito": ["Crear el hábito", "Build the habit", "Creare l'abitudine"],
  "Avançar mais rápido": ["Avanzar más rápido", "Move faster", "Avanzare più in fretta"],
  "Seu perfil: Começo Guiado": ["Tu perfil: Comienzo Guiado", "Your profile: Guided Start", "Il tuo profilo: Inizio Guidato"],
  "Montamos um caminho curto para você: uma aula por dia, no seu tempo.":
    ["Armamos un camino corto para ti: una lección por día, a tu tiempo.",
     "We built a short path for you: one lesson a day, at your pace.", "Abbiamo creato un percorso breve per te: una lezione al giorno, al tuo ritmo."],
  "Ver meu progresso": ["Ver mi progreso", "See my progress", "Vedi i miei progressi"],
  "Progresso nas aulas": ["Progreso en las lecciones", "Lesson progress", "Progresso nelle lezioni"],
  "aulas concluídas": ["lecciones completadas", "lessons completed", "lezioni completate"],
  "Comece pela Aula 1 — um passo por dia já muda tudo.":
    ["Empieza por la Lección 1: un paso por día ya lo cambia todo.",
     "Start with Lesson 1 — one step a day changes everything.", "Inizia dalla Lezione 1 — un passo al giorno cambia tutto."],
  "Você está indo bem. Um passo por dia já muda tudo.":
    ["Vas bien. Un paso por día ya lo cambia todo.", "You are doing well. One step a day changes everything.", "Stai andando bene. Un passo al giorno cambia tutto."],
  "Continuar de onde parei": ["Continuar donde quedé", "Pick up where I left off", "Riprendi da dove ho lasciato"],
  "Progresso liberado após a compra": ["Progreso liberado tras la compra", "Progress unlocks after purchase", "Progresso sbloccato dopo l'acquisto"],
  "Depois de comprar, o cliente acompanha aqui as":
    ["Después de comprar, el cliente sigue aquí las", "After buying, customers track their", "Dopo l'acquisto, i clienti seguono qui le"],
  "aulas e continua de onde parou.": ["lecciones y continúa donde quedó.", "lessons here and pick up where they left off.", "lezioni e riprendono da dove hanno lasciato."],
  "Comprar e liberar ·": ["Comprar y liberar ·", "Buy and unlock ·", "Compra e sblocca ·"],
  "Abas do mini app": ["Pestañas de la mini app", "Mini app tabs", "Schede della mini app"],
  "Quero esse com a minha marca": ["Quiero este con mi marca", "I want this with my brand", "Voglio questa con il mio brand"],
  "Prévia de demonstração: dono testa com as aulas abertas; cliente final só entra depois da compra.":
    ["Vista previa de demostración: el dueño prueba con las lecciones abiertas; el cliente final solo entra después de la compra.",
     "Demo preview: the owner tests with lessons open; end customers only get in after buying.", "Anteprima demo: il proprietario prova con le lezioni aperte; i clienti finali entrano solo dopo l'acquisto."],
  "Passo do caminho": ["Paso del camino", "Step of the path", "Passo del percorso"],
  // Sair / rodapé do painel
  "Você saiu da conta": ["Saliste de la cuenta", "You logged out", "Sei uscito dall'account"],
  "Emerald Agency · Emerald Mini Apps. Seus mini apps, páginas e progresso continuam guardados (demonstração — nenhuma sessão real foi encerrada).":
    ["Emerald Agency · Emerald Mini Apps. Tus mini apps, páginas y progreso siguen guardados (demostración: ninguna sesión real fue cerrada).",
     "Emerald Agency · Emerald Mini Apps. Your mini apps, pages and progress stay saved (demo — no real session was ended).", "Emerald Agency · Emerald Mini Apps. Le tue mini app, pagine e progressi restano salvati (demo — nessuna sessione reale è stata chiusa)."],
  "Emerald Agency · Emerald Mini Apps — protótipo para aprovação. Checkout, pixel, publicação e campanhas são demonstrações; nenhum valor é cobrado aqui.":
    ["Emerald Agency · Emerald Mini Apps — prototipo para aprobación. Checkout, píxel, publicación y campañas son demostraciones; ningún valor se cobra aquí.",
     "Emerald Agency · Emerald Mini Apps — prototype for approval. Checkout, pixel, publishing and campaigns are demos; nothing is charged here.", "Emerald Agency · Emerald Mini Apps — prototipo per approvazione. Checkout, pixel, pubblicazione e campagne sono demo; qui nulla viene addebitato."],
  // Textos gerados pela IA no editor (padrões em código também traduzem)
  "Bem-vindo ao": ["Bienvenido a", "Welcome to", "Benvenuto in"],
  "Bônus: guia rápido de 7 dias + checklist imprimível.":
    ["Bono: guía rápida de 7 días + lista imprimible.", "Bonus: 7-day quick guide + printable checklist.", "Bonus: guida rapida di 7 giorni + checklist stampabile."],
  "Obrigado pela compra! Seu acesso já está liberado — toque no botão abaixo para entrar no seu mini app.":
    ["¡Gracias por tu compra! Tu acceso ya está liberado: toca el botón de abajo para entrar a tu mini app.",
     "Thanks for your purchase! Your access is unlocked — tap the button below to enter your mini app.", "Grazie per il tuo acquisto! Il tuo accesso è sbloccato — tocca il pulsante qui sotto per entrare nella tua mini app."],
  "Bem-vindo(a)! Seu acesso já está liberado — toque no link e comece a Aula 1 hoje mesmo.":
    ["¡Bienvenido(a)! Tu acceso ya está liberado: toca el enlace y empieza la Lección 1 hoy mismo.",
     "Welcome! Your access is unlocked — tap the link and start Lesson 1 today.", "Benvenuto! Il tuo accesso è sbloccato — tocca il link e inizia la Lezione 1 oggi stesso."],
  "Sentimos sua falta! Que tal retomar de onde você parou? São só poucos minutos por dia.":
    ["¡Te extrañamos! ¿Qué tal retomar donde quedaste? Son solo pocos minutos por día.",
     "We missed you! How about picking up where you left off? It is just a few minutes a day.", "Ci sei mancato! Che ne dici di riprendere da dove hai lasciato? Sono solo pochi minuti al giorno."],
  "Volte quando quiser: seu progresso continua guardado, do jeitinho que você deixou.":
    ["Vuelve cuando quieras: tu progreso sigue guardado, tal como lo dejaste.",
     "Come back whenever you want: your progress stays saved, just as you left it.", "Torna quando vuoi: i tuoi progressi restano salvati, proprio come li hai lasciati."],
  "Ampliar": ["Ampliar", "Expand", "Espandi"],
  "Voltar ao tamanho celular": ["Volver al tamaño celular", "Back to phone size", "Torna alla dimensione cellulare"],
  "Política de Privacidade": ["Política de Privacidad", "Privacy Policy", "Informativa sulla Privacy"],
  "Termos de Uso": ["Términos de Uso", "Terms of Use", "Termini di Utilizzo"],
  "módulos ·": ["módulos ·", "modules ·", "moduli ·"],
  "aulas · preço sugerido": ["lecciones · precio sugerido", "lessons · suggested price", "lezioni · prezzo consigliato"],
  "cancelados": ["cancelados", "canceled", "annullati"],
  "passos": ["pasos", "steps", "passi"],
  "seudominio.com.br": ["tudominio.com.br", "yourdomain.com.br", "tuodominio.com.br"],
  "Marcar passo concluído: 1. Escolha o tema": ["Marcar paso como hecho: 1. Elige el tema", "Mark step as done: 1. Choose the theme", "Segna passo come fatto: 1. Scegli il tema"],
  "Marcar passo concluído: 2. A IA coloca sua marca": ["Marcar paso como hecho: 2. La IA pone tu marca", "Mark step as done: 2. The AI applies your brand", "Segna passo come fatto: 2. L'IA applica il tuo brand"],
  "Marcar passo concluído: 3. Gere a página de vendas": ["Marcar paso como hecho: 3. Genera la página de ventas", "Mark step as done: 3. Generate the sales page", "Segna passo come fatto: 3. Genera la pagina di vendita"],
  "Marcar passo concluído: 4. Monte o funil": ["Marcar paso como hecho: 4. Crea el embudo", "Mark step as done: 4. Build the funnel", "Segna passo come fatto: 4. Crea il funnel"],
  "Marcar passo concluído: 5. Anuncie com a IA": ["Marcar paso como hecho: 5. Anuncia con la IA", "Mark step as done: 5. Advertise with the AI", "Segna passo come fatto: 5. Pubblicizza con l'IA"],
  "Marcar passo concluído: 6. Acompanhe os números": ["Marcar paso como hecho: 6. Sigue los números", "Mark step as done: 6. Track the numbers", "Segna passo come fatto: 6. Segui i numeri"],
  "Abrir tela do passo: 1. Escolha o tema": ["Abrir pantalla del paso: 1. Elige el tema", "Open step screen: 1. Choose the theme", "Apri schermata del passo: 1. Scegli il tema"],
  "Abrir tela do passo: 2. A IA coloca sua marca": ["Abrir pantalla del paso: 2. La IA pone tu marca", "Open step screen: 2. The AI applies your brand", "Apri schermata del passo: 2. L'IA applica il tuo brand"],
  "Abrir tela do passo: 3. Gere a página de vendas": ["Abrir pantalla del paso: 3. Genera la página de ventas", "Open step screen: 3. Generate the sales page", "Apri schermata del passo: 3. Genera la pagina di vendita"],
  "Abrir tela do passo: 4. Monte o funil": ["Abrir pantalla del paso: 4. Crea el embudo", "Open step screen: 4. Build the funnel", "Apri schermata del passo: 4. Crea il funnel"],
  "Abrir tela do passo: 5. Anuncie com a IA": ["Abrir pantalla del paso: 5. Anuncia con la IA", "Open step screen: 5. Advertise with the AI", "Apri schermata del passo: 5. Pubblicizza con l'IA"],
  "Abrir tela do passo: 6. Acompanhe os números": ["Abrir pantalla del paso: 6. Sigue los números", "Open step screen: 6. Track the numbers", "Apri schermata del passo: 6. Segui i numeri"],
  "Posso vender em espanhol, inglês e italiano?": ["¿Puedo vender en español, inglés e italiano?", "Can I sell in Spanish, English and Italian?", "Posso vendere in spagnolo, inglese e italiano?"],
  "Sim. Cada tema já vem nos 4 idiomas, com página e criativos traduzidos.": ["Sí. Cada tema ya viene en los 4 idiomas, con página y creativos traducidos.", "Yes. Every theme comes in all 4 languages, with translated page and creatives.", "Sì. Ogni tema è già nelle 4 lingue, con pagina e creatività tradotte."],
};

/** Traduz um texto da interface (português) para o idioma escolhido. */
export function translateUi(lang: Lang, source: string): string {
  if (lang === "pt") return source;
  const trimmed = source.trim();
  if (!trimmed) return source;
  const lead = source.slice(0, source.length - source.trimStart().length);
  const tail = source.slice(source.trimEnd().length);
  const exact = DICT[trimmed];
  if (exact) return lead + exact[lang === "es" ? 0 : lang === "en" ? 1 : 2] + tail;
  let out = trimmed;
  for (const p of PATTERNS) {
    out = out.replace(p.re, lang === "es" ? p.es : lang === "en" ? p.en : p.it);
  }
  return lead + out + tail;
}

const ATTRS = ["placeholder", "aria-label", "title", "alt", "aria-valuetext"] as const;

interface Applied {
  orig: string;
  applied: string;
}

/**
 * Mantém a interface inteira no idioma escolhido, sem recarregar:
 * traduz o que já está na tela e tudo que o React renderizar depois
 * (troca de tela, toast, modal). Ao voltar para português, restaura os
 * textos originais. Valores digitados pelo dono não são tocados.
 */
// Memória entre trocas de idioma: guarda o texto original em português de
// cada nó, para trocar direto de um idioma para outro (ex.: IT -> ES)
// sem passar pelo português.
const textState = new WeakMap<Text, Applied>();
const attrState = new WeakMap<Element, Map<string, Applied>>();

export function useUiTranslator(lang: Lang) {
  useEffect(() => {
    document.documentElement.lang =
      lang === "pt" ? "pt-BR" : lang;
    let applying = false;

    const skipNode = (node: Node): boolean => {
      let el: Element | null =
        node.nodeType === Node.ELEMENT_NODE
          ? (node as Element)
          : node.parentElement;
      while (el) {
        const tag = el.tagName;
        if (tag === "SCRIPT" || tag === "STYLE" || tag === "TEXTAREA") return true;
        if (el.hasAttribute("data-no-translate")) return true;
        el = el.parentElement;
      }
      return false;
    };

    const translateText = (node: Text) => {
      if (skipNode(node)) return;
      const current = node.nodeValue ?? "";
      if (!current.trim()) return;
      const prev = textState.get(node);
      // Se o React trocou o texto, o valor atual é o novo original.
      const orig = prev && prev.applied === current ? prev.orig : current;
      const next = translateUi(lang, orig);
      textState.set(node, { orig, applied: next });
      if (next !== current) node.nodeValue = next;
    };

    const translateAttrs = (el: Element) => {
      // Textarea: placeholder/aria-label traduzem; o texto digitado, não.
      if (el.tagName !== "TEXTAREA" && skipNode(el)) return;
      if (el.closest("[data-no-translate]")) return;
      let map = attrState.get(el);
      for (const attr of ATTRS) {
        const current = el.getAttribute(attr);
        if (current === null || !current.trim()) continue;
        if (!map) {
          map = new Map();
          attrState.set(el, map);
        }
        const prev = map.get(attr);
        const orig = prev && prev.applied === current ? prev.orig : current;
        const next = translateUi(lang, orig);
        map.set(attr, { orig, applied: next });
        if (next !== current) el.setAttribute(attr, next);
      }
    };

    const walk = (root: Node) => {
      if (root.nodeType === Node.TEXT_NODE) {
        translateText(root as Text);
        return;
      }
      if (root.nodeType !== Node.ELEMENT_NODE) return;
      const el = root as Element;
      translateAttrs(el);
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
      let node: Node | null;
      while ((node = walker.nextNode())) {
        if (node.nodeType === Node.TEXT_NODE) translateText(node as Text);
        else translateAttrs(node as Element);
      }
    };

    applying = true;
    walk(document.body);
    applying = false;

    const observer = new MutationObserver((mutations) => {
      if (applying) return;
      applying = true;
      try {
        for (const m of mutations) {
          if (m.type === "characterData") translateText(m.target as Text);
          else if (m.type === "attributes") translateAttrs(m.target as Element);
          else m.addedNodes.forEach(walk);
        }
      } finally {
        applying = false;
      }
    });
    observer.observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: [...ATTRS],
    });
    return () => observer.disconnect();
  }, [lang]);
}
