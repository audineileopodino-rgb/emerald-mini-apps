// Catálogo original da Emerald Agency: temas de nicho em PT/ES/EN/IT.
// Nomes e textos criados para este protótipo — nenhum conteúdo de terceiros.

export type Lang = "pt" | "es" | "en" | "it";

export interface Theme {
  slug: string;
  category: string;
  icon: string;
  colorA: string;
  colorB: string;
  price: number;
  names: Record<Lang, string>;
  taglines: Record<Lang, string>;
  modules: number;
  lessons: number;
  featured?: boolean;
  custom?: boolean;
}

export const CATEGORIES = [
  "Mente e espiritualidade",
  "Saúde e forma",
  "Culinária",
  "Beleza e profissões",
  "Renda e marketing",
  "Família",
  "Pets",
] as const;

export const CATEGORY_LABELS: Record<string, Record<Lang, string>> = {
  "Mente e espiritualidade": {
    pt: "Mente e espiritualidade",
    es: "Mente y espiritualidad",
    en: "Mind & spirituality", it: "Mente e spiritualità",
  },
  "Saúde e forma": { pt: "Saúde e forma", es: "Salud y forma", en: "Health & fitness", it: "Salute e forma" },
  Culinária: { pt: "Culinária", es: "Cocina", en: "Cooking", it: "Cucina" },
  "Beleza e profissões": {
    pt: "Beleza e profissões",
    es: "Belleza y profesiones",
    en: "Beauty & trades", it: "Bellezza e professioni",
  },
  "Renda e marketing": {
    pt: "Renda e marketing",
    es: "Ingresos y marketing",
    en: "Income & marketing", it: "Reddito e marketing",
  },
  Família: { pt: "Família", es: "Familia", en: "Family", it: "Famiglia" },
  Pets: { pt: "Pets", es: "Mascotas", en: "Pets", it: "Animali" },
};

type Raw = [string, string, string, string, string, string, string, string, string];
// slug, categoria, ícone, corA, corB, nome PT, nome ES, nome EN, nome IT  (+ tagline abaixo)
const RAW: Array<{ r: Raw; tagline: string; featured?: boolean }> = [
  // Mente e espiritualidade
  { r: ["poder-da-oracao", "Mente e espiritualidade", "sparkles", "#047857", "#c9a227", "Poder da Oração", "Poder de la Oración", "Power of Prayer", "Potere della Preghiera"], tagline: "Orações guiadas, devocionais e plano de 7 dias para fortalecer sua fé.", featured: true },
  { r: ["anti-ansiedade", "Mente e espiritualidade", "leaf", "#0f766e", "#5eead4", "Anti-Ansiedade", "Anti-Ansiedad", "Calm Mind", "Anti-Ansia"], tagline: "Respiração, áudios guiados e exercícios para acalmar a mente." },
  { r: ["sono-profundo", "Mente e espiritualidade", "moon", "#1e3a5f", "#7dd3fc", "Sono Profundo", "Sueño Profundo", "Deep Sleep", "Sonno Profondo"], tagline: "Rotina da noite e áudios para dormir bem e acordar renovado." },
  { r: ["gratidao-diaria", "Mente e espiritualidade", "sun", "#b45309", "#fbbf24", "Gratidão Diária", "Gratitud Diaria", "Daily Gratitude", "Gratitudine Quotidiana"], tagline: "Um exercício de gratidão por dia, com diário guiado no celular." },
  { r: ["meditacao-guiada", "Mente e espiritualidade", "flower", "#6d28d9", "#c4b5fd", "Meditação Guiada", "Meditación Guiada", "Guided Meditation", "Meditazione Guidata"], tagline: "Meditações curtas para manhã, pausa do dia e noite." },
  { r: ["foco-e-disciplina", "Mente e espiritualidade", "target", "#065f46", "#34d399", "Foco e Disciplina", "Enfoque y Disciplina", "Focus & Discipline", "Focus e Disciplina"], tagline: "Método simples para sair da procrastinação e cumprir suas metas." },
  { r: ["inteligencia-emocional", "Mente e espiritualidade", "heart", "#be185d", "#f9a8d4", "Inteligência Emocional", "Inteligencia Emocional", "Emotional Intelligence", "Intelligenza Emotiva"], tagline: "Entenda suas emoções e responda com calma em qualquer situação." },
  { r: ["mente-prospera", "Mente e espiritualidade", "gem", "#047857", "#f59e0b", "Mente Próspera", "Mente Próspera", "Prosperous Mind", "Mente Prospera"], tagline: "Mentalidade, hábitos e decisões de quem constrói prosperidade." },
  // Saúde e forma
  { r: ["pilates-em-casa", "Saúde e forma", "activity", "#0e7490", "#67e8f9", "Pilates em Casa", "Pilates en Casa", "Pilates at Home", "Pilates a Casa"], tagline: "Aulas guiadas de pilates sem sair de casa, do zero ao avançado." },
  { r: ["treino-15-minutos", "Saúde e forma", "timer", "#dc2626", "#fb923c", "Treino em 15 Minutos", "Entrenamiento en 15 Minutos", "15-Minute Workout", "Allenamento in 15 Minuti"], tagline: "Treinos rápidos e completos para dias corridos." },
  { r: ["barriga-chapada", "Saúde e forma", "flame", "#ea580c", "#facc15", "Barriga Chapada", "Abdomen Plano", "Flat Belly", "Pancia Piatta"], tagline: "Plano de exercícios e hábitos para reduzir medidas com saúde." },
  { r: ["yoga-iniciantes", "Saúde e forma", "flower", "#15803d", "#86efac", "Yoga para Iniciantes", "Yoga para Principiantes", "Yoga for Beginners", "Yoga per Principianti"], tagline: "Posturas simples, respiração e relaxamento passo a passo." },
  { r: ["alongamento-diario", "Saúde e forma", "move", "#0369a1", "#7dd3fc", "Alongamento Diário", "Estiramiento Diario", "Daily Stretching", "Stretching Quotidiano"], tagline: "10 minutos por dia para soltar o corpo e aliviar tensões." },
  { r: ["postura-e-coluna", "Saúde e forma", "align", "#334155", "#94a3b8", "Postura e Coluna", "Postura y Columna", "Posture & Spine", "Postura e Schiena"], tagline: "Exercícios para corrigir a postura e cuidar da coluna." },
  { r: ["corrida-do-zero", "Saúde e forma", "footprints", "#b91c1c", "#fca5a5", "Corrida do Zero", "Correr desde Cero", "Run from Zero", "Corsa da Zero"], tagline: "Do sofá aos primeiros 5 km com plano semanal guiado." },
  { r: ["forca-em-casa", "Saúde e forma", "dumbbell", "#1f2937", "#f59e0b", "Força em Casa", "Fuerza en Casa", "Strength at Home", "Forza a Casa"], tagline: "Musculação com peso do corpo e equipamentos simples." },
  { r: ["mobilidade-40-mais", "Saúde e forma", "heart-pulse", "#0f766e", "#2dd4bf", "Mobilidade 40+", "Movilidad 40+", "Mobility 40+", "Mobilità 40+"], tagline: "Movimento, equilíbrio e energia para viver bem depois dos 40." },
  // Culinária
  { r: ["receitas-fit", "Culinária", "salad", "#16a34a", "#a3e635", "Receitas Fit", "Recetas Fit", "Fit Recipes", "Ricette Fit"], tagline: "Receitas leves, gostosas e rápidas para o dia a dia." },
  { r: ["marmitas-da-semana", "Culinária", "utensils", "#c2410c", "#fdba74", "Marmitas da Semana", "Comidas de la Semana", "Weekly Meal Prep", "Pasti della Settimana"], tagline: "Cardápio completo e lista de compras para a semana inteira." },
  { r: ["doces-sem-acucar", "Culinária", "cake", "#db2777", "#fbcfe8", "Doces sem Açúcar", "Dulces sin Azúcar", "Sugar-Free Sweets", "Dolci senza Zucchero"], tagline: "Sobremesas deliciosas sem açúcar e sem culpa." },
  { r: ["air-fryer-facil", "Culinária", "chef", "#92400e", "#fbbf24", "Air Fryer Fácil", "Freidora de Aire Fácil", "Easy Air Fryer", "Friggitrice ad Aria Facile"], tagline: "Receitas práticas na air fryer para toda a família." },
  { r: ["paes-artesanais", "Culinária", "wheat", "#a16207", "#fde68a", "Pães Artesanais", "Panes Artesanales", "Artisan Breads", "Pani Artigianali"], tagline: "Fermentação, massas e pães de padaria feitos em casa." },
  { r: ["comida-de-verdade", "Culinária", "carrot", "#15803d", "#f97316", "Comida de Verdade", "Comida Real", "Real Food", "Cibo Vero"], tagline: "Alimentação simples e natural, sem dietas malucas." },
  { r: ["sucos-e-shakes", "Culinária", "cup", "#0891b2", "#a5f3fc", "Sucos e Shakes", "Jugos y Batidos", "Juices & Shakes", "Succhi e Frullati"], tagline: "Bebidas nutritivas para energia, pele e disposição." },
  { r: ["churrasco-em-casa", "Culinária", "flame", "#7f1d1d", "#ef4444", "Churrasco em Casa", "Asado en Casa", "BBQ at Home", "Grigliata a Casa"], tagline: "Cortes, temperos, ponto da carne e acompanhamentos." },
  // Beleza e profissões
  { r: ["maquiagem-do-zero", "Beleza e profissões", "sparkle", "#be185d", "#f472b6", "Maquiagem do Zero", "Maquillaje desde Cero", "Makeup from Zero", "Trucco da Zero"], tagline: "Do básico ao glam, com lista de produtos acessíveis." },
  { r: ["unhas-em-gel", "Beleza e profissões", "hand", "#9333ea", "#e9d5ff", "Unhas em Gel", "Uñas en Gel", "Gel Nails", "Unghie in Gel"], tagline: "Técnica completa para atender clientes ou fazer em você." },
  { r: ["cabelo-em-casa", "Beleza e profissões", "scissors", "#9a3412", "#fed7aa", "Cabelo em Casa", "Cabello en Casa", "Hair at Home", "Capelli a Casa"], tagline: "Cronograma capilar, tratamentos e finalização profissional." },
  { r: ["sobrancelhas-perfeitas", "Beleza e profissões", "eye", "#44403c", "#d6d3d1", "Sobrancelhas Perfeitas", "Cejas Perfectas", "Perfect Brows", "Sopracciglia Perfette"], tagline: "Design, mapeamento e henna passo a passo." },
  { r: ["barbeiro-profissional", "Beleza e profissões", "scissors", "#111827", "#9ca3af", "Barbeiro Profissional", "Barbero Profesional", "Professional Barber", "Barbiere Professionista"], tagline: "Cortes, degradê e barba para trabalhar na área." },
  { r: ["estetica-facial", "Beleza e profissões", "flower", "#0d9488", "#99f6e4", "Estética Facial", "Estética Facial", "Facial Aesthetics", "Estetica del Viso"], tagline: "Limpeza de pele e protocolos faciais completos." },
  { r: ["manicure-lucrativa", "Beleza e profissões", "hand", "#e11d48", "#fda4af", "Manicure Lucrativa", "Manicura Rentable", "Profitable Manicure", "Manicure Redditizia"], tagline: "Técnica, precificação e agenda cheia de clientes." },
  { r: ["fotografia-celular", "Beleza e profissões", "camera", "#1d4ed8", "#93c5fd", "Fotografia com Celular", "Fotografía con Celular", "Phone Photography", "Fotografia con il Cellulare"], tagline: "Fotos profissionais usando só o seu celular." },
  // Renda e marketing
  { r: ["renda-com-instagram", "Renda e marketing", "instagram", "#c026d3", "#f0abfc", "Renda com Instagram", "Ingresos con Instagram", "Income with Instagram", "Reddito con Instagram"], tagline: "Conteúdo, audiência e vendas usando seu perfil." },
  { r: ["vendas-no-whatsapp", "Renda e marketing", "message", "#16a34a", "#4ade80", "Vendas no WhatsApp", "Ventas por WhatsApp", "WhatsApp Sales", "Vendite su WhatsApp"], tagline: "Scripts e rotina para vender todos os dias no WhatsApp." },
  { r: ["afiliados-do-zero", "Renda e marketing", "link", "#7c3aed", "#c4b5fd", "Afiliados do Zero", "Afiliados desde Cero", "Affiliates from Zero", "Affiliazioni da Zero"], tagline: "Primeiros passos para vender produtos de terceiros." },
  { r: ["anuncios-que-vendem", "Renda e marketing", "megaphone", "#0369a1", "#38bdf8", "Anúncios que Vendem", "Anuncios que Venden", "Ads that Sell", "Annunci che Vendono"], tagline: "Meta Ads e Google Ads explicados em linguagem simples." },
  { r: ["loja-online", "Renda e marketing", "store", "#ea580c", "#ffedd5", "Loja Online do Zero", "Tienda Online desde Cero", "Online Store from Zero", "Negozio Online da Zero"], tagline: "Monte sua loja, cadastre produtos e faça a primeira venda." },
  { r: ["copy-que-converte", "Renda e marketing", "pen", "#b45309", "#fcd34d", "Copy que Converte", "Copy que Convierte", "Copy that Converts", "Copy che Converte"], tagline: "Textos de venda que fazem a pessoa clicar e comprar." },
  { r: ["produtos-digitais", "Renda e marketing", "package", "#047857", "#6ee7b7", "Produtos Digitais", "Productos Digitales", "Digital Products", "Prodotti Digitali"], tagline: "Crie e venda seu primeiro produto digital do zero." },
  { r: ["financas-pessoais", "Renda e marketing", "wallet", "#065f46", "#a7f3d0", "Finanças Pessoais", "Finanzas Personales", "Personal Finance", "Finanze Personali"], tagline: "Organize o dinheiro, saia das dívidas e comece a guardar." },
  // Família
  { r: ["bebe-dormindo-bem", "Família", "baby", "#0284c7", "#bae6fd", "Bebê Dormindo Bem", "Bebé Durmiendo Bien", "Baby Sleeping Well", "Bebè che Dorme Bene"], tagline: "Rotina do sono do bebê com carinho e sem choro prolongado." },
  { r: ["introducao-alimentar", "Família", "apple", "#65a30d", "#d9f99d", "Introdução Alimentar", "Alimentación Complementaria", "Baby Food Introduction", "Svezzamento"], tagline: "Cardápios e cuidados para os primeiros alimentos do bebê." },
  { r: ["criancas-sem-tela", "Família", "puzzle", "#d97706", "#fde68a", "Crianças sem Tela", "Niños sin Pantalla", "Screen-Free Kids", "Bambini senza Schermo"], tagline: "Brincadeiras e atividades para tirar as crianças das telas." },
  { r: ["organizacao-da-casa", "Família", "home", "#0f766e", "#5eead4", "Organização da Casa", "Organización del Hogar", "Home Organization", "Organizzazione della Casa"], tagline: "Método simples para a casa ficar em ordem sem esforço." },
  { r: ["relacionamento-forte", "Família", "heart", "#e11d48", "#fecdd3", "Relacionamento Forte", "Relación Fuerte", "Strong Relationship", "Relazione Forte"], tagline: "Comunicação e conexão para fortalecer o casal." },
  { r: ["idosos-ativos", "Família", "heart-pulse", "#15803d", "#bbf7d0", "Idosos Ativos", "Mayores Activos", "Active Seniors", "Anziani Attivi"], tagline: "Exercícios leves, memória e bem-estar na terceira idade." },
  { r: ["filhos-estudiosos", "Família", "book", "#4338ca", "#a5b4fc", "Filhos Estudiosos", "Hijos Estudiosos", "Kids Who Love Studying", "Figli Studiosi"], tagline: "Rotina de estudos e leitura para crianças e adolescentes." },
  // Pets
  { r: ["adestramento-canino", "Pets", "dog", "#92400e", "#fcd34d", "Adestramento Canino", "Adiestramiento Canino", "Dog Training", "Addestramento del Cane"], tagline: "Comandos e comportamento do seu cão, passo a passo." },
  { r: ["gatos-felizes", "Pets", "cat", "#6d28d9", "#ddd6fe", "Gatos Felizes", "Gatos Felices", "Happy Cats", "Gatti Felici"], tagline: "Cuidados, brincadeiras e saúde do seu gato." },
  { r: ["alimentacao-natural-pet", "Pets", "bone", "#16a34a", "#86efac", "Alimentação Natural Pet", "Alimentación Natural Pet", "Natural Pet Food", "Alimentazione Naturale Pet"], tagline: "Receitas naturais e seguras para cães e gatos." },
  { r: ["filhote-sem-estresse", "Pets", "paw", "#db2777", "#fbcfe8", "Filhote sem Estresse", "Cachorro sin Estrés", "Stress-Free Puppy", "Cucciolo senza Stress"], tagline: "Os primeiros meses do filhote sem bagunça nem choro." },
  { r: ["truques-com-seu-cao", "Pets", "sparkles", "#ea580c", "#fed7aa", "Truques com seu Cão", "Trucos con tu Perro", "Dog Tricks", "Trucchi con il tuo Cane"], tagline: "Truques divertidos para ensinar brincando." },
  { r: ["saude-do-seu-pet", "Pets", "stethoscope", "#0891b2", "#a5f3fc", "Saúde do seu Pet", "Salud de tu Mascota", "Your Pet's Health", "Salute del tuo Animale"], tagline: "Vacinas, sinais de alerta e cuidados do dia a dia." },
];

/** Descrições dos temas em espanhol, inglês e italiano (a de português fica no RAW). */
const TAGLINES_ES_EN: Record<string, { es: string; en: string; it: string }> = {
  "poder-da-oracao": { es: "Oraciones guiadas, devocionales y plan de 7 días para fortalecer tu fe.", en: "Guided prayers, devotionals and a 7-day plan to strengthen your faith.", it: "Preghiere guidate, devozionali e piano di 7 giorni per rafforzare la tua fede." },
  "anti-ansiedade": { es: "Respiración, audios guiados y ejercicios para calmar la mente.", en: "Breathing, guided audios and exercises to calm your mind.", it: "Respirazione, audio guidati ed esercizi per calmare la mente." },
  "sono-profundo": { es: "Rutina de la noche y audios para dormir bien y despertar renovado.", en: "A nighttime routine and audios to sleep well and wake up renewed.", it: "Routine della sera e audio per dormire bene e svegliarti rigenerato." },
  "gratidao-diaria": { es: "Un ejercicio de gratitud por día, con diario guiado en tu celular.", en: "One gratitude exercise a day, with a guided journal on your phone.", it: "Un esercizio di gratitudine al giorno, con diario guidato sul cellulare." },
  "meditacao-guiada": { es: "Meditaciones cortas para la mañana, la pausa del día y la noche.", en: "Short meditations for the morning, a midday pause and the night.", it: "Meditazioni brevi per la mattina, la pausa del giorno e la sera." },
  "foco-e-disciplina": { es: "Método simple para salir de la procrastinación y cumplir tus metas.", en: "A simple method to stop procrastinating and hit your goals.", it: "Un metodo semplice per smettere di procrastinare e raggiungere i tuoi obiettivi." },
  "inteligencia-emocional": { es: "Entiende tus emociones y responde con calma en cualquier situación.", en: "Understand your emotions and respond calmly in any situation.", it: "Capisci le tue emozioni e rispondi con calma in ogni situazione." },
  "mente-prospera": { es: "Mentalidad, hábitos y decisiones de quien construye prosperidad.", en: "The mindset, habits and decisions of people who build prosperity.", it: "Mentalità, abitudini e decisioni di chi costruisce prosperità." },
  "pilates-em-casa": { es: "Clases guiadas de pilates sin salir de casa, de cero a avanzado.", en: "Guided Pilates classes without leaving home, from zero to advanced.", it: "Lezioni guidate di pilates senza uscire di casa, da zero ad avanzato." },
  "treino-15-minutos": { es: "Entrenamientos rápidos y completos para días corridos.", en: "Fast, complete workouts for busy days.", it: "Allenamenti rapidi e completi per le giornate piene." },
  "barriga-chapada": { es: "Plan de ejercicios y hábitos para reducir medidas con salud.", en: "An exercise and habits plan to slim down in a healthy way.", it: "Piano di esercizi e abitudini per ridurre le misure in modo sano." },
  "yoga-iniciantes": { es: "Posturas simples, respiración y relajación paso a paso.", en: "Simple poses, breathing and relaxation, step by step.", it: "Posizioni semplici, respirazione e rilassamento passo dopo passo." },
  "alongamento-diario": { es: "10 minutos por día para soltar el cuerpo y aliviar tensiones.", en: "10 minutes a day to loosen your body and ease tension.", it: "10 minuti al giorno per sciogliere il corpo e alleviare le tensioni." },
  "postura-e-coluna": { es: "Ejercicios para corregir la postura y cuidar tu columna.", en: "Exercises to fix your posture and take care of your spine.", it: "Esercizi per correggere la postura e prenderti cura della schiena." },
  "corrida-do-zero": { es: "Del sofá a tus primeros 5 km con un plan semanal guiado.", en: "From the couch to your first 5K with a guided weekly plan.", it: "Dal divano ai tuoi primi 5 km con un piano settimanale guidato." },
  "forca-em-casa": { es: "Musculación con el peso del cuerpo y equipos simples.", en: "Strength training with body weight and simple equipment.", it: "Allenamento di forza con il peso del corpo e attrezzi semplici." },
  "mobilidade-40-mais": { es: "Movimiento, equilibrio y energía para vivir bien después de los 40.", en: "Movement, balance and energy to live well after 40.", it: "Movimento, equilibrio ed energia per vivere bene dopo i 40." },
  "receitas-fit": { es: "Recetas ligeras, ricas y rápidas para el día a día.", en: "Light, tasty and quick recipes for every day.", it: "Ricette leggere, gustose e veloci per ogni giorno." },
  "marmitas-da-semana": { es: "Menú completo y lista de compras para toda la semana.", en: "A complete menu and shopping list for the whole week.", it: "Menu completo e lista della spesa per tutta la settimana." },
  "doces-sem-acucar": { es: "Postres deliciosos sin azúcar y sin culpa.", en: "Delicious desserts with no sugar and no guilt.", it: "Dolci deliziosi senza zucchero e senza sensi di colpa." },
  "air-fryer-facil": { es: "Recetas prácticas en la freidora de aire para toda la familia.", en: "Practical air fryer recipes for the whole family.", it: "Ricette pratiche con la friggitrice ad aria per tutta la famiglia." },
  "paes-artesanais": { es: "Fermentación, masas y panes de panadería hechos en casa.", en: "Fermentation, doughs and bakery-style breads made at home.", it: "Fermentazione, impasti e pani da forno fatti in casa." },
  "comida-de-verdade": { es: "Alimentación simple y natural, sin dietas locas.", en: "Simple, natural eating, with no crazy diets.", it: "Alimentazione semplice e naturale, senza diete folli." },
  "sucos-e-shakes": { es: "Bebidas nutritivas para energía, piel y disposición.", en: "Nutritious drinks for energy, skin and vitality.", it: "Bevande nutrienti per energia, pelle e vitalità." },
  "churrasco-em-casa": { es: "Cortes, condimentos, punto de la carne y acompañamientos.", en: "Cuts, seasonings, meat doneness and side dishes.", it: "Tagli, condimenti, cottura della carne e contorni." },
  "maquiagem-do-zero": { es: "De lo básico al glam, con lista de productos accesibles.", en: "From basic to glam, with a list of affordable products.", it: "Dal basic al glam, con una lista di prodotti accessibili." },
  "unhas-em-gel": { es: "Técnica completa para atender clientes o hacértelas tú.", en: "The complete technique to serve clients or do your own nails.", it: "La tecnica completa per lavorare con le clienti o fartele da sola." },
  "cabelo-em-casa": { es: "Cronograma capilar, tratamientos y acabado profesional.", en: "Hair schedule, treatments and a professional finish.", it: "Programma capelli, trattamenti e finitura professionale." },
  "sobrancelhas-perfeitas": { es: "Diseño, mapeo y henna paso a paso.", en: "Design, mapping and henna, step by step.", it: "Design, mappatura e henna passo dopo passo." },
  "barbeiro-profissional": { es: "Cortes, degradado y barba para trabajar en el área.", en: "Cuts, fades and beards to work in the trade.", it: "Tagli, sfumature e barba per lavorare nel settore." },
  "estetica-facial": { es: "Limpieza de piel y protocolos faciales completos.", en: "Skin cleansing and complete facial protocols.", it: "Pulizia della pelle e protocolli viso completi." },
  "manicure-lucrativa": { es: "Técnica, precios y agenda llena de clientes.", en: "Technique, pricing and a calendar full of clients.", it: "Tecnica, prezzi e agenda piena di clienti." },
  "fotografia-celular": { es: "Fotos profesionales usando solo tu celular.", en: "Professional photos using only your phone.", it: "Foto professionali usando solo il tuo cellulare." },
  "renda-com-instagram": { es: "Contenido, audiencia y ventas usando tu perfil.", en: "Content, audience and sales using your profile.", it: "Contenuti, pubblico e vendite usando il tuo profilo." },
  "vendas-no-whatsapp": { es: "Guiones y rutina para vender todos los días por WhatsApp.", en: "Scripts and a routine to sell every day on WhatsApp.", it: "Script e routine per vendere ogni giorno su WhatsApp." },
  "afiliados-do-zero": { es: "Primeros pasos para vender productos de terceros.", en: "First steps to sell other people's products.", it: "Primi passi per vendere prodotti di altri." },
  "anuncios-que-vendem": { es: "Meta Ads y Google Ads explicados en lenguaje simple.", en: "Meta Ads and Google Ads explained in simple language.", it: "Meta Ads e Google Ads spiegati in linguaggio semplice." },
  "loja-online": { es: "Arma tu tienda, registra productos y haz tu primera venta.", en: "Set up your store, add products and make your first sale.", it: "Apri il tuo negozio, aggiungi prodotti e fai la prima vendita." },
  "copy-que-converte": { es: "Textos de venta que hacen que la persona haga clic y compre.", en: "Sales copy that makes people click and buy.", it: "Testi di vendita che fanno cliccare e comprare." },
  "produtos-digitais": { es: "Crea y vende tu primer producto digital desde cero.", en: "Create and sell your first digital product from zero.", it: "Crea e vendi il tuo primo prodotto digitale da zero." },
  "financas-pessoais": { es: "Organiza tu dinero, sal de deudas y empieza a ahorrar.", en: "Organize your money, get out of debt and start saving.", it: "Organizza i tuoi soldi, esci dai debiti e inizia a risparmiare." },
  "bebe-dormindo-bem": { es: "Rutina de sueño del bebé con cariño y sin llanto prolongado.", en: "A baby sleep routine with love and no long crying.", it: "Routine del sonno del bebè con amore e senza pianti lunghi." },
  "introducao-alimentar": { es: "Menús y cuidados para los primeros alimentos del bebé.", en: "Menus and care for your baby's first foods.", it: "Menu e cure per i primi alimenti del bebè." },
  "criancas-sem-tela": { es: "Juegos y actividades para sacar a los niños de las pantallas.", en: "Games and activities to get kids off screens.", it: "Giochi e attività per allontanare i bambini dagli schermi." },
  "organizacao-da-casa": { es: "Método simple para que la casa quede en orden sin esfuerzo.", en: "A simple method to keep your home tidy without effort.", it: "Un metodo semplice per tenere casa in ordine senza fatica." },
  "relacionamento-forte": { es: "Comunicación y conexión para fortalecer la pareja.", en: "Communication and connection to strengthen your relationship.", it: "Comunicazione e connessione per rafforzare la coppia." },
  "idosos-ativos": { es: "Ejercicios suaves, memoria y bienestar en la tercera edad.", en: "Gentle exercises, memory and well-being for seniors.", it: "Esercizi leggeri, memoria e benessere per gli anziani." },
  "filhos-estudiosos": { es: "Rutina de estudio y lectura para niños y adolescentes.", en: "A study and reading routine for kids and teens.", it: "Routine di studio e lettura per bambini e ragazzi." },
  "adestramento-canino": { es: "Comandos y comportamiento de tu perro, paso a paso.", en: "Commands and behavior for your dog, step by step.", it: "Comandi e comportamento del tuo cane, passo dopo passo." },
  "gatos-felizes": { es: "Cuidados, juegos y salud de tu gato.", en: "Care, play and health for your cat.", it: "Cure, giochi e salute per il tuo gatto." },
  "alimentacao-natural-pet": { es: "Recetas naturales y seguras para perros y gatos.", en: "Natural, safe recipes for dogs and cats.", it: "Ricette naturali e sicure per cani e gatti." },
  "filhote-sem-estresse": { es: "Los primeros meses del cachorro sin desorden ni llanto.", en: "Your puppy's first months with no mess and no crying.", it: "I primi mesi del cucciolo senza disordine e senza pianti." },
  "truques-com-seu-cao": { es: "Trucos divertidos para enseñar jugando.", en: "Fun tricks to teach through play.", it: "Trucchi divertenti da insegnare giocando." },
  "saude-do-seu-pet": { es: "Vacunas, señales de alerta y cuidados del día a día.", en: "Vaccines, warning signs and everyday care.", it: "Vaccini, segnali di allarme e cure di ogni giorno." },
};

export const THEMES: Theme[] = RAW.map(({ r, tagline, featured }, i) => ({
  slug: r[0],
  category: r[1],
  icon: r[2],
  colorA: r[3],
  colorB: r[4],
  price: 27,
  names: { pt: r[5], es: r[6], en: r[7], it: r[8] },
  taglines: {
    pt: tagline,
    es: TAGLINES_ES_EN[r[0]]?.es ?? tagline,
    en: TAGLINES_ES_EN[r[0]]?.en ?? tagline,
    it: TAGLINES_ES_EN[r[0]]?.it ?? tagline,
  },
  modules: 3 + (i % 3),
  lessons: 9 + (i % 7),
  featured,
}));

export const LANGS: Array<{ id: Lang; label: string }> = [
  { id: "pt", label: "Português" },
  { id: "es", label: "Español" },
  { id: "en", label: "English" },
  { id: "it", label: "Italiano" },
];

export const TAGLINE_FALLBACK: Record<Lang, string> = {
  pt: "Guia prático passo a passo, direto no seu celular.",
  es: "Guía práctica paso a paso, directo en tu celular.",
  en: "A practical step-by-step guide, right on your phone.",
  it: "Una guida pratica passo dopo passo, direttamente sul tuo cellulare.",
};

// Contagens consistentes em todas as telas (calculadas do catálogo).
export const COUNTS = {
  themes: THEMES.length,
  versions: THEMES.length * 4,
  creatives: THEMES.length * 4 * 2,
  materials: THEMES.length * 4 * 3,
};

// ---------- Treinamento resumido ----------
// Como é tudo automático, nada de trilha longa: 1 aula principal curta
// (escolher tema → IA faz tudo → aprovar campanha) + 4 opcionais curtinhas.
// Títulos e descrições nos 4 idiomas da plataforma.
export interface TrainingLesson {
  id: string;
  titles: Record<Lang, string>;
  descriptions: Record<Lang, string>;
  kind: "principal" | "opcional";
}

export const TRAINING_LESSONS: TrainingLesson[] = [
  {
    id: "treino-principal",
    titles: {
      pt: "Como funciona a Emerald Mini Apps",
      es: "Cómo funciona Emerald Mini Apps",
      en: "How Emerald Mini Apps works", it: "Come funziona Emerald Mini Apps",
    },
    descriptions: {
      pt: "A única aula que você precisa: escolher o tema, a IA faz tudo e você aprova a campanha.",
      es: "La única lección que necesitas: eliges el tema, la IA hace todo y tú apruebas la campaña.",
      en: "The only lesson you need: pick the theme, the AI does everything and you approve the campaign.", it: "L'unica lezione che ti serve: scegli il tema, l'IA fa tutto e tu approvi la campagna.",
    },
    kind: "principal",
  },
  {
    id: "treino-marca",
    titles: {
      pt: "Personalizar sua marca",
      es: "Personalizar tu marca",
      en: "Customize your brand", it: "Personalizza il tuo brand",
    },
    descriptions: {
      pt: "Nome, cor e logo já preenchidos pela IA. Você só aprova ou troca.",
      es: "Nombre, color y logo ya completados por la IA. Tú solo apruebas o cambias.",
      en: "Name, color and logo already filled in by the AI. You just approve or change them.", it: "Nome, colore e logo già compilati dall'IA. Tu approvi o cambi.",
    },
    kind: "opcional",
  },
  {
    id: "treino-pagina",
    titles: {
      pt: "Página de vendas automática",
      es: "Página de ventas automática",
      en: "Automatic sales page", it: "Pagina di vendita automatica",
    },
    descriptions: {
      pt: "A IA escreve a página inteira; você confere preço, garantia e checkout.",
      es: "La IA escribe la página entera; tú revisas precio, garantía y checkout.",
      en: "The AI writes the whole page; you check the price, guarantee and checkout.", it: "L'IA scrive tutta la pagina; tu controlli prezzo, garanzia e checkout.",
    },
    kind: "opcional",
  },
  {
    id: "treino-funil",
    titles: {
      pt: "Funil de upsells sem esforço",
      es: "Embudo de upsells sin esfuerzo",
      en: "Effortless upsell funnel", it: "Funnel di upsell senza fatica",
    },
    descriptions: {
      pt: "Oferta extra depois da compra, sugerida e montada pela IA.",
      es: "Oferta extra después de la compra, sugerida y armada por la IA.",
      en: "An extra offer after purchase, suggested and built by the AI.", it: "Un'offerta extra dopo l'acquisto, suggerita e creata dall'IA.",
    },
    kind: "opcional",
  },
  {
    id: "treino-campanha",
    titles: {
      pt: "Campanha e pixel com IA",
      es: "Campaña y píxel con IA",
      en: "Campaign and pixel with AI", it: "Campagna e pixel con l'IA",
    },
    descriptions: {
      pt: "A IA cria o pixel e monta o anúncio; nada gasta sem sua aprovação.",
      es: "La IA crea el píxel y arma el anuncio; nada se gasta sin tu aprobación.",
      en: "The AI creates the pixel and builds the ad; nothing is spent without your approval.", it: "L'IA crea il pixel e prepara l'annuncio; nulla viene speso senza la tua approvazione.",
    },
    kind: "opcional",
  },
];

export const TOTAL_TRAINING = TRAINING_LESSONS.length;

// ---------- Os 15 agentes ----------
export interface Agent {
  names: Record<Lang, string>;
  roles: Record<Lang, string>;
  does: Record<Lang, string>;
  icon: string;
}

export const AGENTS: Agent[] = [
  {
    names: { pt: "Chefe", es: "Jefe", en: "Chief", it: "Capo" },
    roles: { pt: "Orquestrador", es: "Orquestador", en: "Orchestrator", it: "Orchestratore" },
    does: {
      pt: "Coordena todos os agentes e garante que cada etapa termine na ordem certa.",
      es: "Coordina a todos los agentes y garantiza que cada etapa termine en el orden correcto.",
      en: "Coordinates every agent and makes sure each step finishes in the right order.", it: "Coordina tutti gli agenti e si assicura che ogni passaggio finisca nell'ordine giusto.",
    },
    icon: "crown",
  },
  {
    names: { pt: "Pesquisa", es: "Investigación", en: "Research", it: "Ricerca" },
    roles: { pt: "Pesquisador de nichos", es: "Investigador de nichos", en: "Niche researcher", it: "Ricercatore di nicchie" },
    does: {
      pt: "Estuda o que as pessoas procuram e quais temas têm demanda.",
      es: "Estudia qué busca la gente y qué temas tienen demanda.",
      en: "Studies what people search for and which themes are in demand.", it: "Studia cosa cerca la gente e quali temi sono richiesti.",
    },
    icon: "search",
  },
  {
    names: { pt: "Espião", es: "Espía", en: "Spy", it: "Spia" },
    roles: { pt: "Analista de concorrência", es: "Analista de competencia", en: "Competitor analyst", it: "Analista della concorrenza" },
    does: {
      pt: "Observa anúncios e páginas do mercado para aprender o que funciona.",
      es: "Observa anuncios y páginas del mercado para aprender qué funciona.",
      en: "Watches market ads and pages to learn what works.", it: "Osserva annunci e pagine del mercato per imparare cosa funziona.",
    },
    icon: "eye",
  },
  {
    names: { pt: "Estrategista", es: "Estratega", en: "Strategist", it: "Stratega" },
    roles: { pt: "Estratégia da oferta", es: "Estrategia de la oferta", en: "Offer strategy", it: "Strategia dell'offerta" },
    does: {
      pt: "Define público, promessa, preço e o caminho até a venda.",
      es: "Define público, promesa, precio y el camino hasta la venta.",
      en: "Defines the audience, promise, price and the path to the sale.", it: "Definisce pubblico, promessa, prezzo e percorso verso la vendita.",
    },
    icon: "target",
  },
  {
    names: { pt: "Copywriter", es: "Copywriter", en: "Copywriter", it: "Copywriter" },
    roles: { pt: "Textos de venda", es: "Textos de venta", en: "Sales copy", it: "Testi di vendita" },
    does: {
      pt: "Escreve página de vendas, anúncios e e-mails em linguagem simples.",
      es: "Escribe página de ventas, anuncios y correos en lenguaje simple.",
      en: "Writes the sales page, ads and emails in simple language.", it: "Scrive pagina di vendita, annunci ed email in linguaggio semplice.",
    },
    icon: "pen",
  },
  {
    names: { pt: "Roteirista", es: "Guionista", en: "Scriptwriter", it: "Sceneggiatore" },
    roles: { pt: "Roteiros de vídeo e VSL", es: "Guiones de video y VSL", en: "Video and VSL scripts", it: "Script di video e VSL" },
    does: {
      pt: "Cria o roteiro da VSL e dos vídeos de anúncio.",
      es: "Crea el guion de la VSL y de los videos de anuncio.",
      en: "Creates the VSL script and the ad video scripts.", it: "Crea lo script della VSL e dei video pubblicitari.",
    },
    icon: "clapper",
  },
  {
    names: { pt: "Diretor de Criativo", es: "Director Creativo", en: "Creative Director", it: "Direttore Creativo" },
    roles: { pt: "Direção visual", es: "Dirección visual", en: "Visual direction", it: "Direzione visiva" },
    does: {
      pt: "Escolhe cores, capas e o visual de cada mini app.",
      es: "Elige colores, portadas y el visual de cada mini app.",
      en: "Chooses colors, covers and the look of each mini app.", it: "Sceglie colori, copertine e aspetto di ogni mini app.",
    },
    icon: "palette",
  },
  {
    names: { pt: "Imagem", es: "Imagen", en: "Image", it: "Immagine" },
    roles: { pt: "Capas e artes", es: "Portadas y artes", en: "Covers and artwork", it: "Copertine e grafiche" },
    does: {
      pt: "Gera capas, banners e imagens dos criativos.",
      es: "Genera portadas, banners e imágenes de los creativos.",
      en: "Generates covers, banners and creative images.", it: "Genera copertine, banner e immagini per le creatività.",
    },
    icon: "image",
  },
  {
    names: { pt: "Vídeo", es: "Video", en: "Video", it: "Video" },
    roles: { pt: "Vídeos de anúncio", es: "Videos de anuncio", en: "Ad videos", it: "Video pubblicitari" },
    does: {
      pt: "Monta os vídeos curtos que chamam o clique.",
      es: "Arma los videos cortos que llaman al clic.",
      en: "Builds the short videos that earn the click.", it: "Prepara i video brevi che conquistano il clic.",
    },
    icon: "video",
  },
  {
    names: { pt: "Editor", es: "Editor", en: "Editor", it: "Editor" },
    roles: { pt: "Edição e montagem", es: "Edición y montaje", en: "Editing and assembly", it: "Montaggio e assemblaggio" },
    does: {
      pt: "Corta, legenda e finaliza vídeos e áudios das aulas.",
      es: "Corta, subtitula y finaliza videos y audios de las lecciones.",
      en: "Cuts, captions and finishes lesson videos and audios.", it: "Taglia, sottotitola e rifinisce video e audio delle lezioni.",
    },
    icon: "scissors",
  },
  {
    names: { pt: "Página de Vendas", es: "Página de Ventas", en: "Sales Page", it: "Pagina di Vendita" },
    roles: { pt: "Construtor de páginas", es: "Constructor de páginas", en: "Page builder", it: "Costruttore di pagine" },
    does: {
      pt: "Monta a página completa com botão de compra e pixel.",
      es: "Arma la página completa con botón de compra y píxel.",
      en: "Builds the complete page with buy button and pixel.", it: "Prepara la pagina completa con pulsante di acquisto e pixel.",
    },
    icon: "layout",
  },
  {
    names: { pt: "Gestor de Campanhas", es: "Gestor de Campañas", en: "Campaign Manager", it: "Gestore Campagne" },
    roles: { pt: "Meta Ads e Google Ads", es: "Meta Ads y Google Ads", en: "Meta Ads and Google Ads", it: "Meta Ads e Google Ads" },
    does: {
      pt: "Cria pixel, monta a campanha e sobe os anúncios após sua aprovação.",
      es: "Crea el píxel, arma la campaña y sube los anuncios tras tu aprobación.",
      en: "Creates the pixel, builds the campaign and launches ads after your approval.", it: "Crea il pixel, prepara la campagna e lancia gli annunci dopo la tua approvazione.",
    },
    icon: "megaphone",
  },
  {
    names: { pt: "Analista", es: "Analista", en: "Analyst", it: "Analista" },
    roles: { pt: "Números e resultados", es: "Números y resultados", en: "Numbers and results", it: "Numeri e risultati" },
    does: {
      pt: "Lê impressões, cliques e vendas e sugere o próximo passo.",
      es: "Lee impresiones, clics y ventas y sugiere el siguiente paso.",
      en: "Reads impressions, clicks and sales and suggests the next step.", it: "Legge impressioni, clic e vendite e suggerisce il prossimo passo.",
    },
    icon: "chart",
  },
  {
    names: { pt: "Atendimento", es: "Atención", en: "Support", it: "Assistenza" },
    roles: { pt: "Suporte ao cliente", es: "Soporte al cliente", en: "Customer support", it: "Supporto clienti" },
    does: {
      pt: "Responde dúvidas dos compradores do seu mini app.",
      es: "Responde dudas de los compradores de tu mini app.",
      en: "Answers questions from your mini app buyers.", it: "Risponde alle domande dei compratori della tua mini app.",
    },
    icon: "message",
  },
  {
    names: { pt: "Revisor", es: "Revisor", en: "Reviewer", it: "Revisore" },
    roles: { pt: "Qualidade e revisão", es: "Calidad y revisión", en: "Quality and review", it: "Qualità e revisione" },
    does: {
      pt: "Confere textos, links e promessas antes de publicar qualquer coisa.",
      es: "Revisa textos, enlaces y promesas antes de publicar cualquier cosa.",
      en: "Checks copy, links and promises before anything is published.", it: "Controlla testi, link e promesse prima di pubblicare qualsiasi cosa.",
    },
    icon: "check",
  },
];

// ---------- Produtos Premium (afiliação) ----------
export interface PremiumProduct {
  id: string;
  names: Record<Lang, string>;
  descriptions: Record<Lang, string>;
  price: number;
  commission: number;
  icon: string;
  colorA: string;
  colorB: string;
}

export const PREMIUM_PRODUCTS: PremiumProduct[] = [
  {
    id: "emerald-ads-pro",
    names: { pt: "Emerald Ads Pro", es: "Emerald Ads Pro", en: "Emerald Ads Pro", it: "Emerald Ads Pro" },
    descriptions: {
      pt: "Treinamento completo de Meta Ads e Google Ads com a IA da Emerald ao seu lado.",
      es: "Entrenamiento completo de Meta Ads y Google Ads con la IA de Emerald a tu lado.",
      en: "Complete Meta Ads and Google Ads training with Emerald AI by your side.", it: "Formazione completa su Meta Ads e Google Ads con l'IA Emerald al tuo fianco.",
    },
    price: 297, commission: 50, icon: "megaphone", colorA: "#047857", colorB: "#c9a227",
  },
  {
    id: "funil-automatico",
    names: { pt: "Funil Automático", es: "Embudo Automático", en: "Automatic Funnel", it: "Funnel Automatico" },
    descriptions: {
      pt: "Páginas, upsells e e-mails montados automaticamente para qualquer produto.",
      es: "Páginas, upsells y correos armados automáticamente para cualquier producto.",
      en: "Pages, upsells and emails built automatically for any product.", it: "Pagine, upsell ed email creati automaticamente per qualsiasi prodotto.",
    },
    price: 197, commission: 50, icon: "funnel", colorA: "#065f46", colorB: "#34d399",
  },
  {
    id: "criativos-ilimitados",
    names: { pt: "Criativos Ilimitados", es: "Creativos Ilimitados", en: "Unlimited Creatives", it: "Creatività Illimitate" },
    descriptions: {
      pt: "Biblioteca viva de criativos novos toda semana para os seus temas.",
      es: "Biblioteca viva de creativos nuevos cada semana para tus temas.",
      en: "A living library of new creatives every week for your themes.", it: "Una libreria viva di nuove creatività ogni settimana per i tuoi temi.",
    },
    price: 147, commission: 50, icon: "image", colorA: "#0f766e", colorB: "#5eead4",
  },
  {
    id: "vsl-em-1-clique",
    names: { pt: "VSL em 1 Clique", es: "VSL en 1 Clic", en: "VSL in 1 Click", it: "VSL in 1 Clic" },
    descriptions: {
      pt: "Roteiro, voz e vídeo de vendas gerados a partir da sua página.",
      es: "Guion, voz y video de ventas generados desde tu página.",
      en: "Sales script, voice and video generated from your page.", it: "Script, voce e video di vendita generati dalla tua pagina.",
    },
    price: 247, commission: 50, icon: "video", colorA: "#14532d", colorB: "#f59e0b",
  },
  {
    id: "mentoria-emerald",
    names: { pt: "Mentoria Emerald", es: "Mentoría Emerald", en: "Emerald Mentoring", it: "Mentoring Emerald" },
    descriptions: {
      pt: "Acompanhamento em grupo para tirar seu primeiro mini app do papel.",
      es: "Acompañamiento en grupo para sacar tu primera mini app del papel.",
      en: "Group coaching to get your first mini app off the ground.", it: "Accompagnamento di gruppo per far decollare la tua prima mini app.",
    },
    price: 497, commission: 40, icon: "crown", colorA: "#064e3b", colorB: "#c9a227",
  },
  {
    id: "pacote-agencia",
    names: { pt: "Pacote Agência", es: "Paquete Agencia", en: "Agency Package", it: "Pacchetto Agenzia" },
    descriptions: {
      pt: "Venda mini apps para clientes locais com a sua marca e seus preços.",
      es: "Vende mini apps a clientes locales con tu marca y tus precios.",
      en: "Sell mini apps to local clients with your brand and your prices.", it: "Vendi mini app a clienti locali con il tuo brand e i tuoi prezzi.",
    },
    price: 397, commission: 50, icon: "store", colorA: "#047857", colorB: "#a7f3d0",
  },
];

export const COLOR_PALETTE = [
  "#047857", "#065f46", "#0f766e", "#0369a1", "#1d4ed8", "#6d28d9",
  "#be185d", "#dc2626", "#ea580c", "#b45309", "#c9a227", "#111827",
];
