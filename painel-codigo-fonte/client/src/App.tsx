import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SafeAreaTopScrim } from "@hatch/space-sdk/client";
import {
  Activity, AlignCenter, Apple, Baby, BarChart3, Bone, BookOpen, Camera, Cat,
  Check, CheckCircle2, ChevronLeft, ChevronRight, Clapperboard, Copy, Crown, Dog, Download,
  Dumbbell, Eye, Flame, Flower2, Footprints, Gem, Hand, Heart,
  HeartPulse, Home, Image as ImageIcon, Instagram, LayoutDashboard, LayoutTemplate,
  Leaf, Link2, Lock, Megaphone, Menu, MessageCircle, Moon, Move, Package, Palette, PawPrint,
  Globe, Maximize, Maximize2, Minimize2, Pause, PenLine, Pencil, Play, PlayCircle, Puzzle, RotateCcw, Salad, Scissors, Server,
  Search, ShoppingBag, SkipBack, SkipForward, Sparkles, Volume2, VolumeX,
  Sparkle, Stethoscope, Store, Sun, Target, Timer, Trash2, TrendingUp, UtensilsCrossed,
  User, Video, Wallet, Wand2, Wheat, X, CakeSlice, ChefHat, CupSoda, Carrot, Filter,
  Flag, Lightbulb, Sprout, Bell, CalendarDays, ClipboardList, Files, Headphones,
  LifeBuoy, LogOut, Mail, MessagesSquare, Newspaper, Radio, Send, Settings, Users,
  type LucideIcon,
} from "lucide-react";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
import { api, type ApiResponse } from "./api";

const FIELDS = actionFields<typeof Actions>();
import {
  AGENTS, CATEGORIES, CATEGORY_LABELS, COLOR_PALETTE, LANGS,
  PREMIUM_PRODUCTS, THEMES, TOTAL_TRAINING, TRAINING_LESSONS,
  type TrainingLesson,
  type Lang, type Theme,
} from "./data";
import { useUiTranslator } from "./i18n";
import { CoverPhoto } from "./cover-photos";
import { PresenterAvatar, PresenterBadge } from "./presenter-avatar";
import { PRESENTER_VIDEO_PT, type PresenterVideo } from "./presenter-video";
import {
  MINI_LESSON_TITLES, miniLessonScenes, miniLessonSteps, trainingLessonScenes,
  type LessonScene,
} from "./lessons";
import { AUDIO_SEGMENTS_BY_LANG } from "./audio-manifest";

type State = ApiResponse<typeof api, "getState">;
type MyApp = State["apps"][number];
type GenPage = State["pages"][number];
type View =
  | "dashboard" | "catalogo" | "editor" | "pagina" | "paginas" | "funil" | "criativos"
  | "materiais" | "assinantes" | "aulas" | "bastidores" | "comunidade" | "opiniao"
  | "guia" | "premium" | "campanha" | "meusapps" | "agentes" | "ajuda" | "conta"
  | "privacidade" | "termos";

const ICONS: Record<string, LucideIcon> = {
  sparkles: Sparkles, sparkle: Sparkle, leaf: Leaf, moon: Moon, sun: Sun,
  flower: Flower2, target: Target, heart: Heart, gem: Gem, activity: Activity,
  timer: Timer, flame: Flame, move: Move, align: AlignCenter, footprints: Footprints,
  dumbbell: Dumbbell, "heart-pulse": HeartPulse, salad: Salad, utensils: UtensilsCrossed,
  cake: CakeSlice, chef: ChefHat, wheat: Wheat, carrot: Carrot, cup: CupSoda,
  hand: Hand, scissors: Scissors, eye: Eye, camera: Camera, instagram: Instagram,
  message: MessageCircle, link: Link2, megaphone: Megaphone, store: Store, pen: PenLine,
  package: Package, wallet: Wallet, baby: Baby, apple: Apple, puzzle: Puzzle,
  home: Home, book: BookOpen, dog: Dog, cat: Cat, bone: Bone, paw: PawPrint,
  stethoscope: Stethoscope, crown: Crown, search: Search, clapper: Clapperboard,
  palette: Palette, image: ImageIcon, video: Video, layout: LayoutTemplate,
  chart: BarChart3, check: CheckCircle2, funnel: Filter, flag: Flag,
  lightbulb: Lightbulb, sprout: Sprout, wand: Wand2, trending: TrendingUp,
  play: PlayCircle,
};

function ThemeIcon({ name, className }: { name: string; className?: string }) {
  const Icon = ICONS[name] ?? Sparkles;
  return <Icon className={className ?? "h-8 w-8"} aria-hidden />;
}

const NAV: Array<{ view: View; label: string; icon: LucideIcon; badge?: string }> = [
  { view: "dashboard", label: "Início", icon: LayoutDashboard },
  { view: "catalogo", label: "Emerald Mini Apps", icon: ShoppingBag },
  { view: "meusapps", label: "Meus Apps", icon: Package },
  { view: "editor", label: "Editor", icon: Palette },
  { view: "pagina", label: "Gerar Página", icon: LayoutTemplate },
  { view: "paginas", label: "Minhas Páginas", icon: Files },
  { view: "funil", label: "Funil de Upsells", icon: Filter },
  { view: "criativos", label: "Criativos", icon: ImageIcon },
  { view: "materiais", label: "Materiais Extras", icon: Download },
  { view: "assinantes", label: "Assinantes", icon: Users },
  { view: "campanha", label: "Campanha com IA", icon: Megaphone },
  { view: "aulas", label: "Treinamento rápido", icon: PlayCircle },
  { view: "bastidores", label: "Bastidores ao Vivo", icon: Radio, badge: "QUA 10H" },
  { view: "comunidade", label: "Comunidade", icon: MessagesSquare },
  { view: "opiniao", label: "Sua Opinião", icon: MessageCircle },
  { view: "guia", label: "Guia Completo", icon: BookOpen },
  { view: "premium", label: "Produtos Premium", icon: Crown },
  { view: "agentes", label: "Os 15 Agentes", icon: Sparkles },
  { view: "ajuda", label: "Ajuda", icon: LifeBuoy },
  { view: "conta", label: "Minha Conta", icon: User },
];

/** Idioma atual da plataforma (atualizado pelo App a cada render). */
let uiLang: Lang = "pt";
const money = (v: number) => {
  const [int = "0", dec = "00"] = v.toFixed(2).split(".");
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, uiLang === "en" ? "," : ".");
  return uiLang === "en" ? `R$${grouped}.${dec}` : `R$ ${grouped},${dec}`;
};
const BRAND_DEFAULT: Record<Lang, string> = {
  pt: "Minha Marca", es: "Mi Marca", en: "My Brand", it: "Il Mio Brand",
};

/** Mostra os agentes trabalhando, etapa por etapa, e avisa quando termina. */
function AiRun({ title, steps, onDone }: { title: string; steps: string[]; onDone: () => void }) {
  const [done, setDone] = useState(0);
  const fired = useRef(false);
  useEffect(() => {
    const t = setInterval(() => setDone((d) => Math.min(d + 1, steps.length)), 480);
    return () => clearInterval(t);
  }, [steps.length]);
  useEffect(() => {
    if (done >= steps.length && !fired.current) {
      fired.current = true;
      const t = setTimeout(onDone, 350);
      return () => clearTimeout(t);
    }
  }, [done, steps.length, onDone]);
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-alt)] p-4" role="status" aria-label={title}>
      <p className="flex items-center gap-2 font-bold text-[var(--accent-deep)] dark:text-[var(--accent)]">
        <Sparkles className="agent-working h-5 w-5" aria-hidden /> {title}
      </p>
      <ul className="mt-3 space-y-2">
        {steps.map((s, i) => (
          <li key={s} className="flex items-center gap-2 text-sm">
            {i < done ? (
              <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--accent)]" aria-hidden />
            ) : i === done ? (
              <span className="agent-working inline-block h-5 w-5 shrink-0 rounded-full border-2 border-[var(--gold)] border-t-transparent" aria-hidden />
            ) : (
              <span className="inline-block h-5 w-5 shrink-0 rounded-full border border-[var(--border)]" aria-hidden />
            )}
            <span className={i < done ? "" : "text-[var(--dim)]"}>{s}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Capa vitrine de cada tema: foto cinematográfica original gerada por IA
 * (cover-photos.tsx, uma cena realista por tema, sem texto na imagem)
 * ocupando a parte de cima; título bem legível numa faixa própria logo
 * abaixo da foto, com a marca (subtitle) embaixo dele — nada fica por cima
 * do texto. Categoria e selo Emerald discretos sobre a foto, longe do
 * título. A faixa cresce quando o título/marca é longo, sem cortar nada.
 */
function Cover({ theme, lang, large, compact, title, subtitle, colorA, badgeText }: {
  theme: Theme; lang: Lang; large?: boolean; compact?: boolean;
  title?: string; subtitle?: string; colorA?: string; badgeText?: string;
}) {
  const coverTitle = title ?? theme.names[lang];
  const base = colorA ?? theme.colorA;
  // Título longo (nome editado pelo dono pode ter até 80 letras) ganha
  // fonte menor e a faixa cresce: nunca é coberto nem cortado.
  const longTitle = coverTitle.length > 30;
  const veryLongTitle = coverTitle.length > 55;
  const titleCls = compact
    ? veryLongTitle ? "text-base" : longTitle ? "text-lg" : "text-[22px]"
    : large
      ? veryLongTitle ? "text-2xl sm:text-3xl" : longTitle ? "text-3xl sm:text-4xl" : "text-4xl sm:text-5xl"
      : veryLongTitle ? "text-xl" : longTitle ? "text-2xl" : "text-[28px]";
  const sceneCls = compact ? "h-40" : large ? "h-64 sm:h-80 lg:h-96" : "h-48";
  return (
    <div
      role="img"
      aria-label={lang === "es" ? `Portada de la mini app ${coverTitle}` : lang === "en" ? `Cover of the ${coverTitle} mini app` : lang === "it" ? `Copertina della mini app ${coverTitle}` : `Capa do mini app ${coverTitle}`}
      className="flex flex-col overflow-hidden text-white"
    >
      {/* Foto cinematográfica grande do nicho */}
      <div className={`relative shrink-0 overflow-hidden bg-[#12241c] ${sceneCls}`}>
        <CoverPhoto slug={theme.slug} category={theme.category} />
        {/* Véu sutil da cor da marca + sombra leve nas bordas para os selos. */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: `linear-gradient(180deg, rgba(0,0,0,0.28) 0%, rgba(0,0,0,0) 34%, rgba(0,0,0,0) 68%, rgba(0,0,0,0.30) 100%), linear-gradient(160deg, color-mix(in srgb, ${base} 22%, transparent), transparent 55%)`,
          }}
          aria-hidden
        />
        <div className="absolute inset-x-0 top-0 flex flex-wrap items-start gap-2 p-3">
          <span className="max-w-full shrink-0 rounded-full bg-black/35 px-2.5 py-1 text-[11px] font-bold uppercase leading-snug tracking-wide backdrop-blur-sm">
            {CATEGORY_LABELS[theme.category]?.[lang] ?? theme.category}
          </span>
          {badgeText ? (
            <span className="ml-auto flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-black/35 text-sm font-extrabold backdrop-blur-sm">
              {badgeText}
            </span>
          ) : theme.featured ? (
            <span className="ml-auto shrink-0 rounded-full bg-[var(--gold)] px-2.5 py-1 text-[11px] font-extrabold text-[#3a2c00]">
              {lang === "es" ? "Destacado" : lang === "en" ? "Featured" : lang === "it" ? "In evidenza" : "Destaque"}
            </span>
          ) : theme.custom ? (
            <span className="ml-auto shrink-0 rounded-full bg-white px-2.5 py-1 text-center text-[11px] font-extrabold leading-snug text-[var(--accent-deep)]">
              {lang === "es" ? "Nuevo · hecho por los agentes" : lang === "en" ? "New · made by the agents" : lang === "it" ? "Nuovo · fatto dagli agenti" : "Novo · feito pelos agentes"}
            </span>
          ) : null}
        </div>
        <span className="absolute bottom-2.5 right-3 flex items-center gap-1 rounded-full bg-black/30 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-white/90 backdrop-blur-sm">
          <Gem className="h-3 w-3" aria-hidden /> Emerald
        </span>
      </div>

      {/* Faixa do título: título em cima, marca abaixo, sem nada por cima */}
      <div
        className={`relative px-4 ${compact ? "py-3" : large ? "px-5 py-5 sm:px-7" : "py-3.5"}`}
        style={{
          background: `linear-gradient(160deg, color-mix(in srgb, ${base} 78%, black) 0%, color-mix(in srgb, ${base} 58%, black) 100%)`,
        }}
      >
        <span className="absolute inset-x-0 top-0 h-[3px] bg-[var(--gold)]" aria-hidden />
        <p className={`max-w-full break-words font-extrabold leading-[1.08] tracking-tight ${titleCls}`}>
          {coverTitle}
        </p>
        {subtitle && (
          <p className="mt-1.5 max-w-full break-words text-sm font-semibold leading-snug text-white/85">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}

function SectionTitle({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="mb-4">
      <h2 className="text-2xl font-extrabold tracking-tight">{title}</h2>
      {sub && <p className="mt-1 text-sm text-[var(--dim)]">{sub}</p>}
    </div>
  );
}

function DemoBadge({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--gold-soft)] px-2.5 py-1 text-[11px] font-bold text-[#7a5c00] dark:text-[var(--gold)]">
      {children}
    </span>
  );
}

const inputCls =
  "w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-base outline-none focus:border-[var(--accent)]";
const labelCls = "mb-1 block text-sm font-semibold";
const btnPrimary =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 font-bold text-[var(--on-accent)] disabled:opacity-50";
const btnGhost =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 font-semibold disabled:opacity-50";
const btnGold =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--gold)] px-4 py-2.5 font-extrabold text-[#3a2c00] disabled:opacity-50";

interface EditorForm {
  id: number | null;
  themeSlug: string;
  name: string;
  subtitle: string;
  description: string;
  brandName: string;
  color: string;
  logoInitials: string;
  bannerText: string;
  price: number;
  checkoutUrl: string;
  pixelId: string;
  upsellUrl: string;
  upsellText: string;
  downsellUrl: string;
  downsellText: string;
  bonusText: string;
  affiliateUrl: string;
  removeBadge: boolean;
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "E") + (parts[1]?.[0] ?? "A")).toUpperCase();
}

/** A IA já entrega o editor preenchido, no idioma da plataforma. */
function aiPrefill(theme: Theme, all: Theme[], lang: Lang): EditorForm {
  const related = all.filter((t) => t.category === theme.category && t.slug !== theme.slug);
  const up = related[0];
  const down = related[1] ?? related[0];
  const name = theme.names[lang];
  const copy = {
    pt: {
      description: `O ${name} é um mini aplicativo completo no seu celular: ${theme.modules} módulos, ${theme.lessons} aulas guiadas, quiz de perfil e acompanhamento do seu progresso, para você avançar um passo por dia, sem complicação.`,
      banner: `Bem-vindo ao ${name}! Comece pela aula 1.`,
      upsell: up ? `Quer ir além? Adicione o ${up.names[lang]} por apenas R$ 47.` : "",
      downsell: down ? `Última chance: leve o ${down.names[lang]} por R$ 17.` : "",
      bonus: "Bônus: guia rápido de 7 dias + checklist imprimível.",
    },
    es: {
      description: `${name} es una mini aplicación completa en tu celular: ${theme.modules} módulos, ${theme.lessons} lecciones guiadas, quiz de perfil y seguimiento de tu progreso, para avanzar un paso por día, sin complicaciones.`,
      banner: `¡Bienvenido a ${name}! Empieza por la lección 1.`,
      upsell: up ? `¿Quieres ir más lejos? Agrega ${up.names[lang]} por solo R$ 47.` : "",
      downsell: down ? `Última oportunidad: llévate ${down.names[lang]} por R$ 17.` : "",
      bonus: "Bono: guía rápida de 7 días + lista imprimible.",
    },
    en: {
      description: `${name} is a complete mini app on your phone: ${theme.modules} modules, ${theme.lessons} guided lessons, a profile quiz and progress tracking, so you move one step a day, with no complications.`,
      banner: `Welcome to ${name}! Start with lesson 1.`,
      upsell: up ? `Want to go further? Add ${up.names[lang]} for just R$ 47.` : "",
      downsell: down ? `Last chance: get ${down.names[lang]} for R$ 17.` : "",
      bonus: "Bonus: 7-day quick guide + printable checklist.",
    },
    it: {
      description: `${name} è una mini app completa sul tuo cellulare: ${theme.modules} moduli, ${theme.lessons} lezioni guidate, quiz del profilo e monitoraggio dei progressi, per avanzare un passo al giorno, senza complicazioni.`,
      banner: `Benvenuto in ${name}! Inizia dalla lezione 1.`,
      upsell: up ? `Vuoi andare oltre? Aggiungi ${up.names[lang]} per soli R$ 47.` : "",
      downsell: down ? `Ultima occasione: prendi ${down.names[lang]} per R$ 17.` : "",
      bonus: "Bonus: guida rapida di 7 giorni + checklist stampabile.",
    },
  }[lang];
  return {
    id: null,
    themeSlug: theme.slug,
    name,
    subtitle: theme.taglines[lang],
    description: copy.description,
    brandName: BRAND_DEFAULT[lang],
    color: theme.colorA,
    logoInitials: initials(name),
    bannerText: copy.banner,
    price: 27,
    checkoutUrl: "",
    pixelId: "",
    upsellUrl: "",
    upsellText: copy.upsell,
    downsellUrl: "",
    downsellText: copy.downsell,
    bonusText: copy.bonus,
    affiliateUrl: "",
    removeBadge: false,
  };
}

function formFromApp(app: MyApp): EditorForm {
  return { ...app };
}

interface FunnelStage { themeSlug: string; price: number }
interface FunnelState {
  principal: FunnelStage;
  upsell1: FunnelStage;
  upsell2: FunnelStage;
  downsell1: FunnelStage;
  downsell2: FunnelStage;
  obrigado: string;
}

function autoFunnel(theme: Theme, all: Theme[], lang: Lang): FunnelState {
  const related = all.filter((t) => t.category === theme.category && t.slug !== theme.slug);
  const pick = (i: number, fallback: number) => related[i]?.slug ?? all[fallback % all.length]?.slug ?? theme.slug;
  return {
    principal: { themeSlug: theme.slug, price: 27 },
    upsell1: { themeSlug: pick(0, 3), price: 47 },
    upsell2: { themeSlug: pick(1, 5), price: 67 },
    downsell1: { themeSlug: pick(0, 3), price: 17 },
    downsell2: { themeSlug: pick(2, 7), price: 27 },
    obrigado: {
      pt: "Obrigado pela compra! Seu acesso já está liberado — toque no botão abaixo para entrar no seu mini app.",
      es: "¡Gracias por tu compra! Tu acceso ya está liberado: toca el botón de abajo para entrar a tu mini app.",
      en: "Thanks for your purchase! Your access is unlocked — tap the button below to enter your mini app.",
      it: "Grazie per il tuo acquisto! Il tuo accesso è sbloccato — tocca il pulsante qui sotto per entrare nella tua mini app.",
    }[lang],
  };
}

const SALES_COPY: Record<Lang, {
  headline: (n: string) => string; sub: string; cta: string; benefits: string[];
  receives: string[]; forWho: string[]; guarantee: string; faq: Array<[string, string]>;
  bonus: string; access: string;
}> = {
  pt: {
    headline: (n) => `${n}: o passo a passo completo, direto no seu celular`,
    sub: "Sem complicação, sem precisar de computador. Você entra, segue as aulas guiadas e acompanha seu progresso um dia de cada vez.",
    cta: "Quero começar agora",
    benefits: ["Aulas curtas e diretas, no seu ritmo", "Quiz de perfil para personalizar seu caminho", "Progresso salvo: continue de onde parou", "Áudios guiados para ouvir onde estiver"],
    receives: ["Mini aplicativo completo com sua marca", "Módulos e aulas passo a passo", "Plano guiado dos primeiros 7 dias", "Atualizações incluídas"],
    forWho: ["Para quem está começando do zero", "Para quem tem pouco tempo no dia", "Para quem prefere aprender pelo celular"],
    guarantee: "Garantia de 7 dias: se não for para você, devolvemos 100% do valor.",
    faq: [["Como recebo o acesso?", "Logo após a confirmação do pagamento, você recebe o link de acesso no seu e-mail."], ["Funciona no meu celular?", "Sim, funciona em qualquer celular com internet, sem instalar nada."], ["Preciso de experiência?", "Não. O passo a passo foi feito para quem está começando."]],
    bonus: "Bônus incluído: guia rápido de 7 dias + checklist imprimível.",
    access: "Acesso imediato após a compra",
  },
  es: {
    headline: (n) => `${n}: el paso a paso completo, directo en tu celular`,
    sub: "Sin complicaciones y sin computadora. Entras, sigues las lecciones guiadas y avanzas un día a la vez.",
    cta: "Quiero empezar ahora",
    benefits: ["Lecciones cortas y directas, a tu ritmo", "Quiz de perfil para personalizar tu camino", "Progreso guardado: sigue donde quedaste", "Audios guiados para escuchar donde estés"],
    receives: ["Mini aplicación completa con tu marca", "Módulos y lecciones paso a paso", "Plan guiado de los primeros 7 días", "Actualizaciones incluidas"],
    forWho: ["Para quien empieza desde cero", "Para quien tiene poco tiempo al día", "Para quien prefiere aprender por el celular"],
    guarantee: "Garantía de 7 días: si no es para ti, te devolvemos el 100%.",
    faq: [["¿Cómo recibo el acceso?", "Apenas se confirma el pago, recibes el enlace en tu correo."], ["¿Funciona en mi celular?", "Sí, en cualquier celular con internet, sin instalar nada."], ["¿Necesito experiencia?", "No. Está hecho para quien empieza."]],
    bonus: "Bono incluido: guía rápida de 7 días + lista imprimible.",
    access: "Acceso inmediato después de la compra",
  },
  en: {
    headline: (n) => `${n}: the complete step-by-step, right on your phone`,
    sub: "No complications, no computer needed. You join, follow the guided lessons and track your progress one day at a time.",
    cta: "I want to start now",
    benefits: ["Short, direct lessons at your own pace", "Profile quiz to personalize your path", "Saved progress: pick up where you left off", "Guided audios to listen anywhere"],
    receives: ["Complete mini app with your brand", "Step-by-step modules and lessons", "Guided first-7-days plan", "Updates included"],
    forWho: ["For complete beginners", "For busy people with little time", "For anyone who prefers learning on their phone"],
    guarantee: "7-day guarantee: if it is not for you, we refund 100%.",
    faq: [["How do I get access?", "Right after payment confirmation, you receive the access link by email."], ["Does it work on my phone?", "Yes, on any phone with internet, nothing to install."], ["Do I need experience?", "No. It was made for beginners."]],
    bonus: "Bonus included: 7-day quick guide + printable checklist.",
    access: "Instant access after purchase",
  },
  it: {
    headline: (n) => `${n}: il percorso completo passo dopo passo, direttamente sul tuo cellulare`,
    sub: "Senza complicazioni e senza computer. Entri, segui le lezioni guidate e segui i tuoi progressi un giorno alla volta.",
    cta: "Voglio iniziare ora",
    benefits: ["Lezioni brevi e dirette, al tuo ritmo", "Quiz del profilo per personalizzare il tuo percorso", "Progressi salvati: riprendi da dove hai lasciato", "Audio guidati da ascoltare ovunque"],
    receives: ["Mini app completa con il tuo brand", "Moduli e lezioni passo dopo passo", "Piano guidato dei primi 7 giorni", "Aggiornamenti inclusi"],
    forWho: ["Per chi parte da zero", "Per chi ha poco tempo al giorno", "Per chi preferisce imparare dal cellulare"],
    guarantee: "Garanzia di 7 giorni: se non fa per te, ti rimborsiamo il 100%.",
    faq: [["Come ricevo l'accesso?", "Subito dopo la conferma del pagamento, ricevi il link di accesso via email."], ["Funziona sul mio cellulare?", "Sì, su qualsiasi cellulare con internet, senza installare nulla."], ["Serve esperienza?", "No. Il percorso è stato creato per chi inizia."]],
    bonus: "Bonus incluso: guida rapida di 7 giorni + checklist stampabile.",
    access: "Accesso immediato dopo l'acquisto",
  },
};

function creativeFor(theme: Theme, lang: Lang, variant: number) {
  const name = theme.names[lang];
  const texts: Record<Lang, Array<{ primary: string; headline: string; script: string }>> = {
    pt: [
      { primary: `Você já tentou de tudo e nada funcionou? O ${name} mostra o passo a passo simples, direto no seu celular. Toque em Saiba mais e veja como funciona.`, headline: `${name} — comece hoje por R$ 27`, script: `0–3s: “Para de tentar sozinho.” 3–10s: mostre o mini app abrindo no celular. 10–20s: “Aulas curtas, um passo por dia.” 20–25s: “Toque em Saiba mais.”` },
      { primary: `Poucos minutos por dia já fazem diferença. Conheça o ${name}: aulas guiadas, quiz de perfil e progresso salvo.`, headline: `Conheça o ${name}`, script: `0–3s: pergunta direta para a câmera. 3–12s: tela do app com as aulas. 12–20s: depoimento visual do progresso. 20–25s: chamada para Saiba mais.` },
    ],
    es: [
      { primary: `¿Ya probaste de todo y nada funcionó? ${name} te muestra el paso a paso simple, directo en tu celular. Toca Más información.`, headline: `${name} — empieza hoy`, script: `0–3s: gancho directo. 3–10s: la mini app abriéndose. 10–20s: lecciones cortas. 20–25s: llamada a la acción.` },
      { primary: `Pocos minutos al día ya hacen la diferencia. Conoce ${name}: lecciones guiadas y progreso guardado.`, headline: `Conoce ${name}`, script: `0–3s: pregunta a la cámara. 3–12s: pantalla de lecciones. 12–20s: progreso. 20–25s: Más información.` },
    ],
    en: [
      { primary: `Tried everything and nothing worked? ${name} shows you the simple step-by-step, right on your phone. Tap Learn More.`, headline: `${name} — start today`, script: `0–3s: direct hook. 3–10s: mini app opening. 10–20s: short lessons. 20–25s: call to action.` },
      { primary: `A few minutes a day already makes a difference. Meet ${name}: guided lessons and saved progress.`, headline: `Meet ${name}`, script: `0–3s: question to camera. 3–12s: lessons screen. 12–20s: progress. 20–25s: Learn More.` },
    ],
    it: [
      { primary: `Hai già provato di tutto e nulla ha funzionato? ${name} ti mostra il percorso semplice passo dopo passo, direttamente sul cellulare. Tocca Scopri di più.`, headline: `${name} — inizia oggi`, script: `0–3s: gancio diretto. 3–10s: la mini app che si apre. 10–20s: lezioni brevi. 20–25s: chiamata all'azione.` },
      { primary: `Pochi minuti al giorno fanno già la differenza. Conosci ${name}: lezioni guidate e progressi salvati.`, headline: `Conosci ${name}`, script: `0–3s: domanda alla telecamera. 3–12s: schermata delle lezioni. 12–20s: progressi. 20–25s: Scopri di più.` },
    ],
  };
  return texts[lang][variant % 2] ?? texts[lang][0]!;
}

type Account = State["account"];
type AccountPatch = {
  fullName?: string; phone?: string; username?: string;
  domain?: string; platformLang?: Lang;
};

function ContaCard({ icon: Icon, title, children }: {
  icon: LucideIcon; title: string; children: ReactNode;
}) {
  return (
    <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5">
      <h3 className="flex items-center gap-2 text-lg font-extrabold">
        <Icon className="h-5 w-5 text-[var(--accent)]" aria-hidden /> {title}
      </h3>
      <div className="mt-3">{children}</div>
    </section>
  );
}

/** Tela Minha Conta: conta, perfil, link público, domínio, hospedagem e senha. */
function ContaView({ account, lang, themesCount, versionsCount, saving, onSave, onLangChange, onCopy, onToast }: {
  account: Account;
  lang: Lang;
  themesCount: number;
  versionsCount: number;
  saving: boolean;
  onSave: (args: AccountPatch, successMsg: string) => void;
  onLangChange: (lang: Lang) => void;
  onCopy: (text: string, msg: string) => void;
  onToast: (msg: string) => void;
}) {
  const [fullName, setFullName] = useState(account.fullName);
  const [phone, setPhone] = useState(account.phone);
  const [profileError, setProfileError] = useState("");
  const [editingUsername, setEditingUsername] = useState(false);
  const [username, setUsername] = useState(account.username);
  const [usernameError, setUsernameError] = useState("");
  const [domain, setDomain] = useState(account.domain);
  const [domainError, setDomainError] = useState("");
  const [badgeRemovedDemo, setBadgeRemovedDemo] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordDone, setPasswordDone] = useState(false);

  const urlBase = `https://mini.emeraldagency.com.br/m/${account.username}/`;
  const exampleUrl = `${urlBase}${lang === "es" ? "yoga-para-principiantes" : lang === "en" ? "yoga-for-beginners" : lang === "it" ? "yoga-per-principianti" : "yoga-para-iniciantes"}`;

  const infoRows: Array<[string, string]> = [
    ["Nome", account.fullName],
    ["E-mail", account.email],
    ["Plano", "Emerald Mini Apps · Nível Raiz"],
    ["Mini apps inclusos", `${versionsCount} mini apps (${themesCount} temas × 4 idiomas)`],
    ["Idiomas", "Português, Espanhol, Inglês, Italiano"],
  ];

  return (
    <div>
      <SectionTitle title="Minha Conta"
        sub="Gerencie sua conta, domínio e configurações. Tudo no seu lugar: você só preenche e salva." />
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <ContaCard icon={User} title="Informações da Conta">
          <dl>
            {infoRows.map(([label, value]) => (
              <div key={label} className="flex items-baseline justify-between gap-4 border-b border-[var(--border)] py-2.5 last:border-0">
                <dt className="shrink-0 text-sm text-[var(--dim)]">{label}</dt>
                <dd className="text-right font-semibold">{value}</dd>
              </div>
            ))}
            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="shrink-0 text-sm text-[var(--dim)]">
                <label htmlFor="conta-idioma">Idioma da plataforma</label>
              </dt>
              <dd>
                <select id="conta-idioma" className={`${inputCls} w-auto py-2`}
                  value={lang}
                  onChange={(e) => onLangChange(e.target.value as Lang)}>
                  <option value="pt">Português</option>
                  <option value="es">Español</option>
                  <option value="en">English</option>
                  <option value="it">Italiano</option>
                </select>
              </dd>
            </div>
          </dl>
        </ContaCard>

        <ContaCard icon={Pencil} title="Editar Perfil">
          <div className="space-y-3">
            <div>
              <label className={labelCls} htmlFor="conta-nome">Nome completo</label>
              <input {...FIELDS.updateAccount.fullName} id="conta-nome" aria-label="Nome completo" className={inputCls}
                value={fullName} autoComplete="name"
                onChange={(e) => { setFullName(e.target.value); setProfileError(""); }} />
            </div>
            <div>
              <label className={labelCls} htmlFor="conta-telefone">Telefone</label>
              <input {...FIELDS.updateAccount.phone} id="conta-telefone" aria-label="Telefone" className={inputCls}
                value={phone} inputMode="tel" autoComplete="tel" placeholder="(00) 00000-0000"
                onChange={(e) => setPhone(e.target.value)} />
            </div>
            {profileError && <p className="text-sm font-semibold text-red-600 dark:text-red-400" role="alert">{profileError}</p>}
            <button type="button" className={btnPrimary} disabled={saving}
              onClick={() => {
                if (!fullName.trim()) { setProfileError("Escreva seu nome completo para salvar."); return; }
                onSave({ fullName: fullName.trim(), phone: phone.trim() }, "Perfil salvo!");
              }}>
              <Check className="h-5 w-5" aria-hidden /> Salvar Perfil
            </button>
          </div>
        </ContaCard>

        <ContaCard icon={Link2} title="Sua URL Pública">
          <p className="text-sm text-[var(--dim)]">
            Cada mini app que você publica fica disponível no seu link único.{" "}
            <strong className="text-[var(--text)]">Não precisa de domínio próprio pra começar a vender.</strong>
          </p>
          <p className="mt-3 text-sm font-semibold">Base do seu link</p>
          <p className="mt-1 break-all rounded-xl bg-[var(--surface-alt)] px-3 py-2.5 font-mono text-sm font-bold text-[var(--accent-deep)] dark:text-[var(--accent)]">
            {urlBase}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-sm text-[var(--dim)]">Seu nome de usuário</span>
            <span className="font-extrabold">{account.username}</span>
            {!editingUsername && (
              <button type="button" className={btnGhost} onClick={() => setEditingUsername(true)}>
                <Pencil className="h-4 w-4" aria-hidden /> Trocar
              </button>
            )}
          </div>
          {editingUsername && (
            <div className="mt-2">
              <label className={labelCls} htmlFor="conta-usuario">Novo nome de usuário</label>
              <div className="flex flex-wrap gap-2">
                <input {...FIELDS.updateAccount.username} id="conta-usuario" aria-label="Novo nome de usuário"
                  className={`${inputCls} min-w-0 flex-1`} value={username}
                  autoComplete="off" placeholder="seunome"
                  onChange={(e) => { setUsername(e.target.value); setUsernameError(""); }} />
                <button type="button" className={btnPrimary} disabled={saving}
                  onClick={() => {
                    const clean = username.trim().replace(/^@+/, "").toLowerCase().replace(/\s+/g, "-");
                    if (!/^[a-z0-9][a-z0-9-]{2,29}$/.test(clean)) {
                      setUsernameError("Use de 3 a 30 letras, números ou hífen. Ex.: minha-marca");
                      return;
                    }
                    setEditingUsername(false);
                    onSave({ username: clean }, "Nome de usuário salvo! Seu link já mudou.");
                  }}>
                  Salvar usuário
                </button>
                <button type="button" className={btnGhost}
                  onClick={() => { setUsername(account.username); setUsernameError(""); setEditingUsername(false); }}>
                  Cancelar
                </button>
              </div>
              {usernameError && <p className="mt-2 text-sm font-semibold text-red-600 dark:text-red-400" role="alert">{usernameError}</p>}
            </div>
          )}
          <p className="mt-3 text-sm text-[var(--dim)]">
            {lang === "es"
              ? "Ejemplo: al publicar la app Yoga para Principiantes, queda en"
              : lang === "en"
                ? "Example: when you publish the Yoga for Beginners app, it lives at"
                : lang === "it"
                  ? "Esempio: quando pubblichi l'app Yoga per Principianti, si trova su"
                  : "Exemplo: ao publicar o app Yoga para Iniciantes, ele fica em"}{" "}
            <span className="break-all font-mono font-semibold text-[var(--accent-deep)] dark:text-[var(--accent)]">{exampleUrl}</span>
          </p>
          <button type="button" className={`${btnGhost} mt-3`}
            onClick={() => onCopy(urlBase, "URL base copiada!")}>
            <Copy className="h-4 w-4" aria-hidden /> Copiar URL Base
          </button>
        </ContaCard>

        <ContaCard icon={Globe} title="Registrar Domínio">
          <p className="text-sm text-[var(--dim)]">
            Registre o domínio onde seu aplicativo está hospedado para ativar a licença.
          </p>
          {account.domain && (
            <p className="mt-3 flex items-center gap-2 rounded-xl bg-[var(--surface-alt)] px-3 py-2.5 font-bold">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--accent)]" aria-hidden />
              Domínio registrado: {account.domain}
            </p>
          )}
          <div className="mt-3">
            <label className={labelCls} htmlFor="conta-dominio">Domínio (ex.: meuapp.com.br)</label>
            <div className="flex flex-wrap gap-2">
              <input {...FIELDS.updateAccount.domain} id="conta-dominio" aria-label="Domínio (ex.: meuapp.com.br)"
                className={`${inputCls} min-w-0 flex-1`} value={domain}
                autoComplete="off" inputMode="url" placeholder="seudominio.com.br"
                onChange={(e) => { setDomain(e.target.value); setDomainError(""); }} />
              <button type="button" className={btnPrimary} disabled={saving}
                onClick={() => {
                  const clean = domain.trim().toLowerCase()
                    .replace(/^https?:\/\//, "").replace(/^www\./, "").split(/[/?#]/)[0] ?? "";
                  if (!/^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/.test(clean)) {
                    setDomainError("Domínio inválido. Exemplo: meuapp.com.br");
                    return;
                  }
                  onSave({ domain: clean }, "Domínio registrado!");
                }}>
                <Check className="h-5 w-5" aria-hidden /> Registrar
              </button>
            </div>
            {domainError && <p className="mt-2 text-sm font-semibold text-red-600 dark:text-red-400" role="alert">{domainError}</p>}
          </div>
          <p className="mt-2 text-sm text-[var(--dim)]">
            Você pode alterar este domínio quantas vezes precisar.
          </p>
          {account.domain && (
            <button type="button" className={`${btnGhost} mt-2`} disabled={saving}
              onClick={() => { setDomain(""); onSave({ domain: "" }, "Domínio removido."); }}>
              Remover domínio
            </button>
          )}
        </ContaCard>

        <ContaCard icon={Server} title="Hospedagem dos seus apps">
          <p className="text-sm text-[var(--dim)]">
            Seus mini apps e páginas ficam hospedados de graça na Emerald Agency.
            Por R$ 15,00/mês você remove o selo “Feito com Emerald Agency” do rodapé.
          </p>
          {badgeRemovedDemo ? (
            <p className="mt-3 flex items-center gap-2 rounded-xl bg-[var(--surface-alt)] px-3 py-2.5 font-bold">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--accent)]" aria-hidden />
              Selo removido (demonstração — nenhum valor foi cobrado).
            </p>
          ) : (
            <>
              <p className="mt-3 font-bold">
                Grátis — com selo{" "}
                <span className="text-[var(--accent-deep)] dark:text-[var(--accent)]">“Feito com Emerald Agency”</span>
              </p>
              <p className="mt-1 text-sm text-[var(--dim)]">
                Tudo no ar de graça, com o selo no rodapé. Assine R$ 15,00/mês pra remover.
              </p>
              <button type="button" className={`${btnGold} mt-3`}
                onClick={() => {
                  setBadgeRemovedDemo(true);
                  onToast("Demonstração: selo removido, nenhum valor cobrado.");
                }}>
                <Crown className="h-5 w-5" aria-hidden /> Remover selo · R$ 15,00/mês
              </button>
            </>
          )}
        </ContaCard>

        <ContaCard icon={Lock} title="Alterar Senha">
          <div className="space-y-3">
            <div>
              <label className={labelCls} htmlFor="conta-senha-atual">Senha atual</label>
              <input id="conta-senha-atual" aria-label="Senha atual" type="password" className={inputCls}
                value={currentPassword} autoComplete="current-password"
                onChange={(e) => { setCurrentPassword(e.target.value); setPasswordError(""); setPasswordDone(false); }} />
            </div>
            <div>
              <label className={labelCls} htmlFor="conta-senha-nova">Nova senha (mínimo 6 caracteres)</label>
              <input id="conta-senha-nova" aria-label="Nova senha (mínimo 6 caracteres)" type="password" className={inputCls}
                value={newPassword} autoComplete="new-password" placeholder="Digite a nova senha"
                onChange={(e) => { setNewPassword(e.target.value); setPasswordError(""); setPasswordDone(false); }} />
            </div>
            {passwordError && <p className="text-sm font-semibold text-red-600 dark:text-red-400" role="alert">{passwordError}</p>}
            {passwordDone && (
              <p className="flex items-center gap-2 text-sm font-bold" role="status">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--accent)]" aria-hidden />
                Senha alterada (demonstração — nenhuma senha real foi guardada).
              </p>
            )}
            <button type="button" className={btnPrimary}
              onClick={() => {
                if (!currentPassword) { setPasswordError("Digite sua senha atual."); return; }
                if (newPassword.length < 6) { setPasswordError("A nova senha precisa ter pelo menos 6 caracteres."); return; }
                setCurrentPassword(""); setNewPassword("");
                setPasswordDone(true);
                onToast("Senha alterada (demonstração).");
              }}>
              <Lock className="h-5 w-5" aria-hidden /> Alterar Senha
            </button>
          </div>
        </ContaCard>
      </div>
    </div>
  );
}

/* ---------- Áreas do membro (inventário completo do menu) ---------- */

const POLL_OPTIONS = [
  "Novos temas de mini apps",
  "Mais criativos prontos toda semana",
  "Campanhas ainda mais automáticas",
  "Mais lives e comunidade",
  "Páginas e funis mais rápidos",
];

function OpiniaoView({ saved, saving, onSave }: {
  saved: { option: string; comment: string } | null;
  saving: boolean;
  onSave: (option: string, comment: string) => void;
}) {
  const [option, setOption] = useState(saved?.option ?? "");
  const [comment, setComment] = useState(saved?.comment ?? "");
  const [error, setError] = useState("");
  return (
    <div className="mx-auto max-w-2xl">
      <SectionTitle title="Sua Opinião"
        sub="Você ajuda a decidir o que a Emerald Agency constrói a seguir. Vote e, se quiser, conte mais no comentário." />
      <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <p className="text-lg font-extrabold">O que você mais quer ver a seguir na Emerald?</p>
        <div className="mt-4 space-y-2" role="radiogroup" aria-label="Opções da enquete">
          {POLL_OPTIONS.map((o) => (
            <button key={o} type="button" role="radio" aria-checked={option === o}
              onClick={() => { setOption(o); setError(""); }}
              className={`flex w-full items-center gap-3 rounded-2xl border p-3.5 text-left font-semibold ${
                option === o
                  ? "border-[var(--accent)] bg-[var(--surface-alt)]"
                  : "border-[var(--border)] hover:bg-[var(--surface-alt)]"
              }`}>
              <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${
                option === o ? "border-[var(--accent)] bg-[var(--accent)] text-white" : "border-[var(--border)]"
              }`}>
                {option === o && <Check className="h-4 w-4" aria-hidden />}
              </span>
              {o}
            </button>
          ))}
        </div>
        <label className={`${labelCls} mt-5`} htmlFor="poll-comment">
          Quer detalhar? (opcional)
        </label>
        <textarea id="poll-comment" className={inputCls} rows={3} maxLength={500}
          placeholder="Ex.: um tema de confeitaria para vender na minha cidade…"
          value={comment} onChange={(e) => setComment(e.target.value)} />
        {error && <p className="mt-2 text-sm font-semibold text-red-600 dark:text-red-400" role="alert">{error}</p>}
        {saved && (
          <p className="mt-3 flex items-center gap-2 text-sm font-bold" role="status">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--accent)]" aria-hidden />
            Seu voto salvo: {saved.option}. Pode trocar quando quiser e enviar de novo.
          </p>
        )}
        <button type="button" className={`${btnPrimary} mt-4`} disabled={saving}
          onClick={() => {
            if (!option) { setError("Escolha uma opção para votar."); return; }
            onSave(option, comment.trim());
          }}>
          <Send className="h-5 w-5" aria-hidden /> Enviar minha opinião
        </button>
      </div>
    </div>
  );
}

function PaginasView({ pages, onGenerate, onCopy, onOpen, onToggleStatus, onDelete }: {
  pages: GenPage[];
  onGenerate: () => void;
  onCopy: (text: string, msg: string) => void;
  onOpen: (page: GenPage) => void;
  onToggleStatus: (page: GenPage) => void;
  onDelete: (page: GenPage) => void;
}) {
  const published = pages.filter((p) => p.status === "publicada").length;
  return (
    <div>
      <SectionTitle title="Minhas Páginas"
        sub={pages.length === 0
          ? "As páginas de vendas que a IA gerar para você ficam guardadas aqui, com link e status."
          : `${pages.length} ${pages.length === 1 ? "página gerada" : "páginas geradas"} · ${published} publicada${published === 1 ? "" : "s"} · ${pages.length - published} em rascunho.`} />
      {pages.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-8 text-center">
          <Files className="mx-auto h-12 w-12 text-[var(--dim)]" aria-hidden />
          <p className="mt-3 text-lg font-extrabold">Nenhuma página ainda</p>
          <p className="mx-auto mt-1 max-w-md text-sm text-[var(--dim)]">
            Gere sua primeira página de vendas com um clique — a IA escreve tudo e ela aparece aqui automaticamente.
          </p>
          <button type="button" className={`${btnGold} mt-4`} onClick={onGenerate}>
            <Sparkles className="h-5 w-5" aria-hidden /> Gerar minha primeira página
          </button>
        </div>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {pages.map((p) => (
              <article key={p.id} className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-extrabold leading-tight">{p.title}</p>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide ${
                    p.status === "publicada"
                      ? "bg-[var(--accent)] text-[var(--on-accent)]"
                      : "bg-[var(--gold-soft)] text-[#7a5c00] dark:text-[var(--gold)]"
                  }`}>
                    {p.status === "publicada" ? "Publicada" : "Rascunho"}
                  </span>
                </div>
                <p className="mt-1 text-sm text-[var(--dim)]">
                  {p.lang === "pt" ? "Português" : p.lang === "es" ? "Español" : p.lang === "it" ? "Italiano" : "English"} · {money(p.price)}
                </p>
                <p className="mt-2 break-all font-mono text-xs text-[var(--dim)]">{p.link}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button type="button" className={btnGhost} aria-label={`Copiar link da página ${p.title}`}
                    onClick={() => onCopy(p.link, "Link da página copiado!")}>
                    <Copy className="h-4 w-4" aria-hidden /> Copiar link
                  </button>
                  <button type="button" className={btnGhost} aria-label={`Abrir página ${p.title}`}
                    onClick={() => onOpen(p)}>
                    <Eye className="h-4 w-4" aria-hidden /> Abrir
                  </button>
                  <button type="button" className={btnGhost}
                    aria-label={p.status === "publicada" ? `Voltar ${p.title} para rascunho` : `Publicar ${p.title}`}
                    onClick={() => onToggleStatus(p)}>
                    {p.status === "publicada" ? "Voltar a rascunho" : "Publicar"}
                  </button>
                  <button type="button" className={btnGhost} aria-label={`Excluir página ${p.title}`}
                    onClick={() => onDelete(p)}>
                    <Trash2 className="h-4 w-4" aria-hidden /> Excluir
                  </button>
                </div>
              </article>
            ))}
          </div>
          <button type="button" className={`${btnGold} mt-5`} onClick={onGenerate}>
            <Sparkles className="h-5 w-5" aria-hidden /> Gerar outra página com IA
          </button>
        </>
      )}
    </div>
  );
}

/** A live acontece quarta, das 10h às 11h (horário do aparelho). */
function isLiveNow(from = new Date()): boolean {
  return from.getDay() === 3 && from.getHours() === 10;
}

/** Próxima quarta-feira às 10h (horário do aparelho), para a live semanal. */
function nextLiveDate(from = new Date()): Date {
  const d = new Date(from);
  d.setHours(10, 0, 0, 0);
  const add = (3 - d.getDay() + 7) % 7; // 3 = quarta
  d.setDate(d.getDate() + add);
  if (d.getTime() <= from.getTime()) d.setDate(d.getDate() + 7);
  return d;
}

function BastidoresView({ email, lang, reminderOn, onToggleReminder, onToast }: {
  email: string;
  lang: Lang;
  reminderOn: boolean;
  onToggleReminder: (on: boolean) => void;
  onToast: (msg: string) => void;
}) {
  const next = nextLiveDate();
  const fmt = (d: Date) =>
    d.toLocaleDateString(
      lang === "pt" ? "pt-BR" : lang === "es" ? "es" : lang === "it" ? "it-IT" : "en-US",
      { weekday: "long", day: "numeric", month: "long" },
    );
  const replays = [1, 2, 3].map((weeksAgo) => {
    const d = new Date(next);
    d.setDate(d.getDate() - 7 * weeksAgo);
    return d;
  });
  const replayTitles = {
    pt: [
      "Como escolher o tema que vende na sua cidade",
      "Pixel sem mistério: o que olhar nos números",
      "Do primeiro clique à primeira venda",
    ],
    es: [
      "Cómo elegir el tema que vende en tu ciudad",
      "Pixel sin misterio: qué mirar en los números",
      "Del primer clic a la primera venta",
    ],
    en: [
      "How to pick the theme that sells in your city",
      "Pixel without mystery: what to watch in the numbers",
      "From the first click to the first sale",
    ],
    it: [
      "Come scegliere il tema che vende nella tua città",
      "Pixel senza misteri: cosa guardare nei numeri",
      "Dal primo clic alla prima vendita",
    ],
  }[lang];
  return (
    <div className="mx-auto max-w-3xl">
      <SectionTitle title="Bastidores ao Vivo"
        sub="Toda quarta-feira, às 10h, a equipe Emerald mostra os bastidores, responde dúvidas e apresenta novidades." />
      <div className="overflow-hidden rounded-3xl text-white"
        style={{ background: "linear-gradient(120deg,#064e3b,#047857 55%,#0f766e)" }}>
        <div className="p-5 sm:p-7">
          <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold uppercase tracking-widest ${
            isLiveNow() ? "bg-red-600" : "bg-white/20"
          }`}>
            <Radio className="h-4 w-4" aria-hidden />
            {isLiveNow() ? "Ao vivo agora" : "Live semanal · quarta 10h"}
          </span>
          <p className="mt-3 text-2xl font-extrabold capitalize leading-tight">
            {isLiveNow() ? "Estamos ao vivo agora!" : `Próxima transmissão: ${fmt(next)}, às 10h`}
          </p>
          <p className="mt-1 text-emerald-50">
            Tema da semana: tirando seu mini app do papel — perguntas ao vivo no final.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" className={btnGold}
              onClick={() => onToast("Demonstração: a sala da live abre aqui na quarta, às 10h.")}>
              <PlayCircle className="h-5 w-5" aria-hidden /> Entrar na live (demonstração)
            </button>
            <button type="button" aria-pressed={reminderOn}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 font-bold text-white"
              onClick={() => onToggleReminder(!reminderOn)}>
              <Bell className="h-5 w-5" aria-hidden />
              {reminderOn ? "Lembrete por e-mail ligado ✓" : "Lembrar por e-mail"}
            </button>
          </div>
          <p className="mt-3 text-sm text-emerald-100">
            {reminderOn
              ? `Vamos te lembrar em ${email} antes de começar (demonstração).`
              : "Ative o lembrete e a gente te avisa por e-mail antes de começar."}
          </p>
        </div>
      </div>
      <h3 className="mb-3 mt-7 text-xl font-extrabold">Replays das últimas semanas</h3>
      <div className="space-y-2.5">
        {replays.map((d, i) => (
          <div key={d.toISOString()}
            className="flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--surface-alt)] text-[var(--accent)]">
              <PlayCircle className="h-6 w-6" aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-bold">{replayTitles[i]}</span>
              <span className="block text-sm capitalize text-[var(--dim)]">{fmt(d)} · replay (demonstração)</span>
            </span>
            <button type="button" className={btnGhost} aria-label={`Assistir replay: ${replayTitles[i]}`}
              onClick={() => onToast("Demonstração: o replay abre aqui.")}>
              Assistir
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function ComunidadeView({ go, onToast }: { go: (v: View) => void; onToast: (msg: string) => void }) {
  const links: Array<{ label: string; sub: string; view: View; icon: LucideIcon }> = [
    { label: "Bastidores ao Vivo", sub: "Live toda quarta, às 10h", view: "bastidores", icon: Radio },
    { label: "Treinamento rápido", sub: "Uma aula principal curtinha", view: "aulas", icon: PlayCircle },
    { label: "Guia Completo", sub: "Passo a passo com checklist", view: "guia", icon: BookOpen },
    { label: "Sua Opinião", sub: "Vote no que vem a seguir", view: "opiniao", icon: MessageCircle },
    { label: "Central de Ajuda", sub: "Respostas rápidas", view: "ajuda", icon: LifeBuoy },
    { label: "Minha Conta", sub: "Perfil, link público e domínio", view: "conta", icon: User },
  ];
  return (
    <div className="mx-auto max-w-3xl">
      <SectionTitle title="Comunidade"
        sub="Membros Emerald se ajudam, mostram resultados e tiram dúvidas juntos." />
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <MessagesSquare className="h-9 w-9 text-[var(--accent)]" aria-hidden />
          <p className="mt-2 text-lg font-extrabold">Grupo dos membros</p>
          <p className="mt-1 text-sm text-[var(--dim)]">
            Conversa diária, dúvidas e vitórias de quem já está vendendo com a Emerald.
          </p>
          <button type="button" className={`${btnPrimary} mt-3`}
            onClick={() => onToast("Demonstração: aqui você entra no grupo dos membros.")}>
            Entrar no grupo (demonstração)
          </button>
        </div>
        <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <Bell className="h-9 w-9 text-[var(--accent)]" aria-hidden />
          <p className="mt-2 text-lg font-extrabold">Canal de avisos</p>
          <p className="mt-1 text-sm text-[var(--dim)]">
            Só o importante: temas novos, lives e melhorias da plataforma. Sem spam.
          </p>
          <button type="button" className={`${btnGhost} mt-3`}
            onClick={() => onToast("Demonstração: aqui você segue o canal de avisos.")}>
            Seguir avisos (demonstração)
          </button>
        </div>
      </div>
      <h3 className="mb-3 mt-7 text-xl font-extrabold">Links úteis</h3>
      <div className="grid gap-2.5 sm:grid-cols-2">
        {links.map((l) => (
          <button key={l.label} type="button" onClick={() => go(l.view)}
            className="flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-left">
            <l.icon className="h-6 w-6 shrink-0 text-[var(--accent)]" aria-hidden />
            <span className="min-w-0 flex-1">
              <span className="block font-bold">{l.label}</span>
              <span className="block text-sm text-[var(--dim)]">{l.sub}</span>
            </span>
            <ChevronRight className="h-5 w-5 shrink-0 text-[var(--dim)]" aria-hidden />
          </button>
        ))}
      </div>
      <div className="mt-6 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <p className="font-extrabold">Regras rápidas da casa</p>
        <ul className="mt-2 space-y-1.5 text-sm text-[var(--dim)]">
          <li>• Respeito sempre: dúvida de iniciante é bem-vinda.</li>
          <li>• Nada de spam ou venda de cursos de terceiros no grupo.</li>
          <li>• Resultado se mostra com número e fonte — sem promessa milagrosa.</li>
        </ul>
      </div>
    </div>
  );
}

const HELP_ITEMS: Array<{ cat: string; q: string; a: string }> = [
  { cat: "Começando", q: "Por onde eu começo?", a: "Assista à aula principal do Treinamento rápido (menos de 1 minuto), escolha um tema no catálogo e deixe a IA montar. Você só aprova." },
  { cat: "Começando", q: "Preciso entender de tecnologia?", a: "Não. O fluxo foi feito para quem não entende: você escolhe o tema, a IA faz tudo e você confere cada etapa antes de publicar." },
  { cat: "Mini apps", q: "Posso trocar nome, cor e preço do meu mini app?", a: "Sim, no Editor. A IA já entrega tudo preenchido; troque só o que não combinar com você e publique de novo." },
  { cat: "Mini apps", q: "Como removo o selo “Feito com Emerald Agency”?", a: "No Editor, marque “Remover o selo” (R$ 15/mês; demonstração neste protótipo) ou veja a opção em Minha Conta, na hospedagem." },
  { cat: "Páginas e funil", q: "Onde ficam as páginas que eu gero?", a: "Em Minhas Páginas, com link, idioma, preço e status. Você pode copiar o link, abrir, voltar para rascunho ou excluir." },
  { cat: "Páginas e funil", q: "O que é upsell e downsell?", a: "Upsell é um produto extra oferecido logo depois da compra. Downsell é uma oferta menor para quem recusou. A IA sugere os dois no Funil de Upsells." },
  { cat: "Campanhas", q: "O que é o pixel?", a: "Um código que avisa o Meta e o Google quem visitou, quem chegou ao checkout e quem comprou. Na tela Campanha com IA, a IA cria e instala para você." },
  { cat: "Campanhas", q: "Quanto custa anunciar?", a: "Você define o orçamento diário — a IA sugere começar com R$ 30/dia. Nada gasta sem a sua aprovação." },
  { cat: "Conta e pagamentos", q: "Como recebo o dinheiro das vendas?", a: "O checkout é seu: cole seu link no Editor e na página. Você fica com 100% do valor, direto na sua conta." },
  { cat: "Conta e pagamentos", q: "Como troco meu nome de usuário e domínio?", a: "Em Minha Conta: nome de usuário do link público, domínio registrado, perfil, idioma da plataforma e senha, tudo num lugar só." },
  { cat: "Assinantes", q: "Onde vejo quem comprou meu mini app?", a: "Na tela Assinantes: contadores, busca, filtros e a lista de clientes de cada mini app, com mensagens automáticas configuráveis." },
  { cat: "Comunidade", q: "Quando é a live dos Bastidores?", a: "Toda quarta-feira, às 10h. Ative o lembrete por e-mail na tela Bastidores ao Vivo e assista aos replays quando quiser." },
];

function AjudaView({ go, onToast }: { go: (v: View) => void; onToast: (msg: string) => void }) {
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("Todas");
  const cats = ["Todas", ...Array.from(new Set(HELP_ITEMS.map((h) => h.cat)))];
  const filtered = HELP_ITEMS.filter((h) => {
    const q = query.trim().toLowerCase();
    return (cat === "Todas" || h.cat === cat) &&
      (!q || h.q.toLowerCase().includes(q) || h.a.toLowerCase().includes(q));
  });
  return (
    <div className="mx-auto max-w-3xl">
      <SectionTitle title="Ajuda"
        sub="Busque sua dúvida ou navegue por categoria. Quase tudo aqui é automático — a resposta costuma ser curta." />
      <label className="relative mb-4 block">
        <span className="sr-only">Buscar na ajuda</span>
        <Search className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--dim)]" aria-hidden />
        <input aria-label="Buscar na ajuda" className={`${inputCls} pl-10`}
          placeholder="Buscar… ex.: pixel, checkout, selo"
          value={query} onChange={(e) => setQuery(e.target.value)} />
      </label>
      <div className="mb-5 flex flex-wrap gap-2" aria-label="Categorias de ajuda">
        {cats.map((c) => (
          <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)}
            className={`rounded-full px-3.5 py-2 text-sm font-semibold ${cat === c ? "bg-[var(--accent-deep)] text-white dark:bg-[var(--accent)] dark:text-[var(--on-accent)]" : "border border-[var(--border)] bg-[var(--surface)]"}`}>
            {c}
          </button>
        ))}
      </div>
      {filtered.length === 0 ? (
        <p className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center text-[var(--dim)]">
          Nada encontrado para “{query}”. Tente outra palavra ou fale com a gente abaixo.
        </p>
      ) : (
        <div className="space-y-2">
          {filtered.map((h) => (
            <details key={h.q} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
              <summary className="cursor-pointer font-bold">
                {h.q}
                <span className="ml-2 rounded-full bg-[var(--surface-alt)] px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-[var(--dim)]">
                  {h.cat}
                </span>
              </summary>
              <p className="mt-2 text-sm text-[var(--dim)]">{h.a}</p>
            </details>
          ))}
        </div>
      )}
      <div className="mt-6 flex flex-wrap items-center gap-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <Mail className="h-8 w-8 shrink-0 text-[var(--accent)]" aria-hidden />
        <div className="min-w-0 flex-1">
          <p className="font-extrabold">Não achou? Fale com a gente</p>
          <p className="text-sm text-[var(--dim)]">Suporte em português, em dias úteis. Ou pergunte ao vivo na quarta, às 10h.</p>
        </div>
        <button type="button" className={btnGhost}
          onClick={() => onToast("Demonstração: aqui abre o canal de suporte.")}>
          Falar com o suporte
        </button>
        <button type="button" className={btnPrimary} onClick={() => go("bastidores")}>
          <Radio className="h-5 w-5" aria-hidden /> Bastidores ao Vivo
        </button>
      </div>
    </div>
  );
}

interface DemoSubscriber {
  name: string;
  email: string;
  app: string;
  status: "ativo" | "teste" | "cancelado";
  since: string;
  value: number;
}

/** Clientes de demonstração (sinalizados na tela) até as vendas reais entrarem. */
function demoSubscribers(appNames: string[]): DemoSubscriber[] {
  const names = [
    "Maria Clara", "João Pedro", "Ana Beatriz", "Carlos Eduardo", "Fernanda Lima",
    "Rafael Souza", "Juliana Costa", "Marcos Vinícius", "Patrícia Gomes", "Lucas Almeida",
    "Camila Rocha", "Bruno Ferreira", "Aline Martins", "Diego Santos",
  ];
  const statuses: DemoSubscriber["status"][] = [
    "ativo", "ativo", "teste", "ativo", "cancelado", "ativo", "ativo",
    "teste", "ativo", "ativo", "cancelado", "ativo", "teste", "ativo",
  ];
  return names.map((name, i) => ({
    name,
    email: `${name.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, ".")}@exemplo.com`,
    app: appNames[i % Math.max(appNames.length, 1)] ?? "Mini app Emerald",
    status: statuses[i] ?? "ativo",
    since: `${String((i % 27) + 1).padStart(2, "0")}/${String((i % 12) + 1).padStart(2, "0")}/2026`,
    value: [27, 37, 47][i % 3] ?? 27,
  }));
}

interface SubscriberSettings {
  welcomeOn: boolean;
  welcomeMsg: string;
  reminderOn: boolean;
  reminderMsg: string;
  winbackOn: boolean;
  winbackMsg: string;
  supportEmail: string;
}

function subSettingsDefault(lang: Lang): SubscriberSettings {
  const msgs = {
    pt: {
      welcomeMsg: "Bem-vindo(a)! Seu acesso já está liberado — toque no link e comece a Aula 1 hoje mesmo.",
      reminderMsg: "Sentimos sua falta! Que tal retomar de onde você parou? São só poucos minutos por dia.",
      winbackMsg: "Volte quando quiser: seu progresso continua guardado, do jeitinho que você deixou.",
    },
    es: {
      welcomeMsg: "¡Bienvenido(a)! Tu acceso ya está liberado: toca el enlace y empieza la Lección 1 hoy mismo.",
      reminderMsg: "¡Te extrañamos! ¿Qué tal retomar donde quedaste? Son solo pocos minutos por día.",
      winbackMsg: "Vuelve cuando quieras: tu progreso sigue guardado, tal como lo dejaste.",
    },
    en: {
      welcomeMsg: "Welcome! Your access is unlocked — tap the link and start Lesson 1 today.",
      reminderMsg: "We missed you! How about picking up where you left off? It is just a few minutes a day.",
      winbackMsg: "Come back whenever you want: your progress stays saved, just as you left it.",
    },
    it: {
      welcomeMsg: "Benvenuto! Il tuo accesso è sbloccato — tocca il link e inizia la Lezione 1 oggi stesso.",
      reminderMsg: "Ci sei mancato! Che ne dici di riprendere da dove hai lasciato? Sono solo pochi minuti al giorno.",
      winbackMsg: "Torna quando vuoi: i tuoi progressi restano salvati, proprio come li hai lasciati.",
    },
  }[lang];
  return {
    welcomeOn: true, reminderOn: true, winbackOn: false, supportEmail: "", ...msgs,
  };
}

function AssinantesView({ appNames, lang, settingsJson, onSaveSettings, onToast }: {
  appNames: string[];
  lang: Lang;
  settingsJson: string;
  onSaveSettings: (json: string) => void;
  onToast: (msg: string) => void;
}) {
  const [tab, setTab] = useState<"lista" | "ajustes">("lista");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"todos" | DemoSubscriber["status"]>("todos");
  const [appFilter, setAppFilter] = useState("todos");
  const subs = useMemo(() => demoSubscribers(appNames), [appNames]);
  const counts = {
    total: subs.length,
    ativos: subs.filter((s) => s.status === "ativo").length,
    teste: subs.filter((s) => s.status === "teste").length,
    cancelados: subs.filter((s) => s.status === "cancelado").length,
    receita: subs.filter((s) => s.status === "ativo").reduce((a, s) => a + s.value, 0),
  };
  const filtered = subs.filter((s) => {
    const q = query.trim().toLowerCase();
    return (statusFilter === "todos" || s.status === statusFilter) &&
      (appFilter === "todos" || s.app === appFilter) &&
      (!q || s.name.toLowerCase().includes(q) || s.email.includes(q));
  });

  const initialSettings = useMemo<SubscriberSettings>(() => {
    try {
      return { ...subSettingsDefault(lang), ...(JSON.parse(settingsJson || "{}") as Partial<SubscriberSettings>) };
    } catch {
      return subSettingsDefault(lang);
    }
  }, [settingsJson, lang]);
  const [cfg, setCfg] = useState<SubscriberSettings>(initialSettings);
  const setC = (patch: Partial<SubscriberSettings>) => setCfg((c) => ({ ...c, ...patch }));

  const statusBadge = (s: DemoSubscriber["status"]) => (
    <span className={`rounded-full px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide ${
      s === "ativo"
        ? "bg-[var(--accent)] text-[var(--on-accent)]"
        : s === "teste"
          ? "bg-[var(--gold-soft)] text-[#7a5c00] dark:text-[var(--gold)]"
          : "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300"
    }`}>
      {s === "ativo" ? "Ativo" : s === "teste" ? "Em teste" : "Cancelado"}
    </span>
  );

  return (
    <div>
      <SectionTitle title="Assinantes"
        sub="Quem comprou seus mini apps, em um lugar só — com mensagens automáticas trabalhando por você." />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <DemoBadge>Clientes de demonstração — suas vendas reais aparecem aqui</DemoBadge>
        <div className="ml-auto flex gap-2" role="tablist" aria-label="Assinantes">
          <button type="button" role="tab" aria-selected={tab === "lista"} onClick={() => setTab("lista")}
            className={`rounded-full px-4 py-2 font-bold ${tab === "lista" ? "bg-[var(--accent)] text-[var(--on-accent)]" : "border border-[var(--border)] bg-[var(--surface)]"}`}>
            Clientes
          </button>
          <button type="button" role="tab" aria-selected={tab === "ajustes"} onClick={() => setTab("ajustes")}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-bold ${tab === "ajustes" ? "bg-[var(--accent)] text-[var(--on-accent)]" : "border border-[var(--border)] bg-[var(--surface)]"}`}>
            <Settings className="h-4 w-4" aria-hidden /> Ajustes e mensagens automáticas
          </button>
        </div>
      </div>

      {tab === "lista" ? (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
            {[
              { n: String(counts.total), label: "clientes no total" },
              { n: String(counts.ativos), label: "assinantes ativos" },
              { n: String(counts.teste), label: "em período de teste" },
              { n: String(counts.cancelados), label: "cancelados" },
              { n: money(counts.receita), label: "receita mensal dos ativos" },
            ].map((c) => (
              <div key={c.label} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
                <span className="text-2xl font-extrabold tabular-nums text-[var(--accent-deep)] dark:text-[var(--accent)]">{c.n}</span>
                <span className="mt-1 block text-sm text-[var(--dim)]">{c.label}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <label className="relative block">
              <span className="sr-only">Buscar assinante</span>
              <Search className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--dim)]" aria-hidden />
              <input aria-label="Buscar assinante" className={`${inputCls} pl-10`}
                placeholder="Buscar por nome ou e-mail…"
                value={query} onChange={(e) => setQuery(e.target.value)} />
            </label>
            <div>
              <label className="sr-only" htmlFor="sub-status">Filtrar por status</label>
              <select id="sub-status" className={inputCls} value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}>
                <option value="todos">Todos os status</option>
                <option value="ativo">Ativos</option>
                <option value="teste">Em teste</option>
                <option value="cancelado">Cancelados</option>
              </select>
            </div>
            <div>
              <label className="sr-only" htmlFor="sub-app">Filtrar por mini app</label>
              <select id="sub-app" className={inputCls} value={appFilter}
                onChange={(e) => setAppFilter(e.target.value)}>
                <option value="todos">Todos os mini apps</option>
                {Array.from(new Set(subs.map((s) => s.app))).map((a) => (
                  <option key={a} value={a}>{a}</option>
                ))}
              </select>
            </div>
          </div>
          <p className="mt-3 text-sm font-semibold text-[var(--dim)]" role="status">
            Mostrando {filtered.length} de {counts.total} clientes
          </p>
          {filtered.length === 0 ? (
            <p className="mt-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center text-[var(--dim)]">
              Nenhum cliente com esse filtro. Limpe a busca para ver todos.
            </p>
          ) : (
            <div className="mt-3 overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)]">
              <div className="hidden grid-cols-[1.4fr_1.2fr_0.8fr_0.7fr_0.6fr] gap-3 border-b border-[var(--border)] bg-[var(--surface-alt)] px-4 py-3 text-xs font-extrabold uppercase tracking-wide text-[var(--dim)] md:grid">
                <span>Cliente</span><span>Mini app</span><span>Status</span><span>Desde</span><span>Valor</span>
              </div>
              <ul className="divide-y divide-[var(--border)]">
                {filtered.map((s) => (
                  <li key={s.email} className="grid gap-1 px-4 py-3 md:grid-cols-[1.4fr_1.2fr_0.8fr_0.7fr_0.6fr] md:items-center md:gap-3">
                    <span className="min-w-0">
                      <span className="block font-bold">{s.name}</span>
                      <span className="block truncate text-sm text-[var(--dim)]">{s.email}</span>
                    </span>
                    <span className="text-sm font-semibold">{s.app}</span>
                    <span>{statusBadge(s.status)}</span>
                    <span className="text-sm tabular-nums text-[var(--dim)]">{s.since}</span>
                    <span className="text-sm font-bold tabular-nums">{money(s.value)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      ) : (
        <div className="max-w-2xl space-y-4">
          <p className="text-sm text-[var(--dim)]">
            A IA já escreveu as mensagens. Ligue ou desligue cada uma e troque o texto só se quiser —
            o envio é automático (demonstração).
          </p>
          {([
            { key: "welcome", title: "Boas-vindas (logo após a compra)", on: cfg.welcomeOn, msg: cfg.welcomeMsg },
            { key: "reminder", title: "Lembrete de retorno (3 dias sem abrir)", on: cfg.reminderOn, msg: cfg.reminderMsg },
            { key: "winback", title: "Recuperação (assinatura cancelada)", on: cfg.winbackOn, msg: cfg.winbackMsg },
          ] as const).map((m) => (
            <div key={m.key} className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4">
              <label className="flex items-center justify-between gap-3">
                <span className="font-extrabold">{m.title}</span>
                <input type="checkbox" className="h-6 w-6 shrink-0" checked={m.on}
                  aria-label={`Ligar mensagem: ${m.title}`}
                  onChange={(e) => setC({ [`${m.key}On`]: e.target.checked } as Partial<SubscriberSettings>)} />
              </label>
              <label className="sr-only" htmlFor={`msg-${m.key}`}>Texto da mensagem: {m.title}</label>
              <textarea id={`msg-${m.key}`} className={`${inputCls} mt-3`} rows={2} maxLength={400}
                value={m.msg} disabled={!m.on}
                onChange={(e) => setC({ [`${m.key}Msg`]: e.target.value } as Partial<SubscriberSettings>)} />
            </div>
          ))}
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4">
            <label className={labelCls} htmlFor="sub-support">E-mail de suporte mostrado aos clientes</label>
            <input id="sub-support" className={inputCls} type="email" maxLength={120}
              placeholder="suporte@suamarca.com.br"
              value={cfg.supportEmail} onChange={(e) => setC({ supportEmail: e.target.value })} />
          </div>
          <button type="button" className={btnPrimary}
            onClick={() => { onSaveSettings(JSON.stringify(cfg)); onToast("Ajustes e mensagens automáticas salvos."); }}>
            <Check className="h-5 w-5" aria-hidden /> Salvar ajustes
          </button>
        </div>
      )}
    </div>
  );
}

/* ----- Editor expandido: seções internas já preenchidas pela IA ----- */

const EDITOR_SECTIONS = [
  { id: "inicio", label: "Tela inicial", icon: Home },
  { id: "modulos", label: "Seus módulos", icon: LayoutTemplate },
  { id: "aulas", label: "Aulas em vídeo", icon: PlayCircle },
  { id: "plano", label: "Plano semanal", icon: CalendarDays },
  { id: "artigos", label: "Artigos", icon: Newspaper },
  { id: "audios", label: "Áudios", icon: Headphones },
  { id: "quiz", label: "Quiz", icon: ClipboardList },
  { id: "ebook", label: "E-book", icon: BookOpen },
  { id: "loja", label: "Loja Premium", icon: Store },
  { id: "notificacoes", label: "Notificações", icon: Bell },
  { id: "todos", label: "Todos os apps", icon: Package },
  { id: "menu", label: "Menu e textos", icon: Menu },
  { id: "arquivos", label: "Meus arquivos", icon: Files },
] as const;

type EditorSectionId = (typeof EDITOR_SECTIONS)[number]["id"];

/** Conteúdo inicial de cada seção, gerado a partir do tema, no idioma. */
function editorSectionDefaults(theme: Theme, lang: Lang): Record<string, string> {
  const name = theme.names[lang];
  const lessons = MINI_LESSON_TITLES[lang].slice(0, Math.min(theme.lessons, MINI_LESSON_TITLES[lang].length));
  const c = {
    pt: {
      inicio: `Bem-vindo ao ${name}!\n${theme.taglines[lang]}\nBotão principal: Começar agora`,
      module: "Módulo", moduleNames: ["Fundamentos", "Na prática", "Aprofundando", "Avançado"],
      lesson: "Aula",
      plano: ["Segunda: aula nova + prática curta", "Terça: revisão do passo principal",
        "Quarta: desafio da semana", "Quinta: prática guiada", "Sexta: revisão e quiz",
        "Sábado: prática livre", "Domingo: descanso e planejamento"],
      artigos: [`Como começar em ${name} sem complicação`, "Os erros mais comuns de quem está começando",
        "Constância: poucos minutos por dia", "Perguntas frequentes dos alunos"],
      audios: ["Áudio de boas-vindas (2 min)", "Guia rápido do passo principal (5 min)",
        "Revisão da semana (4 min)", "Mensagem de motivação (1 min)"],
      quiz: ["Qual é o seu objetivo principal?", "Quanto tempo por dia você tem?",
        "Você já tentou algo parecido antes?", "Qual seu maior desafio hoje?"],
      ebook: `E-book: Guia completo de ${name}\nCapítulo 1 — Começando do jeito certo\nCapítulo 2 — O passo a passo\nCapítulo 3 — Mantendo o resultado`,
      loja: "Produtos premium da Emerald indicados dentro do app, com sua comissão em cada venda.",
      notificacoes: "Lembrete diário: Hora da sua prática de hoje!\nAula nova: Uma aula nova chegou para você.\nConquista: Parabéns, você concluiu mais uma etapa!",
      menu: "Início\nAulas\nQuiz\nProgresso\nLoja\nAjuda",
    },
    es: {
      inicio: `¡Bienvenido a ${name}!\n${theme.taglines[lang]}\nBotón principal: Empezar ahora`,
      module: "Módulo", moduleNames: ["Fundamentos", "En la práctica", "Profundizando", "Avanzado"],
      lesson: "Lección",
      plano: ["Lunes: lección nueva + práctica corta", "Martes: revisión del paso principal",
        "Miércoles: desafío de la semana", "Jueves: práctica guiada", "Viernes: revisión y quiz",
        "Sábado: práctica libre", "Domingo: descanso y planificación"],
      artigos: [`Cómo empezar en ${name} sin complicaciones`, "Los errores más comunes de quien está empezando",
        "Constancia: pocos minutos por día", "Preguntas frecuentes de los alumnos"],
      audios: ["Audio de bienvenida (2 min)", "Guía rápida del paso principal (5 min)",
        "Revisión de la semana (4 min)", "Mensaje de motivación (1 min)"],
      quiz: ["¿Cuál es tu objetivo principal?", "¿Cuánto tiempo por día tienes?",
        "¿Ya probaste algo parecido antes?", "¿Cuál es tu mayor desafío hoy?"],
      ebook: `E-book: Guía completa de ${name}\nCapítulo 1 — Empezando de la manera correcta\nCapítulo 2 — El paso a paso\nCapítulo 3 — Manteniendo el resultado`,
      loja: "Productos premium de Emerald recomendados dentro de la app, con tu comisión en cada venta.",
      notificacoes: "Recordatorio diario: ¡Hora de tu práctica de hoy!\nLección nueva: Una lección nueva llegó para ti.\nLogro: ¡Felicidades, completaste una etapa más!",
      menu: "Inicio\nLecciones\nQuiz\nProgreso\nTienda\nAyuda",
    },
    en: {
      inicio: `Welcome to ${name}!\n${theme.taglines[lang]}\nMain button: Start now`,
      module: "Module", moduleNames: ["Fundamentals", "In practice", "Going deeper", "Advanced"],
      lesson: "Lesson",
      plano: ["Monday: new lesson + short practice", "Tuesday: review the main step",
        "Wednesday: this week's challenge", "Thursday: guided practice", "Friday: review and quiz",
        "Saturday: free practice", "Sunday: rest and planning"],
      artigos: [`How to start ${name} with no complications`, "The most common beginner mistakes",
        "Consistency: a few minutes a day", "Students' frequently asked questions"],
      audios: ["Welcome audio (2 min)", "Main step quick guide (5 min)",
        "Week review (4 min)", "Motivation message (1 min)"],
      quiz: ["What is your main goal?", "How much time per day do you have?",
        "Have you tried something like this before?", "What is your biggest challenge today?"],
      ebook: `E-book: The complete ${name} guide\nChapter 1 — Starting the right way\nChapter 2 — The step-by-step\nChapter 3 — Keeping your results`,
      loja: "Emerald premium products recommended inside the app, with your commission on every sale.",
      notificacoes: "Daily reminder: Time for today's practice!\nNew lesson: A new lesson arrived for you.\nAchievement: Congratulations, you completed one more step!",
      menu: "Home\nLessons\nQuiz\nProgress\nStore\nHelp",
    },
    it: {
      inicio: `Benvenuto in ${name}!\n${theme.taglines[lang]}\nPulsante principale: Inizia ora`,
      module: "Modulo", moduleNames: ["Fondamenti", "Nella pratica", "Approfondimento", "Avanzato"],
      lesson: "Lezione",
      plano: ["Lunedì: nuova lezione + pratica breve", "Martedì: ripasso del passo principale",
        "Mercoledì: sfida della settimana", "Giovedì: pratica guidata", "Venerdì: ripasso e quiz",
        "Sabato: pratica libera", "Domenica: riposo e pianificazione"],
      artigos: [`Come iniziare ${name} senza complicazioni`, "Gli errori più comuni di chi inizia",
        "Costanza: pochi minuti al giorno", "Domande frequenti degli studenti"],
      audios: ["Audio di benvenuto (2 min)", "Guida rapida del passo principale (5 min)",
        "Ripasso della settimana (4 min)", "Messaggio di motivazione (1 min)"],
      quiz: ["Qual è il tuo obiettivo principale?", "Quanto tempo hai al giorno?",
        "Hai già provato qualcosa di simile prima?", "Qual è la tua sfida più grande oggi?"],
      ebook: `E-book: Guida completa di ${name}\nCapitolo 1 — Iniziare nel modo giusto\nCapitolo 2 — Il passo dopo passo\nCapitolo 3 — Mantenere il risultato`,
      loja: "Prodotti premium Emerald consigliati dentro l'app, con la tua commissione su ogni vendita.",
      notificacoes: "Promemoria giornaliero: È ora della tua pratica di oggi!\nNuova lezione: Una nuova lezione è arrivata per te.\nTraguardo: Congratulazioni, hai completato un'altra tappa!",
      menu: "Inizio\nLezioni\nQuiz\nProgressi\nNegozio\nAiuto",
    },
  }[lang];
  return {
    inicio: c.inicio,
    modulos: Array.from({ length: theme.modules }, (_, i) =>
      `${c.module} ${i + 1} — ${c.moduleNames[i % 4]}`).join("\n"),
    aulas: lessons.map((t, i) => `${c.lesson} ${i + 1} — ${t}`).join("\n"),
    plano: c.plano.join("\n"),
    artigos: c.artigos.join("\n"),
    audios: c.audios.join("\n"),
    quiz: c.quiz.join("\n"),
    ebook: c.ebook,
    loja: c.loja,
    notificacoes: c.notificacoes,
    menu: c.menu,
    arquivos: `capa-${theme.slug}.png\npagina-de-vendas-${theme.slug}.txt\nroteiro-vsl-${theme.slug}.txt`,
  };
}

function EditorSections({ theme, lang, savedJson, appsCount, onSave, onBulk, onToast }: {
  theme: Theme;
  lang: Lang;
  savedJson: string;
  appsCount: number;
  onSave: (json: string) => void;
  onBulk: (patch: { color?: string; price?: number; removeBadge?: boolean }) => void;
  onToast: (msg: string) => void;
}) {
  const [section, setSection] = useState<EditorSectionId>("inicio");
  const defaults = useMemo(() => editorSectionDefaults(theme, lang), [theme, lang]);
  const [texts, setTexts] = useState<Record<string, string>>(() => {
    try {
      return { ...defaults, ...(JSON.parse(savedJson || "{}") as Record<string, string>) };
    } catch {
      return defaults;
    }
  });
  const [bulkColor, setBulkColor] = useState(COLOR_PALETTE[0]!);
  const [bulkPrice, setBulkPrice] = useState(27);
  const [bulkBadge, setBulkBadge] = useState(false);
  const [newFile, setNewFile] = useState("");
  const [fileError, setFileError] = useState("");

  const saveTexts = (next: Record<string, string>) => {
    setTexts(next);
    onSave(JSON.stringify(next));
  };
  const active = EDITOR_SECTIONS.find((s) => s.id === section) ?? EDITOR_SECTIONS[0]!;

  return (
    <div className="mt-8">
      <h3 className="text-xl font-extrabold">Dentro do seu mini app</h3>
      <p className="mt-1 text-sm text-[var(--dim)]">
        Todas as seções já vêm preenchidas pela IA. Edite só se quiser — ou nem abra, está tudo pronto.
      </p>
      <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Seções do editor">
        {EDITOR_SECTIONS.map((s) => (
          <button key={s.id} type="button" role="tab" aria-selected={section === s.id}
            onClick={() => setSection(s.id)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-bold ${
              section === s.id
                ? "bg-[var(--accent)] text-[var(--on-accent)]"
                : "border border-[var(--border)] bg-[var(--surface)]"
            }`}>
            <s.icon className="h-4 w-4" aria-hidden /> {s.label}
          </button>
        ))}
      </div>

      <div className="mt-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <p className="flex items-center gap-2 text-lg font-extrabold">
          <active.icon className="h-6 w-6 text-[var(--accent)]" aria-hidden /> {active.label}
          <DemoBadge>Preenchido pela IA</DemoBadge>
        </p>

        {section === "todos" ? (
          <div className="mt-4 max-w-xl space-y-4">
            <p className="text-sm text-[var(--dim)]">
              Ajustes em massa: aplique de uma vez em todos os seus {appsCount} mini app{appsCount === 1 ? "" : "s"} salvos.
            </p>
            <div>
              <span className={labelCls}>Cor principal de todos</span>
              <div className="flex flex-wrap gap-2">
                {COLOR_PALETTE.map((c) => (
                  <button key={c} type="button" aria-label={`Cor em massa ${c}`} aria-pressed={bulkColor === c}
                    onClick={() => setBulkColor(c)}
                    className={`h-10 w-10 rounded-full border-2 ${bulkColor === c ? "border-[var(--gold)] ring-2 ring-[var(--gold)]" : "border-white shadow"}`}
                    style={{ background: c }} />
                ))}
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelCls} htmlFor="bulk-price">Preço de todos (R$)</label>
                <input id="bulk-price" {...FIELDS.bulkUpdateApps.price} className={inputCls}
                  value={bulkPrice} onChange={(e) => setBulkPrice(Number(e.target.value) || 27)} />
              </div>
              <label className="flex items-end gap-3 pb-1">
                <input type="checkbox" className="h-5 w-5" checked={bulkBadge}
                  onChange={(e) => setBulkBadge(e.target.checked)} />
                <span className="font-semibold">Remover o selo de todos</span>
              </label>
            </div>
            <button type="button" className={btnPrimary} disabled={appsCount === 0}
              onClick={() => onBulk({ color: bulkColor, price: bulkPrice, removeBadge: bulkBadge })}>
              <Check className="h-5 w-5" aria-hidden />
              {appsCount === 0 ? "Salve um mini app primeiro" : `Aplicar em ${appsCount} mini app${appsCount === 1 ? "" : "s"}`}
            </button>
          </div>
        ) : section === "arquivos" ? (
          <div className="mt-4 max-w-xl">
            <ul className="space-y-2">
              {(texts.arquivos ?? "").split("\n").filter(Boolean).map((f) => (
                <li key={f} className="flex flex-wrap items-center gap-3 rounded-2xl border border-[var(--border)] p-3">
                  <Files className="h-5 w-5 shrink-0 text-[var(--accent)]" aria-hidden />
                  <span className="min-w-0 flex-1 basis-40 break-all font-mono text-sm">{f}</span>
                  <button type="button" className={btnGhost} aria-label={`Baixar arquivo ${f}`}
                    onClick={() => onToast(`Demonstração: ${f} seria baixado aqui.`)}>
                    <Download className="h-4 w-4" aria-hidden /> Baixar
                  </button>
                  <button type="button" className={btnGhost} aria-label={`Excluir arquivo ${f}`}
                    onClick={() => {
                      saveTexts({
                        ...texts,
                        arquivos: (texts.arquivos ?? "").split("\n").filter((x) => x && x !== f).join("\n"),
                      });
                      onToast("Arquivo removido da lista.");
                    }}>
                    <Trash2 className="h-4 w-4" aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap gap-2">
              <label className="sr-only" htmlFor="new-file">Nome do novo arquivo</label>
              <input id="new-file" className={`${inputCls} max-w-xs`} maxLength={80}
                placeholder="Ex.: bonus-semana-1.pdf"
                value={newFile} onChange={(e) => { setNewFile(e.target.value); setFileError(""); }} />
              <button type="button" className={btnGhost}
                onClick={() => {
                  const name = newFile.trim();
                  if (!name) { setFileError("Escreva o nome do arquivo para adicionar."); return; }
                  saveTexts({ ...texts, arquivos: `${texts.arquivos ? `${texts.arquivos}\n` : ""}${name}` });
                  setNewFile("");
                  onToast("Arquivo adicionado (demonstração de envio).");
                }}>
                Adicionar arquivo
              </button>
            </div>
            {fileError && <p className="mt-2 text-sm font-semibold text-red-600 dark:text-red-400" role="alert">{fileError}</p>}
          </div>
        ) : (
          <div className="mt-4 max-w-2xl">
            <label className="sr-only" htmlFor={`section-${section}`}>Conteúdo da seção {active.label}</label>
            <textarea id={`section-${section}`} className={inputCls} rows={7} maxLength={4000}
              value={texts[section] ?? ""}
              onChange={(e) => setTexts({ ...texts, [section]: e.target.value })} />
            <p className="mt-2 text-xs text-[var(--dim)]">Uma linha por item. A IA já preencheu — troque só o que quiser.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" className={btnPrimary}
                onClick={() => { onSave(JSON.stringify(texts)); onToast(`Seção “${active.label}” salva.`); }}>
                <Check className="h-5 w-5" aria-hidden /> Salvar seção
              </button>
              <button type="button" className={btnGhost}
                onClick={() => {
                  const next = { ...texts, [section]: defaults[section] ?? "" };
                  saveTexts(next);
                  onToast("Seção restaurada para o texto da IA.");
                }}>
                <RotateCcw className="h-4 w-4" aria-hidden /> Restaurar texto da IA
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function App() {
  const queryClient = useQueryClient();
  const state = useQuery({ queryKey: ["state"], queryFn: () => api.getState({}) });
  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["state"] });

  const [view, setView] = useState<View>("dashboard");
  const [toast, setToast] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [previewTheme, setPreviewTheme] = useState<Theme | null>(null);

  // Idioma da plataforma: o globinho PT/ES/EN manda em tudo (interface,
  // catálogo, capas, prévia, editor, página, guia, ajuda, treinamento e
  // áudio das aulas), sem recarregar. A escolha fica salva na conta e
  // também neste aparelho, para já abrir no idioma certo ao atualizar.
  const [platformLang, setPlatformLang] = useState<Lang>(() => {
    try {
      const saved = window.localStorage.getItem("emerald-lang");
      return saved === "es" || saved === "en" || saved === "it" || saved === "pt" ? saved : "pt";
    } catch {
      return "pt";
    }
  });
  uiLang = platformLang;
  useUiTranslator(platformLang);

  // Catálogo (idioma do conteúdo; acompanha o da plataforma)
  const [lang, setLang] = useState<Lang>(platformLang);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>("Todas");

  // Editor
  const [form, setForm] = useState<EditorForm | null>(null);
  const [editorAi, setEditorAi] = useState(false);
  const [publishedLink, setPublishedLink] = useState("");

  // Página de vendas
  const [pageTheme, setPageTheme] = useState("poder-da-oracao");
  const [pageLang, setPageLang] = useState<Lang>(platformLang);
  const [pagePrice, setPagePrice] = useState(27);
  const [pageCheckout, setPageCheckout] = useState("");
  const [pageGenerated, setPageGenerated] = useState(false);
  const [pageAi, setPageAi] = useState(false);
  const [vslShown, setVslShown] = useState(false);

  // Funil
  const [funnel, setFunnel] = useState<FunnelState | null>(null);
  const [funnelAi, setFunnelAi] = useState(false);
  const [funnelSummary, setFunnelSummary] = useState(false);

  // Criativos / materiais
  const [creativeLang, setCreativeLang] = useState<Lang>(platformLang);
  const [creativeSearch, setCreativeSearch] = useState("");
  const [creativeCat, setCreativeCat] = useState("Todas");
  const [creativeLimit, setCreativeLimit] = useState(12);
  const [materialLang, setMaterialLang] = useState<Lang>(platformLang);
  const [materialSearch, setMaterialSearch] = useState("");

  // Campanha
  const [campTheme, setCampTheme] = useState("poder-da-oracao");
  const [camp, setCamp] = useState({
    metaConnected: false, googleConnected: false, pixelCreated: false,
    pixelInstalled: false, eventsChecked: false, budget: 30,
    audience: {
      pt: "Mulheres e homens, 25–54, Brasil — interesse no tema",
      es: "Mujeres y hombres, 25–54, Brasil — interés en el tema",
      en: "Women and men, 25–54, Brazil — interested in the theme",
      it: "Donne e uomini, 25–54, Brasile — interessati al tema",
    }[platformLang],
    placements: ["Feed do Instagram", "Reels", "Feed do Facebook"],
    keywords: "", approved: false,
  });
  const [campAi, setCampAi] = useState(false);

  // Agentes / premium
  const [idea, setIdea] = useState("");
  const [ideaName, setIdeaName] = useState("");
  const [ideaCat, setIdeaCat] = useState<string>(CATEGORIES[0]);
  const [agentsAi, setAgentsAi] = useState(false);
  const [affiliated, setAffiliated] = useState<string[]>([]);
  const [openTrainingLesson, setOpenTrainingLesson] = useState<string | null>(null);

  const customThemes: Theme[] = useMemo(
    () => (state.data?.customThemes ?? []).map((t) => ({
      slug: t.slug, category: t.category, icon: "sparkles", colorA: t.colorA, colorB: t.colorB,
      price: 27, names: { pt: t.name, es: t.name, en: t.name, it: t.name },
      taglines: { pt: t.tagline, es: t.tagline, en: t.tagline, it: t.tagline },
      modules: 3, lessons: 9, custom: true,
    })),
    [state.data],
  );
  const allThemes = useMemo(() => [...THEMES, ...customThemes], [customThemes]);
  const themeBySlug = (slug: string) => allThemes.find((t) => t.slug === slug) ?? THEMES[0]!;
  const counts = {
    themes: allThemes.length,
    versions: allThemes.length * 4,
    creatives: allThemes.length * 4 * 2,
    materials: allThemes.length * 4 * 3,
  };
  const apps = state.data?.apps ?? [];
  const lessonsDone = state.data?.lessonsDone ?? [];
  // Só contam as aulas do treinamento resumido atual (1 principal + 4 opcionais).
  const trainingDone = lessonsDone.filter((id) =>
    TRAINING_LESSONS.some((l) => l.id === id),
  );
  const principalDone = trainingDone.includes("treino-principal");

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 4200);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    if (funnel || !state.data) return;
    try {
      const parsed = JSON.parse(state.data.funnel) as FunnelState;
      if (parsed && parsed.principal) { setFunnel(parsed); return; }
    } catch { /* funil novo */ }
    setFunnel(autoFunnel(THEMES[0]!, THEMES, platformLang));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.data, funnel]);

  const saveAppMut = useMutation({
    mutationFn: (args: EditorForm & { status: "rascunho" | "publicado" }) =>
      api.saveApp({ ...args }),
    onSuccess: (res, args) => {
      invalidate();
      if (args.status === "publicado") {
        setPublishedLink(res.app.link);
        setToast("Mini app publicado! Seu link já está pronto abaixo.");
      } else {
        setToast("Rascunho salvo. Você pode continuar quando quiser.");
      }
      setForm(formFromApp(res.app));
    },
    onError: () => setToast("Não consegui salvar agora. Confira os campos e tente de novo."),
  });
  const deleteAppMut = useMutation({
    mutationFn: (id: number) => api.deleteApp({ id }),
    onSuccess: () => { invalidate(); setToast("Mini app excluído."); },
    onError: () => setToast("Não consegui excluir agora."),
  });
  const lessonMut = useMutation({
    mutationFn: (args: { lessonId: string; done: boolean }) => api.toggleLesson(args),
    onSuccess: invalidate,
    onError: () => setToast("Não consegui salvar seu progresso agora."),
  });
  const funnelMut = useMutation({
    mutationFn: (data: string) => api.saveFunnel({ data }),
    onSuccess: invalidate,
    onError: () => setToast("Não consegui salvar o funil agora."),
  });
  const addThemeMut = useMutation({
    mutationFn: (args: { name: string; category: string; tagline: string; colorA: string; colorB: string }) =>
      api.addCustomTheme(args),
    onSuccess: () => {
      invalidate();
      setToast("Tema novo criado pelos agentes e já está no catálogo!");
      setView("catalogo");
    },
    onError: () => setToast("Não consegui criar o tema agora. Tente de novo."),
  });
  const deleteThemeMut = useMutation({
    mutationFn: (slug: string) => api.deleteCustomTheme({ slug }),
    onSuccess: () => { invalidate(); setToast("Tema removido do catálogo."); },
    onError: () => setToast("Não consegui remover o tema agora."),
  });

  const accountMut = useMutation({
    mutationFn: (args: { patch: AccountPatch; msg: string }) =>
      api.updateAccount(args.patch),
    onSuccess: (_res, args) => { invalidate(); setToast(args.msg); },
    onError: (e) =>
      setToast(e instanceof Error ? e.message : "Não consegui salvar agora. Tente de novo."),
  });

  const AUDIENCE_DEFAULTS: Record<Lang, string> = {
    pt: "Mulheres e homens, 25–54, Brasil — interesse no tema",
    es: "Mujeres y hombres, 25–54, Brasil — interés en el tema",
    en: "Women and men, 25–54, Brazil — interested in the theme",
    it: "Donne e uomini, 25–54, Brasile — interessati al tema",
  };
  /** Troca o idioma de tudo, na hora, e salva a escolha. */
  const changeLang = (next: Lang, save = true) => {
    setPlatformLang(next);
    setLang(next);
    setPageLang(next);
    setCreativeLang(next);
    setMaterialLang(next);
    setCamp((c) =>
      Object.values(AUDIENCE_DEFAULTS).includes(c.audience)
        ? { ...c, audience: AUDIENCE_DEFAULTS[next] }
        : c,
    );
    try {
      window.localStorage.setItem("emerald-lang", next);
    } catch { /* aparelho sem armazenamento: a conta guarda */ }
    if (save) {
      accountMut.mutate({
        patch: { platformLang: next },
        msg: {
          pt: "Idioma da plataforma: Português.",
          es: "Idioma de la plataforma: Español.",
          en: "Platform language: English.",
          it: "Lingua della piattaforma: Italiano.",
        }[next],
      });
    }
  };
  // Ao carregar, o idioma salvo na conta manda (mantém ao atualizar).
  const accountLang = state.data?.account.platformLang;
  const syncedLangRef = useRef<Lang | null>(null);
  useEffect(() => {
    if (!accountLang || syncedLangRef.current === accountLang) return;
    syncedLangRef.current = accountLang;
    if (accountLang !== platformLang) changeLang(accountLang, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accountLang]);

  const [loggedOut, setLoggedOut] = useState(false);
  const [premiumProduct, setPremiumProduct] = useState<string | null>(null);
  const [premiumTab, setPremiumTab] = useState("pagina");

  const pollMut = useMutation({
    mutationFn: (args: { option: string; comment: string }) => api.savePollVote(args),
    onSuccess: () => { invalidate(); setToast("Opinião registrada. Obrigado por ajudar a Emerald a melhorar!"); },
    onError: () => setToast("Não consegui registrar seu voto agora. Tente de novo."),
  });
  const savePageMut = useMutation({
    mutationFn: (args: { title: string; themeSlug: string; lang: Lang; price: number }) =>
      api.savePage({ ...args, status: "publicada" }),
    onSuccess: invalidate,
    onError: () => setToast("A página foi gerada, mas não consegui guardar em Minhas Páginas."),
  });
  const pageStatusMut = useMutation({
    mutationFn: (page: GenPage) =>
      api.updatePageStatus({
        id: page.id,
        status: page.status === "publicada" ? "rascunho" : "publicada",
      }),
    onSuccess: (_res, page) => {
      invalidate();
      setToast(page.status === "publicada" ? "Página voltou para rascunho." : "Página publicada!");
    },
    onError: () => setToast("Não consegui mudar o status agora."),
  });
  const deletePageMut = useMutation({
    mutationFn: (id: number) => api.deletePage({ id }),
    onSuccess: () => { invalidate(); setToast("Página excluída."); },
    onError: () => setToast("Não consegui excluir a página agora."),
  });
  const guideMut = useMutation({
    mutationFn: (args: { stepId: string; done: boolean }) => api.toggleGuideStep(args),
    onSuccess: invalidate,
    onError: () => setToast("Não consegui salvar seu progresso do guia agora."),
  });
  const settingMut = useMutation({
    mutationFn: (args: { key: string; value: string }) => api.saveSetting(args),
    onSuccess: invalidate,
    onError: () => setToast("Não consegui salvar esse ajuste agora."),
  });
  const bulkMut = useMutation({
    mutationFn: (patch: { color?: string; price?: number; removeBadge?: boolean }) =>
      api.bulkUpdateApps(patch),
    onSuccess: (res) => {
      invalidate();
      setToast(`Ajustes aplicados em ${res.updated} mini app${res.updated === 1 ? "" : "s"}.`);
    },
    onError: () => setToast("Não consegui aplicar os ajustes em massa agora."),
  });

  const prevViewRef = useRef<View>("dashboard");
  const go = (v: View) => {
    if (v !== "privacidade" && v !== "termos") prevViewRef.current = v;
    setView(v);
    setMenuOpen(false);
    window.scrollTo({ top: 0 });
  };

  const openEditor = (theme: Theme, existing?: MyApp) => {
    setForm(existing ? formFromApp(existing) : aiPrefill(theme, allThemes, platformLang));
    setPublishedLink(existing?.status === "publicado" ? existing.link : "");
    go("editor");
  };

  const copyText = async (text: string, msg: string) => {
    try { await navigator.clipboard.writeText(text); setToast(msg); }
    catch { setToast(text); }
  };

  const downloadText = (filename: string, content: string) => {
    const url = URL.createObjectURL(new Blob([content], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
    setToast("Arquivo baixado.");
  };

  // ---------- Dashboard ----------
  const steps5: Array<{ title: string; sub: string; view: View; done: boolean }> = [
    { title: "Assista à aula principal", sub: "Menos de 1 minuto: você escolhe, a IA faz, você aprova", view: "aulas", done: principalDone },
    { title: "Escolha seu mini app", sub: `${counts.themes} temas prontos em 4 idiomas`, view: "catalogo", done: apps.length > 0 },
    { title: "A IA coloca sua marca", sub: "Nome, cor e textos já preenchidos", view: "editor", done: apps.length > 0 },
    { title: "Publique e pegue seu link", sub: "Um clique e está no ar", view: "meusapps", done: apps.some((a) => a.status === "publicado") },
    { title: "Anuncie com a IA", sub: "Pixel e campanha montados para você aprovar", view: "campanha", done: camp.approved },
  ];

  const dashboard = (
    <div>
      <div className="overflow-hidden rounded-3xl text-white" style={{ background: "linear-gradient(120deg,#064e3b,#047857 55%,#0f766e)" }}>
        <div className="p-5 sm:p-7">
          <p className="text-sm font-semibold text-emerald-100">Bem-vindo à Emerald Agency</p>
          <h2 className="mt-1 text-3xl font-extrabold tracking-tight">Você escolhe o tema.<br />A IA faz o resto.</h2>
          <p className="mt-2 max-w-xl text-emerald-50">
            Mini aplicativos prontos para vender com a sua marca: a IA personaliza, gera a página,
            monta o funil, cria o pixel e prepara a campanha. Você só aprova.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button type="button" className={btnGold} onClick={() => go("catalogo")}>
              <Wand2 className="h-5 w-5" aria-hidden /> Escolher meu mini app
            </button>
            <span className="rounded-full bg-white/15 px-3 py-1.5 text-sm font-bold">
              Nível Raiz · Nível 2 de 3
            </span>
          </div>
          <div className="mt-4 max-w-md">
            <div className="flex justify-between text-xs font-semibold text-emerald-100">
              <span>Raiz</span><span>Próximo: Copas (Nível 3)</span>
            </div>
            <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-white/20" role="progressbar" aria-valuenow={62} aria-valuemin={0} aria-valuemax={100} aria-label="Progresso do nível Raiz">
              <div className="h-full rounded-full bg-[var(--gold)]" style={{ width: "62%" }} />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { n: counts.versions, label: `versões de mini apps (${counts.themes} temas × 4 idiomas)`, view: "catalogo" as View },
          { n: counts.creatives, label: "criativos prontos para anunciar", view: "criativos" as View },
          { n: counts.materials, label: "materiais extras (capas e entregáveis)", view: "materiais" as View },
          { n: TOTAL_TRAINING, label: `aulas curtas de treinamento (${trainingDone.length} concluídas)`, view: "aulas" as View },
        ].map((c) => (
          <button key={c.label} type="button" onClick={() => go(c.view)}
            className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-left">
            <span className="text-3xl font-extrabold tabular-nums text-[var(--accent-deep)] dark:text-[var(--accent)]">{c.n}</span>
            <span className="mt-1 block text-sm text-[var(--dim)]">{c.label}</span>
          </button>
        ))}
      </div>

      <h3 className="mb-3 mt-7 text-xl font-extrabold">Comece por aqui — 5 passos</h3>
      <ol className="space-y-2.5">
        {steps5.map((s, i) => (
          <li key={s.title}>
            <button type="button" onClick={() => go(s.view)}
              className="flex w-full items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-left">
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-extrabold ${s.done ? "bg-[var(--accent)] text-white" : "bg-[var(--gold-soft)] text-[#7a5c00] dark:text-[var(--gold)]"}`}>
                {s.done ? <Check className="h-5 w-5" aria-hidden /> : i + 1}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-bold">{s.title}</span>
                <span className="block text-sm text-[var(--dim)]">{s.sub}</span>
              </span>
              <ChevronRight className="h-5 w-5 shrink-0 text-[var(--dim)]" aria-hidden />
            </button>
          </li>
        ))}
      </ol>

      <h3 className="mb-3 mt-7 text-xl font-extrabold">Atalhos rápidos</h3>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {NAV.slice(1, 13).map((item) => (
          <button key={item.view} type="button" onClick={() => go(item.view)}
            className="flex flex-col items-start gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-left font-semibold">
            <item.icon className="h-6 w-6 text-[var(--accent)]" aria-hidden />
            {item.label}
          </button>
        ))}
      </div>

      {apps.length > 0 && (
        <>
          <h3 className="mb-3 mt-7 text-xl font-extrabold">Seus mini apps recentes</h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {apps.slice(0, 3).map((a) => (
              <div key={a.id} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
                <p className="font-bold">{a.name}</p>
                <p className="text-sm text-[var(--dim)]">{a.status === "publicado" ? a.link : "Rascunho salvo"}</p>
                <button type="button" className={`${btnGhost} mt-3`} onClick={() => openEditor(themeBySlug(a.themeSlug), a)}>
                  Continuar editando
                </button>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );

  // ---------- Catálogo ----------
  const filteredThemes = allThemes.filter((t) => {
    const q = search.trim().toLowerCase();
    const matchQ = !q || Object.values(t.names).some((n) => n.toLowerCase().includes(q)) || t.category.toLowerCase().includes(q);
    const matchC = category === "Todas" || t.category === category;
    return matchQ && matchC;
  });

  const catalogo = (
    <div>
      <SectionTitle title="Emerald Mini Apps"
        sub={`${counts.themes} temas × 4 idiomas = ${counts.versions} versões prontas. Escolha um tema e a IA faz o resto: sua marca, página, funil e campanha.`} />
      <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Idioma do catálogo">
        {LANGS.map((l) => (
          <button key={l.id} type="button" role="tab" aria-selected={lang === l.id}
            onClick={() => setLang(l.id)}
            className={`rounded-full px-4 py-2 font-bold ${lang === l.id ? "bg-[var(--accent)] text-[var(--on-accent)]" : "border border-[var(--border)] bg-[var(--surface)]"}`}>
            {l.label}
          </button>
        ))}
      </div>
      <label className="relative mb-4 block">
        <span className="sr-only">Buscar tema</span>
        <Search className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--dim)]" aria-hidden />
        <input aria-label="Buscar tema" className={`${inputCls} pl-10`} placeholder="Buscar tema… ex.: oração, pilates, receitas"
          value={search} onChange={(e) => setSearch(e.target.value)} />
      </label>
      <div className="mb-5 flex flex-wrap gap-2" aria-label="Categorias">
        {["Todas", ...CATEGORIES].map((c) => (
          <button key={c} type="button" onClick={() => setCategory(c)} aria-pressed={category === c}
            className={`rounded-full px-3.5 py-2 text-sm font-semibold ${category === c ? "bg-[var(--accent-deep)] text-white dark:bg-[var(--accent)] dark:text-[var(--on-accent)]" : "border border-[var(--border)] bg-[var(--surface)]"}`}>
            {c === "Todas" ? "Todas" : CATEGORY_LABELS[c]?.[lang] ?? c}
          </button>
        ))}
      </div>
      {filteredThemes.length === 0 ? (
        <p className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center text-[var(--dim)]">
          Nenhum tema encontrado. Tente outra palavra ou peça aos agentes para criarem esse tema.
          <button type="button" className={`${btnPrimary} mx-auto mt-4 flex`} onClick={() => go("agentes")}>
            <Sparkles className="h-5 w-5" aria-hidden /> Criar tema novo com os agentes
          </button>
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredThemes.map((t) => (
            <article key={t.slug} className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)]">
              <Cover theme={t} lang={lang} />
              <div className="p-4">
                <p className="font-extrabold">{t.names[lang]}</p>
                <p className="mt-0.5 text-sm text-[var(--dim)]">
                  {t.taglines[lang]}
                </p>
                <p className="mt-2 text-sm font-semibold" data-no-translate>
                  {lang === "es"
                    ? `${t.modules} módulos · ${t.lessons} lecciones · precio sugerido ${money(t.price)}`
                    : lang === "en"
                      ? `${t.modules} modules · ${t.lessons} lessons · suggested price ${money(t.price)}`
                      : lang === "it"
                        ? `${t.modules} moduli · ${t.lessons} lezioni · prezzo consigliato ${money(t.price)}`
                        : `${t.modules} módulos · ${t.lessons} aulas · preço sugerido ${money(t.price)}`}
                </p>
                <div className="mt-3 flex gap-2">
                  <button type="button" className={`${btnGhost} flex-1`} onClick={() => setPreviewTheme(t)}
                    aria-label={`Prévia de ${t.names[lang]}`}>
                    <Eye className="h-5 w-5" aria-hidden /> Prévia
                  </button>
                  <button type="button" className={`${btnPrimary} flex-1`} onClick={() => openEditor(t)}
                    aria-label={`Personalizar ${t.names[lang]} com IA`}>
                    <Wand2 className="h-5 w-5" aria-hidden /> Personalizar
                  </button>
                </div>
                {t.custom && (
                  <button type="button" className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-red-600"
                    onClick={() => deleteThemeMut.mutate(t.slug)} aria-label={`Remover tema ${t.names[lang]}`}>
                    <Trash2 className="h-4 w-4" aria-hidden /> Remover tema
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );

  // ---------- Editor ----------
  const editorTheme = form ? themeBySlug(form.themeSlug) : THEMES[0]!;
  const setF = (patch: Partial<EditorForm>) => setForm((f) => (f ? { ...f, ...patch } : f));

  const phonePreview = form && (
    <div className="mx-auto w-full max-w-[320px] overflow-hidden rounded-[2rem] border-4 border-[#12241c] bg-white shadow-xl dark:border-black">
      <Cover theme={editorTheme} lang={platformLang} compact
        title={form.name || "Seu mini app"} subtitle={form.brandName || "Sua marca"}
        colorA={form.color} badgeText={form.logoInitials || "EA"} />
      {form.bannerText && (
        <p className="bg-[var(--gold-soft)] px-4 py-2.5 text-center text-sm font-bold text-[#7a5c00]">{form.bannerText}</p>
      )}
      <div className="space-y-3 p-4 text-[#12241c]">
        <p className="text-sm font-semibold">{form.subtitle}</p>
        <button type="button" onClick={() => setPreviewTheme(editorTheme)}
          aria-label={`Abrir a Aula 1 de ${editorTheme.names[platformLang]} para testar`}
          className="block w-full rounded-2xl bg-[#eaf3ec] p-3 text-left">
          <p className="text-xs font-bold uppercase tracking-wide text-[#047857]">Aula de hoje · toque para abrir e testar</p>
          <p className="font-bold">
            {platformLang === "es" ? "Lección 1" : platformLang === "en" ? "Lesson 1" : platformLang === "it" ? "Lezione 1" : "Aula 1"} — {MINI_LESSON_TITLES[platformLang][0]}
          </p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-white">
            <div className="h-full w-1/4 rounded-full" style={{ background: form.color }} />
          </div>
          <p className="mt-1 text-xs text-[#5b6f64]">Seu progresso: 25%</p>
        </button>
        {[
          platformLang === "en" ? "Module 1 — Fundamentals" : platformLang === "it" ? "Modulo 1 — Fondamenti" : platformLang === "es" ? "Módulo 1 — Fundamentos" : "Módulo 1 — Fundamentos",
          platformLang === "es" ? "Módulo 2 — En la práctica" : platformLang === "en" ? "Module 2 — In practice" : platformLang === "it" ? "Modulo 2 — Nella pratica" : "Módulo 2 — Na prática",
          platformLang === "en" ? "Profile quiz" : platformLang === "it" ? "Quiz del profilo" : "Quiz de perfil",
        ].map((m) => (
          <button key={m} type="button" onClick={() => setPreviewTheme(editorTheme)}
            aria-label={`Abrir ${m} de ${editorTheme.names[platformLang]} para testar`}
            className="flex w-full items-center justify-between rounded-2xl border border-[#dce8df] px-3 py-2.5 text-left">
            <span className="text-sm font-semibold">{m}</span>
            <ChevronRight className="h-4 w-4 text-[#5b6f64]" aria-hidden />
          </button>
        ))}
        <button type="button" className="w-full rounded-xl py-3 font-extrabold text-white" style={{ background: form.color }}
          onClick={() => setToast("Demonstração: aqui o cliente entra no mini app dele.")}>
          Começar agora · {money(form.price)}
        </button>
        {!form.removeBadge && (
          <p className="text-center text-[11px] font-semibold text-[#5b6f64]">Feito com Emerald Agency</p>
        )}
      </div>
    </div>
  );

  const editor = !form ? (
    <div>
      <SectionTitle title="Editor — sua marca no mini app"
        sub="Escolha um tema no catálogo e a IA já entrega tudo preenchido: nome, cor, preço e textos. Você só aprova ou troca o que quiser." />
      <button type="button" className={btnPrimary} onClick={() => go("catalogo")}>
        <Wand2 className="h-5 w-5" aria-hidden /> Escolher um tema para a IA montar
      </button>
      {apps.length > 0 && (
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {apps.map((a) => (
            <button key={a.id} type="button" onClick={() => openEditor(themeBySlug(a.themeSlug), a)}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-left">
              <span className="font-bold">{a.name}</span>
              <span className="block text-sm text-[var(--dim)]">{a.status === "publicado" ? a.link : "Rascunho"} · toque para editar</span>
            </button>
          ))}
        </div>
      )}
    </div>
  ) : (
    <div>
      <SectionTitle title={`Editor: ${editorTheme.names[platformLang]}`}
        sub="A IA já preencheu tudo para você. Confira na prévia do celular, troque o que quiser e publique." />
      <div className="mb-4 flex flex-wrap gap-2">
        <button type="button" className={btnGold} onClick={() => setEditorAi(true)}>
          <Sparkles className="h-5 w-5" aria-hidden /> Fazer por mim com IA
        </button>
        <DemoBadge>Publicação e link são demonstração neste protótipo</DemoBadge>
      </div>
      {editorAi && (
        <div className="mb-4">
          <AiRun title="Os agentes estão montando seu mini app…"
            steps={[
              "Estrategista definiu preço e oferta",
              "Copywriter escreveu nome, subtítulo e descrição",
              "Diretor de Criativo escolheu cor e logo",
              "Gestor de Campanhas preparou pixel e links de upsell",
              "Revisor conferiu tudo",
            ]}
            onDone={() => {
              setForm((f) => f ? {
                ...aiPrefill(editorTheme, allThemes, platformLang),
                id: f.id,
                brandName: f.brandName || BRAND_DEFAULT[platformLang],
                pixelId: f.pixelId || `DEMO-${Math.floor(100000000000000 + Math.random() * 899999999999999)}`,
                checkoutUrl: f.checkoutUrl || "https://checkout.exemplo.com/seu-produto",
                upsellUrl: f.upsellUrl || "https://checkout.exemplo.com/upsell",
                downsellUrl: f.downsellUrl || "https://checkout.exemplo.com/downsell",
              } : f);
              setEditorAi(false);
              setToast("Pronto! A IA preencheu tudo. Confira e publique.");
            }} />
        </div>
      )}
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className={labelCls} htmlFor="f-name">Nome do app</label>
              <input id="f-name" {...FIELDS.saveApp.name} className={inputCls} value={form.name} onChange={(e) => setF({ name: e.target.value, logoInitials: initials(e.target.value) })} /></div>
            <div><label className={labelCls} htmlFor="f-brand">Sua marca (nome da sua empresa)</label>
              <input id="f-brand" {...FIELDS.saveApp.brandName} className={inputCls} value={form.brandName} onChange={(e) => setF({ brandName: e.target.value })} /></div>
          </div>
          <div><label className={labelCls} htmlFor="f-sub">Subtítulo</label>
            <input id="f-sub" {...FIELDS.saveApp.subtitle} className={inputCls} value={form.subtitle} onChange={(e) => setF({ subtitle: e.target.value })} /></div>
          <div><label className={labelCls} htmlFor="f-desc">Descrição</label>
            <textarea id="f-desc" {...FIELDS.saveApp.description} className={inputCls} rows={3} value={form.description} onChange={(e) => setF({ description: e.target.value })} /></div>
          <div>
            <span className={labelCls}>Cor principal</span>
            <div className="flex flex-wrap gap-2">
              {COLOR_PALETTE.map((c) => (
                <button key={c} type="button" aria-label={`Cor ${c}`} aria-pressed={form.color === c}
                  onClick={() => setF({ color: c })}
                  className={`h-10 w-10 rounded-full border-2 ${form.color === c ? "border-[var(--gold)] ring-2 ring-[var(--gold)]" : "border-white shadow"}`}
                  style={{ background: c }} />
              ))}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div><label className={labelCls} htmlFor="f-logo">Logo (iniciais)</label>
              <input id="f-logo" {...FIELDS.saveApp.logoInitials} className={inputCls} value={form.logoInitials} onChange={(e) => setF({ logoInitials: e.target.value.toUpperCase() })} /></div>
            <div><label className={labelCls} htmlFor="f-price">Preço (R$)</label>
              <input id="f-price" {...FIELDS.saveApp.price} className={inputCls} value={form.price}
                onChange={(e) => setF({ price: Number(e.target.value) || 27 })} /></div>
            <div><label className={labelCls} htmlFor="f-pixel">Pixel do Meta</label>
              <input id="f-pixel" {...FIELDS.saveApp.pixelId} className={inputCls} value={form.pixelId} placeholder="A IA cria para você na campanha"
                onChange={(e) => setF({ pixelId: e.target.value })} /></div>
          </div>
          <div><label className={labelCls} htmlFor="f-banner">Banner de boas-vindas</label>
            <input id="f-banner" {...FIELDS.saveApp.bannerText} className={inputCls} value={form.bannerText} onChange={(e) => setF({ bannerText: e.target.value })} /></div>
          <div><label className={labelCls} htmlFor="f-checkout">Link do seu checkout (onde você recebe)</label>
            <input id="f-checkout" {...FIELDS.saveApp.checkoutUrl} className={inputCls} value={form.checkoutUrl} placeholder="https://…"
              onChange={(e) => setF({ checkoutUrl: e.target.value })} /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className={labelCls} htmlFor="f-uptext">Texto do upsell (oferta extra)</label>
              <input id="f-uptext" {...FIELDS.saveApp.upsellText} className={inputCls} value={form.upsellText} onChange={(e) => setF({ upsellText: e.target.value })} /></div>
            <div><label className={labelCls} htmlFor="f-upurl">Link do upsell</label>
              <input id="f-upurl" {...FIELDS.saveApp.upsellUrl} className={inputCls} value={form.upsellUrl} placeholder="https://…"
                onChange={(e) => setF({ upsellUrl: e.target.value })} /></div>
            <div><label className={labelCls} htmlFor="f-downtext">Texto do downsell (oferta menor)</label>
              <input id="f-downtext" {...FIELDS.saveApp.downsellText} className={inputCls} value={form.downsellText} onChange={(e) => setF({ downsellText: e.target.value })} /></div>
            <div><label className={labelCls} htmlFor="f-downurl">Link do downsell</label>
              <input id="f-downurl" {...FIELDS.saveApp.downsellUrl} className={inputCls} value={form.downsellUrl} placeholder="https://…"
                onChange={(e) => setF({ downsellUrl: e.target.value })} /></div>
          </div>
          <div><label className={labelCls} htmlFor="f-bonus">Bônus</label>
            <input id="f-bonus" {...FIELDS.saveApp.bonusText} className={inputCls} value={form.bonusText} onChange={(e) => setF({ bonusText: e.target.value })} /></div>
          <div><label className={labelCls} htmlFor="f-aff">Link de afiliado (se tiver)</label>
            <input id="f-aff" {...FIELDS.saveApp.affiliateUrl} className={inputCls} value={form.affiliateUrl} placeholder="https://…"
              onChange={(e) => setF({ affiliateUrl: e.target.value })} /></div>
          <label className="flex items-start gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
            <input type="checkbox" className="mt-1 h-5 w-5" checked={form.removeBadge}
              onChange={(e) => setF({ removeBadge: e.target.checked })} />
            <span>
              <span className="font-bold">Remover o selo “Feito com Emerald Agency”</span>
              <span className="block text-sm text-[var(--dim)]">R$ 15/mês (demonstração — nada é cobrado neste protótipo).</span>
            </span>
          </label>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={btnGhost} onClick={() => setPreviewTheme(editorTheme)}>
              <Eye className="h-5 w-5" aria-hidden /> Pré-visualizar
            </button>
            <button type="button" className={btnGhost} disabled={saveAppMut.isPending || !form.name.trim()}
              onClick={() => saveAppMut.mutate({ ...form, status: "rascunho" })}>
              Salvar rascunho
            </button>
            <button type="button" className={btnPrimary} disabled={saveAppMut.isPending || !form.name.trim()}
              onClick={() => saveAppMut.mutate({ ...form, status: "publicado" })}>
              <CheckCircle2 className="h-5 w-5" aria-hidden /> Publicar app
            </button>
          </div>
          {publishedLink && (
            <div className="rounded-2xl border border-[var(--accent)] bg-[var(--surface-alt)] p-4">
              <p className="font-bold">Seu mini app está no ar (demonstração)</p>
              <p className="mt-1 break-all font-mono text-sm">{publishedLink}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" className={btnGhost} onClick={() => copyText(publishedLink, "Link copiado!")}>
                  <Copy className="h-5 w-5" aria-hidden /> Copiar link
                </button>
                <button type="button" className={btnPrimary} onClick={() => { setPageTheme(form.themeSlug); setPagePrice(form.price); go("pagina"); }}>
                  Próximo passo: gerar página de vendas
                </button>
              </div>
            </div>
          )}
        </form>
        <div>
          <p className="mb-3 text-center text-sm font-bold text-[var(--dim)]">Prévia ao vivo no celular</p>
          {phonePreview}
        </div>
      </div>
      <EditorSections
        key={`${editorTheme.slug}-${platformLang}`}
        theme={editorTheme}
        lang={platformLang}
        savedJson={state.data?.settings[platformLang === "pt" ? `editor:${editorTheme.slug}` : `editor:${editorTheme.slug}:${platformLang}`] ?? ""}
        appsCount={apps.length}
        onSave={(json) => settingMut.mutate({ key: platformLang === "pt" ? `editor:${editorTheme.slug}` : `editor:${editorTheme.slug}:${platformLang}`, value: json })}
        onBulk={(patch) => bulkMut.mutate(patch)}
        onToast={setToast}
      />
    </div>
  );

  // ---------- Página de vendas ----------
  const pageThemeObj = themeBySlug(pageTheme);
  const copy = SALES_COPY[pageLang];
  const pageName = pageThemeObj.names[pageLang];

  const pagina = (
    <div>
      <SectionTitle title="Gerar Página de Vendas"
        sub="Um clique e a IA escreve a página inteira do seu mini app: chamada, benefícios, bônus, garantia e perguntas frequentes." />
      <div className="grid gap-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div><label className={labelCls} htmlFor="p-theme">Mini app</label>
          <select id="p-theme" className={inputCls} value={pageTheme} onChange={(e) => { setPageTheme(e.target.value); setPageGenerated(false); }}>
            {allThemes.map((t) => <option key={t.slug} value={t.slug}>{t.names[platformLang]}</option>)}
          </select></div>
        <div><label className={labelCls} htmlFor="p-lang">Idioma</label>
          <select id="p-lang" className={inputCls} value={pageLang} onChange={(e) => { setPageLang(e.target.value as Lang); setPageGenerated(false); }}>
            {LANGS.map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}
          </select></div>
        <div><label className={labelCls} htmlFor="p-price">Preço (R$)</label>
          <input id="p-price" {...FIELDS.savePage.price} className={inputCls} value={pagePrice}
            onChange={(e) => setPagePrice(Number(e.target.value) || 27)} /></div>
        <div><label className={labelCls} htmlFor="p-checkout">Link do checkout</label>
          <input id="p-checkout" className={inputCls} value={pageCheckout} placeholder="https://…"
            onChange={(e) => setPageCheckout(e.target.value)} /></div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className={btnGold} onClick={() => { setPageAi(true); setVslShown(false); }}>
          <Sparkles className="h-5 w-5" aria-hidden /> Gerar página com IA (1 clique)
        </button>
        {pageGenerated && (
          <button type="button" className={btnGhost} onClick={() => setVslShown((v) => !v)}>
            <Video className="h-5 w-5" aria-hidden /> Gerar VSL (roteiro do vídeo)
          </button>
        )}
        <DemoBadge>Botão de compra e pixel são demonstração</DemoBadge>
      </div>
      {pageAi && (
        <div className="mt-4">
          <AiRun title="Os agentes estão escrevendo sua página…"
            steps={["Estrategista definiu a oferta", "Copywriter escreveu a chamada e os benefícios", "Página de Vendas montou o layout", "Gestor de Campanhas instalou o pixel (demonstração)", "Revisor conferiu promessas e garantia"]}
            onDone={() => {
              setPageAi(false);
              setPageGenerated(true);
              savePageMut.mutate({ title: pageName, themeSlug: pageTheme, lang: pageLang, price: pagePrice });
              setToast("Página gerada e guardada em Minhas Páginas! Confira abaixo.");
            }} />
        </div>
      )}
      {pageGenerated && (
        <div className="mt-6 overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)]">
          <Cover theme={pageThemeObj} lang={pageLang} large />
          <div className="mx-auto max-w-2xl p-5 sm:p-8">
            <h3 className="text-3xl font-extrabold leading-tight tracking-tight">{copy.headline(pageName)}</h3>
            <p className="mt-3 text-[var(--dim)]">{copy.sub}</p>
            <ul className="mt-5 space-y-2">
              {copy.benefits.map((b) => (
                <li key={b} className="flex gap-2"><CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--accent)]" aria-hidden />{b}</li>
              ))}
            </ul>
            <h4 className="mt-7 text-xl font-extrabold">{pageLang === "pt" ? "O que você recebe" : pageLang === "es" ? "Lo que recibes" : pageLang === "it" ? "Cosa ricevi" : "What you get"}</h4>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {copy.receives.map((r) => <li key={r}>{r} ({pageThemeObj.modules} {pageLang === "en" ? "modules" : pageLang === "it" ? "moduli" : "módulos"} · {pageThemeObj.lessons} {pageLang === "en" ? "lessons" : pageLang === "es" ? "lecciones" : pageLang === "it" ? "lezioni" : "aulas"})</li>)}
            </ul>
            <h4 className="mt-7 text-xl font-extrabold">{pageLang === "pt" ? "Para quem é" : pageLang === "es" ? "Para quién es" : pageLang === "it" ? "Per chi è" : "Who it is for"}</h4>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {copy.forWho.map((r) => <li key={r}>{r}</li>)}
            </ul>
            <p className="mt-6 rounded-2xl bg-[var(--gold-soft)] p-4 font-semibold">{copy.bonus}</p>
            <div className="mt-6 text-center">
              <p className="text-sm font-semibold text-[var(--dim)]">{copy.access}</p>
              <p className="text-4xl font-extrabold tabular-nums">{money(pagePrice)}</p>
              <button type="button" className={`${btnGold} mt-3 w-full py-4 text-lg sm:w-auto sm:px-10`}
                onClick={() => setToast(pageCheckout ? `Demonstração: aqui abriria seu checkout (${pageCheckout}).` : "Demonstração: cole o link do seu checkout acima para ligar este botão.")}>
                {copy.cta}
              </button>
              <p className="mt-3 text-sm text-[var(--dim)]">{copy.guarantee}</p>
              <p className="mt-1 text-xs text-[var(--dim)]" data-no-translate>
                {pageLang === "es"
                  ? "Pixel de Meta instalado en esta página (demostración) · Hecho con Emerald Agency"
                  : pageLang === "en"
                    ? "Meta pixel installed on this page (demo) · Made with Emerald Agency"
                    : pageLang === "it"
                      ? "Pixel Meta installato in questa pagina (demo) · Creato con Emerald Agency"
                      : "Pixel do Meta instalado nesta página (demonstração) · Feito com Emerald Agency"}
              </p>
            </div>
            <h4 className="mt-8 text-xl font-extrabold">{pageLang === "pt" ? "Perguntas frequentes" : pageLang === "es" ? "Preguntas frecuentes" : pageLang === "it" ? "Domande frequenti" : "FAQ"}</h4>
            <div className="mt-3 space-y-2">
              {copy.faq.map(([q, a]) => (
                <details key={q} className="rounded-2xl border border-[var(--border)] p-4">
                  <summary className="cursor-pointer font-bold">{q}</summary>
                  <p className="mt-2 text-sm text-[var(--dim)]">{a}</p>
                </details>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              <button type="button" className={btnPrimary} onClick={() => { setCampTheme(pageTheme); go("campanha"); }}>
                Próximo passo: anunciar com a IA
              </button>
              <button type="button" className={btnGhost}
                onClick={() => downloadText(`pagina-${pageTheme}-${pageLang}.txt`,
                  `${copy.headline(pageName)}\n\n${copy.sub}\n\n${copy.benefits.join("\n")}\n\n${pageLang === "es" ? "Precio" : pageLang === "en" ? "Price" : pageLang === "it" ? "Prezzo" : "Preço"}: ${money(pagePrice)}\n${copy.guarantee}\nCheckout: ${pageCheckout || (pageLang === "es" ? "(pega tu enlace)" : pageLang === "en" ? "(paste your link)" : pageLang === "it" ? "(incolla il tuo link)" : "(cole seu link)")}`)}>
                <Download className="h-5 w-5" aria-hidden /> Baixar texto da página
              </button>
            </div>
          </div>
        </div>
      )}
      {vslShown && pageGenerated && (
        <div className="mt-5 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <h3 className="flex items-center gap-2 text-xl font-extrabold"><Clapperboard className="h-6 w-6 text-[var(--accent)]" aria-hidden /> Roteiro da VSL — {pageName}</h3>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm" data-no-translate>
            {(pageLang === "es" ? [
              ["0–15s · Gancho", "“Si ya probaste de todo y nada funcionó, presta atención a los próximos 2 minutos.”"],
              ["15–45s · Problema", "describe el dolor de quien busca el tema, en lenguaje simple, hablando de “tú”."],
              ["45–90s · Solución", `presenta ${pageName} abriendo en el celular: módulos, lecciones cortas y quiz de perfil.`],
              ["90–120s · Lo que recibes", `${copy.receives.join("; ")}.`],
              ["120–150s · Bono y garantía", `${copy.bonus} ${copy.guarantee}`],
              ["150–180s · Llamada", `“Toca el botón de abajo y empieza hoy por ${money(pagePrice)}.”`],
            ] : pageLang === "it" ? [
              ["0–15s · Gancio", "“Se hai già provato di tutto e nulla ha funzionato, presta attenzione ai prossimi 2 minuti.”"],
              ["15–45s · Problema", "descrivi il dolore di chi cerca questo tema, in linguaggio semplice, dando del “tu”."],
              ["45–90s · Soluzione", `presenta ${pageName} che si apre sul cellulare: moduli, lezioni brevi e quiz del profilo.`],
              ["90–120s · Cosa ricevi", `${copy.receives.join("; ")}.`],
              ["120–150s · Bonus e garanzia", `${copy.bonus} ${copy.guarantee}`],
              ["150–180s · Chiamata", `“Tocca il pulsante qui sotto e inizia oggi per ${money(pagePrice)}.”`],
            ] : pageLang === "en" ? [
              ["0–15s · Hook", "“If you have tried everything and nothing worked, pay attention to the next 2 minutes.”"],
              ["15–45s · Problem", "describe the pain of people looking for this theme, in simple words, speaking to “you”."],
              ["45–90s · Solution", `introduce ${pageName} opening on the phone: modules, short lessons and a profile quiz.`],
              ["90–120s · What you get", `${copy.receives.join("; ")}.`],
              ["120–150s · Bonus and guarantee", `${copy.bonus} ${copy.guarantee}`],
              ["150–180s · Call to action", `“Tap the button below and start today for ${money(pagePrice)}.”`],
            ] : [
              ["0–15s · Gancho", "“Se você já tentou de tudo e nada funcionou, presta atenção nos próximos 2 minutos.”"],
              ["15–45s · Problema", "descreva a dor de quem procura o tema, em linguagem simples, falando “você”."],
              ["45–90s · Solução", `apresente o ${pageName} abrindo no celular: módulos, aulas curtas e quiz de perfil.`],
              ["90–120s · O que recebe", `${copy.receives.join("; ")}.`],
              ["120–150s · Bônus e garantia", `${copy.bonus} ${copy.guarantee}`],
              ["150–180s · Chamada", `“Toque no botão abaixo e comece hoje por ${money(pagePrice)}.”`],
            ]).map(([head, body]) => (
              <li key={head}><strong>{head}:</strong> {body}</li>
            ))}
          </ol>
          <button type="button" className={`${btnGhost} mt-4`}
            onClick={() => downloadText(`roteiro-vsl-${pageTheme}.txt`,
              pageLang === "es"
                ? `Guion de la VSL — ${pageName}\n\nGancho, problema, solución, lo que recibes, bono/garantía y llamada por ${money(pagePrice)}.`
                : pageLang === "en"
                  ? `VSL script — ${pageName}\n\nHook, problem, solution, what you get, bonus/guarantee and call to action for ${money(pagePrice)}.`
                  : pageLang === "it"
                    ? `Copione VSL — ${pageName}\n\nGancio, problema, soluzione, cosa ricevi, bonus/garanzia e chiamata per ${money(pagePrice)}.`
                    : `Roteiro VSL — ${pageName}\n\nGancho, problema, solução, o que recebe, bônus/garantia e chamada para ${money(pagePrice)}.`)}>
            <Download className="h-5 w-5" aria-hidden /> Baixar roteiro
          </button>
        </div>
      )}
    </div>
  );

  // ---------- Funil ----------
  const funnelStages: Array<{ key: keyof Omit<FunnelState, "obrigado">; title: string; sub: string }> = [
    { key: "principal", title: "Produto principal", sub: "O mini app que a pessoa compra primeiro" },
    { key: "upsell1", title: "Upsell 1", sub: "Oferta extra logo depois da compra" },
    { key: "upsell2", title: "Upsell 2", sub: "Segunda oferta para quem aceitou a primeira" },
    { key: "downsell1", title: "Downsell 1", sub: "Oferta menor para quem recusou o upsell" },
    { key: "downsell2", title: "Downsell 2", sub: "Última oferta antes de finalizar" },
  ];

  const funil = (
    <div>
      <SectionTitle title="Funil de Upsells"
        sub="Depois que a pessoa compra, o funil oferece produtos que combinam. A IA monta tudo automaticamente — você só aprova ou troca." />
      <div className="mb-4 flex flex-wrap gap-2">
        <button type="button" className={btnGold} onClick={() => setFunnelAi(true)}>
          <Sparkles className="h-5 w-5" aria-hidden /> Montar funil automático com IA
        </button>
        <DemoBadge>Funil de demonstração neste protótipo</DemoBadge>
      </div>
      {funnelAi && (
        <div className="mb-4">
          <AiRun title="Os agentes estão montando seu funil…"
            steps={["Estrategista escolheu os produtos que combinam", "Copywriter escreveu as ofertas", "Página de Vendas ligou cada etapa", "Revisor conferiu preços e links"]}
            onDone={() => {
              const f = autoFunnel(themeBySlug(funnel?.principal.themeSlug ?? "poder-da-oracao"), allThemes, platformLang);
              setFunnel(f);
              funnelMut.mutate(JSON.stringify(f));
              setFunnelAi(false);
              setFunnelSummary(true);
              setToast("Funil montado e salvo!");
            }} />
        </div>
      )}
      {funnel && (
        <>
          <div className="space-y-3">
            {funnelStages.map((stage, i) => {
              const value = funnel[stage.key];
              const t = themeBySlug(value.themeSlug);
              return (
                <div key={stage.key}>
                  <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white"
                        style={{ background: `linear-gradient(135deg, ${t.colorA}, ${t.colorB})` }}>
                        <ThemeIcon name={t.icon} className="h-6 w-6" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-extrabold">{stage.title}: {t.names[platformLang]}</p>
                        <p className="text-sm text-[var(--dim)]">{stage.sub}</p>
                      </div>
                      <span className="text-xl font-extrabold tabular-nums">{money(value.price)}</span>
                    </div>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className={labelCls} htmlFor={`funil-${stage.key}`}>Tema do {stage.title.toLowerCase()}</label>
                        <select id={`funil-${stage.key}`} className={inputCls} value={value.themeSlug}
                          onChange={(e) => setFunnel({ ...funnel, [stage.key]: { ...value, themeSlug: e.target.value } })}>
                          {allThemes.map((th) => <option key={th.slug} value={th.slug}>{th.names[platformLang]}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className={labelCls} htmlFor={`funil-preco-${stage.key}`}>Preço do {stage.title.toLowerCase()} (R$)</label>
                        <input id={`funil-preco-${stage.key}`} className={inputCls} type="number" value={value.price}
                          onChange={(e) => setFunnel({ ...funnel, [stage.key]: { ...value, price: Number(e.target.value) || 27 } })} />
                      </div>
                    </div>
                  </div>
                  {i < funnelStages.length - 1 && (
                    <p className="py-1 text-center text-lg font-bold text-[var(--accent)]" aria-hidden>↓</p>
                  )}
                </div>
              );
            })}
            <p className="py-1 text-center text-lg font-bold text-[var(--accent)]" aria-hidden>↓</p>
            <div className="rounded-3xl border border-[var(--gold)] bg-[var(--gold-soft)] p-4">
              <p className="font-extrabold">Página de obrigado</p>
              <label className={labelCls} htmlFor="funil-obrigado">Mensagem para quem comprou</label>
              <textarea id="funil-obrigado" className={inputCls} rows={2} value={funnel.obrigado}
                onChange={(e) => setFunnel({ ...funnel, obrigado: e.target.value })} />
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <button type="button" className={btnPrimary}
              onClick={() => { funnelMut.mutate(JSON.stringify(funnel)); setFunnelSummary(true); setToast("Funil gerado e salvo!"); }}>
              <CheckCircle2 className="h-5 w-5" aria-hidden /> Gerar Funil
            </button>
            <button type="button" className={btnGhost} onClick={() => go("campanha")}>
              Próximo passo: campanha com IA
            </button>
          </div>
          {funnelSummary && (
            <div className="mt-5 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5">
              <h3 className="text-xl font-extrabold">Resumo do seu funil</h3>
              <ul className="mt-3 space-y-1.5 text-sm">
                {funnelStages.map((s) => (
                  <li key={s.key} className="flex justify-between gap-3">
                    <span>{s.title}: <strong>{themeBySlug(funnel[s.key].themeSlug).names[platformLang]}</strong></span>
                    <span className="tabular-nums font-bold">{money(funnel[s.key].price)}</span>
                  </li>
                ))}
                <li className="flex justify-between gap-3 border-t border-[var(--border)] pt-2">
                  <span>Se a pessoa aceitar tudo, o pedido pode chegar a</span>
                  <span className="tabular-nums font-extrabold text-[var(--accent-deep)] dark:text-[var(--accent)]">
                    {money(funnel.principal.price + funnel.upsell1.price + funnel.upsell2.price)}
                  </span>
                </li>
              </ul>
              <p className="mt-3 text-sm text-[var(--dim)]">
                Sem promessa de ganho: o funil só aumenta a chance de a pessoa levar mais de um produto.
                O resultado depende do seu anúncio e do seu público.
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );

  // ---------- Criativos ----------
  const creativeList = allThemes
    .filter((t) => (creativeCat === "Todas" || t.category === creativeCat) &&
      (!creativeSearch.trim() || Object.values(t.names).some((n) => n.toLowerCase().includes(creativeSearch.trim().toLowerCase()))))
    .flatMap((t) => [0, 1].map((v) => ({ theme: t, variant: v, ...creativeFor(t, creativeLang, v) })));

  const criativos = (
    <div>
      <SectionTitle title="Criativos prontos"
        sub={`${counts.creatives} criativos (${counts.themes} temas × 4 idiomas × 2 versões). A IA já marcou os melhores para você começar.`} />
      <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Idioma dos criativos">
        {LANGS.map((l) => (
          <button key={l.id} type="button" role="tab" aria-selected={creativeLang === l.id}
            onClick={() => setCreativeLang(l.id)}
            className={`rounded-full px-4 py-2 font-bold ${creativeLang === l.id ? "bg-[var(--accent)] text-[var(--on-accent)]" : "border border-[var(--border)] bg-[var(--surface)]"}`}>
            {l.label}
          </button>
        ))}
      </div>
      <div className="mb-5 grid gap-3 sm:grid-cols-2">
        <input aria-label="Buscar criativo por tema" className={inputCls} placeholder="Buscar por tema…"
          value={creativeSearch} onChange={(e) => setCreativeSearch(e.target.value)} />
        <select aria-label="Categoria dos criativos" className={inputCls} value={creativeCat}
          onChange={(e) => setCreativeCat(e.target.value)}>
          <option value="Todas">Todas as categorias</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABELS[c]?.[creativeLang] ?? c}</option>)}
        </select>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {creativeList.slice(0, creativeLimit).map((c) => (
          <article key={`${c.theme.slug}-${c.variant}`} className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)]">
            <Cover theme={c.theme} lang={creativeLang} compact />
            {/* Selos em fluxo abaixo da capa: nunca por cima do título. */}
            <div className="flex flex-wrap gap-2 px-4 pt-3">
              {c.variant === 0 && (
                <span className="rounded-full bg-[var(--gold)] px-2.5 py-1 text-[11px] font-extrabold text-[#3a2c00]">
                  Selecionado pela IA
                </span>
              )}
              <span className="rounded-full bg-[var(--accent-deep)] px-2.5 py-1 text-[11px] font-extrabold text-white">
                {creativeLang === "pt" ? "Saiba mais" : creativeLang === "es" ? "Más información" : creativeLang === "it" ? "Scopri di più" : "Learn More"} →
              </span>
            </div>
            <div className="space-y-2 p-4 pt-2.5 text-sm">
              <p><strong>Texto principal:</strong> {c.primary}</p>
              <p><strong>Título:</strong> {c.headline}</p>
              <p><strong>Roteiro do vídeo:</strong> {c.script}</p>
              <div className="flex gap-2 pt-1">
                <button type="button" className={`${btnGhost} flex-1`}
                  aria-label={`Copiar criativo de ${c.theme.names[creativeLang]} versão ${c.variant + 1}`}
                  onClick={() => copyText(
                    creativeLang === "es"
                      ? `${c.primary}\n\nTítulo: ${c.headline}\nBotón: Más información\nGuion: ${c.script}`
                      : creativeLang === "en"
                        ? `${c.primary}\n\nHeadline: ${c.headline}\nButton: Learn More\nScript: ${c.script}`
                        : creativeLang === "it"
                          ? `${c.primary}\n\nTitolo: ${c.headline}\nPulsante: Scopri di più\nCopione: ${c.script}`
                          : `${c.primary}\n\nTítulo: ${c.headline}\nBotão: Saiba mais\nRoteiro: ${c.script}`,
                    "Criativo copiado!")}>
                  <Copy className="h-4 w-4" aria-hidden /> Copiar
                </button>
                <button type="button" className={`${btnPrimary} flex-1`}
                  aria-label={`Anunciar ${c.theme.names[creativeLang]} com IA`}
                  onClick={() => { setCampTheme(c.theme.slug); go("campanha"); }}>
                  Anunciar com IA
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
      {creativeList.length > creativeLimit && (
        <button type="button" className={`${btnGhost} mx-auto mt-5 flex`} onClick={() => setCreativeLimit((n) => n + 12)}>
          Mostrar mais criativos ({creativeList.length - creativeLimit} restantes)
        </button>
      )}
      {creativeList.length === 0 && (
        <p className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center text-[var(--dim)]">
          Nenhum criativo encontrado para essa busca.
        </p>
      )}
    </div>
  );

  // ---------- Materiais ----------
  const materialTypes = [
    { id: "capa", icon: ImageIcon, labels: { pt: "Capa do mini app", es: "Portada de la mini app", en: "Mini app cover", it: "Copertina della mini app" } },
    { id: "checkout", icon: ShoppingBag, labels: { pt: "Kit de checkout", es: "Kit de checkout", en: "Checkout kit", it: "Kit di checkout" } },
    { id: "entregavel", icon: BookOpen, labels: { pt: "Entregável (guia + checklist)", es: "Entregable (guía + lista)", en: "Deliverable (guide + checklist)", it: "Contenuto (guida + checklist)" } },
  ];
  const materialThemes = allThemes.filter((t) =>
    !materialSearch.trim() || Object.values(t.names).some((n) => n.toLowerCase().includes(materialSearch.trim().toLowerCase())));

  const materiais = (
    <div>
      <SectionTitle title="Materiais Extras"
        sub={`${counts.materials} materiais (${counts.themes} temas × 4 idiomas × 3 tipos): capa, kit de checkout e entregável para baixar.`} />
      <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Idioma dos materiais">
        {LANGS.map((l) => (
          <button key={l.id} type="button" role="tab" aria-selected={materialLang === l.id}
            onClick={() => setMaterialLang(l.id)}
            className={`rounded-full px-4 py-2 font-bold ${materialLang === l.id ? "bg-[var(--accent)] text-[var(--on-accent)]" : "border border-[var(--border)] bg-[var(--surface)]"}`}>
            {l.label}
          </button>
        ))}
      </div>
      <input aria-label="Buscar material por tema" className={`${inputCls} mb-5`} placeholder="Buscar por tema…"
        value={materialSearch} onChange={(e) => setMaterialSearch(e.target.value)} />
      <div className="space-y-3">
        {materialThemes.slice(0, 18).map((t) => (
          <div key={t.slug} className="grid gap-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:grid-cols-[200px_1fr]">
            <div className="overflow-hidden rounded-2xl">
              <Cover theme={t} lang={materialLang} compact />
            </div>
            <div>
              <p className="font-extrabold">{t.names[materialLang]}</p>
              <p className="text-sm text-[var(--dim)]">{CATEGORY_LABELS[t.category]?.[materialLang] ?? t.category} · {materialLang.toUpperCase()}</p>
              <div className="mt-3 flex flex-wrap gap-2">
              {materialTypes.map((m) => (
                <button key={m.id} type="button" className={btnGhost}
                  aria-label={`Baixar ${m.labels[materialLang]} de ${t.names[materialLang]}`}
                  onClick={() => downloadText(`${m.id}-${t.slug}-${materialLang}.txt`,
                    materialLang === "es"
                      ? `${m.labels.es} — ${t.names.es}\nEmerald Agency · material de demostración\n\nTema: ${t.names.es}\nCategoría: ${CATEGORY_LABELS[t.category]?.es ?? t.category}\nMódulos: ${t.modules} · Lecciones: ${t.lessons}\nPrecio sugerido: ${money(t.price)}\n\n${m.id === "capa" ? "Portada original Emerald Agency: foto cinematográfica grande del nicho generada por IA, sin texto en la imagen, título bien legible en su propia franja, marca debajo y sello Emerald discreto." : m.id === "checkout" ? "Lista del checkout: nombre del producto, precio, garantía de 7 días, pixel instalado y página de gracias conectada." : "Entregable: guía rápida de 7 días + lista imprimible para que el cliente siga su progreso."}`
                      : materialLang === "it"
                        ? `${m.labels.it} — ${t.names.it}\nEmerald Agency · materiale demo\n\nTema: ${t.names.it}\nCategoria: ${CATEGORY_LABELS[t.category]?.it ?? t.category}\nModuli: ${t.modules} · Lezioni: ${t.lessons}\nPrezzo consigliato: ${money(t.price)}\n\n${m.id === "capa" ? "Copertina originale Emerald Agency: grande foto cinematografica della nicchia generata con IA, senza testo nell’immagine, titolo ben leggibile nella sua fascia, brand sotto e sigillo Emerald discreto." : m.id === "checkout" ? "Checklist del checkout: nome del prodotto, prezzo, garanzia di 7 giorni, pixel installato e pagina di ringraziamento collegata." : "Contenuto: guida rapida di 7 giorni + checklist stampabile per seguire i progressi."}`
                        : materialLang === "en"
                        ? `${m.labels.en} — ${t.names.en}\nEmerald Agency · demo material\n\nTheme: ${t.names.en}\nCategory: ${CATEGORY_LABELS[t.category]?.en ?? t.category}\nModules: ${t.modules} · Lessons: ${t.lessons}\nSuggested price: ${money(t.price)}\n\n${m.id === "capa" ? "Original Emerald Agency cover: large AI-generated cinematic niche photo with no text in the image, very readable title in its own band, brand below it and a discreet Emerald seal." : m.id === "checkout" ? "Checkout checklist: product name, price, 7-day guarantee, pixel installed and thank-you page connected." : "Deliverable: 7-day quick guide + printable checklist for the customer to track progress."}`
                        : `${m.labels.pt} — ${t.names.pt}\nEmerald Agency · material de demonstração\n\nTema: ${t.names.pt}\nCategoria: ${t.category}\nMódulos: ${t.modules} · Aulas: ${t.lessons}\nPreço sugerido: ${money(t.price)}\n\n${m.id === "capa" ? "Capa original Emerald Agency: foto cinematográfica grande do nicho gerada por IA, sem texto na imagem, título bem legível na faixa própria, marca abaixo e selo Emerald discreto." : m.id === "checkout" ? "Checklist do checkout: nome do produto, preço, garantia de 7 dias, pixel instalado e página de obrigado ligada." : "Entregável: guia rápido de 7 dias + checklist imprimível para o cliente acompanhar o progresso."}`)}>
                  <m.icon className="h-4 w-4" aria-hidden /> {m.labels[materialLang]}
                </button>
              ))}
              </div>
            </div>
          </div>
        ))}
      </div>
      {materialThemes.length > 18 && (
        <p className="mt-4 text-center text-sm text-[var(--dim)]">
          Mostrando 18 de {materialThemes.length} temas — use a busca para encontrar o seu.
        </p>
      )}
    </div>
  );

  // ---------- Treinamento resumido ----------
  // Como é tudo automático, nada de trilha longa: 1 aula principal curta
  // e 4 aulas curtinhas opcionais, todas com áudio real no player limpo.
  const renderTrainingLesson = (lesson: TrainingLesson) => {
    const done = trainingDone.includes(lesson.id);
    const open = openTrainingLesson === lesson.id;
    const principal = lesson.kind === "principal";
    // Aula principal em português: vídeo gerado da apresentadora falando.
    // Opcionais e outros idiomas: apresentadora fixa piscando + narração.
    const video = principal && platformLang === "pt" ? PRESENTER_VIDEO_PT : undefined;
    const secs = video
      ? Math.round(video.duration)
      : Math.round(scenesSeconds(trainingLessonScenes(lesson, platformLang), platformLang));
    return (
      <div key={lesson.id}
        className={`rounded-2xl border p-4 ${principal
          ? "border-[var(--accent)] bg-[var(--surface-alt)]"
          : "border-[var(--border)] bg-[var(--surface)]"}`}>
        <div className="flex items-start gap-3">
          <button type="button" aria-label={done ? `Desmarcar aula ${lesson.titles[platformLang]}` : `Marcar aula ${lesson.titles[platformLang]} como concluída`}
            aria-pressed={done}
            onClick={() => lessonMut.mutate({ lessonId: lesson.id, done: !done })}
            className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${done ? "bg-[var(--accent)] text-white" : "border-2 border-[var(--border)] text-transparent"}`}>
            <Check className="h-5 w-5" aria-hidden />
          </button>
          <button type="button" className="min-w-0 flex-1 text-left" aria-expanded={open}
            aria-label={open ? `Fechar aula ${lesson.titles[platformLang]}` : `Abrir aula ${lesson.titles[platformLang]}`}
            onClick={() => setOpenTrainingLesson(open ? null : lesson.id)}>
            <span className={`mb-1 inline-block rounded-full px-2 py-0.5 text-xs font-extrabold ${principal
              ? "bg-[var(--gold-soft)] text-[#7a5c00] dark:text-[var(--gold)]"
              : "bg-[var(--surface-alt)] text-[var(--dim)]"}`}>
              {principal ? "Aula principal" : "Opcional"}
            </span>
            <span className={`block font-bold ${done ? "text-[var(--dim)] line-through" : ""}`}>{lesson.titles[platformLang]}</span>
            <span className="block text-sm text-[var(--dim)]">{lesson.descriptions[platformLang]}</span>
            <span className="mt-1 block text-sm font-bold text-[var(--accent)]">
              {open ? "Fechar aula" : "▶ Abrir aula"}
            </span>
          </button>
          <span className="shrink-0 rounded-full bg-[var(--surface)] px-2.5 py-1 text-xs font-bold">
            {secs < 60 ? `${secs} s` : `${Math.round(secs / 60)} min`}
          </span>
        </div>
        {open && (
          <div className="mt-4 border-t border-[var(--border)] pt-4">
            <LessonPlayer key={`${lesson.id}-${platformLang}`} title={lesson.titles[platformLang]}
              appName="Emerald Agency" badge={principal ? "Aula principal" : "Aula opcional"}
              lang={platformLang} presenter video={video}
              scenes={trainingLessonScenes(lesson, platformLang)} />
            <p className="mt-3 text-sm">{lesson.descriptions[platformLang]}</p>
            <button type="button" className={`${btnPrimary} mt-3`}
              onClick={() => lessonMut.mutate({ lessonId: lesson.id, done: !done })}>
              <Check className="h-5 w-5" aria-hidden />
              {done ? "Aula concluída — desmarcar" : "Concluir esta aula"}
            </button>
          </div>
        )}
      </div>
    );
  };

  const aulas = (
    <div>
      <SectionTitle title="Treinamento rápido"
        sub={`Como é tudo automático, nada de trilha longa: 1 aula principal e 4 curtinhas opcionais. ${trainingDone.length} de ${TOTAL_TRAINING} concluídas.`} />
      <div className="mb-5 h-3 overflow-hidden rounded-full bg-[var(--surface-alt)]" role="progressbar"
        aria-valuenow={Math.round((trainingDone.length / TOTAL_TRAINING) * 100)} aria-valuemin={0} aria-valuemax={100}
        aria-label="Progresso do treinamento">
        <div className="h-full rounded-full bg-[var(--accent)] transition-all"
          style={{ width: `${(trainingDone.length / TOTAL_TRAINING) * 100}%` }} />
      </div>
      <div className="space-y-2.5">
        {TRAINING_LESSONS.filter((l) => l.kind === "principal").map(renderTrainingLesson)}
      </div>
      <h3 className="mb-3 mt-7 text-lg font-extrabold">Aulas opcionais — só se quiser detalhe</h3>
      <div className="space-y-2.5">
        {TRAINING_LESSONS.filter((l) => l.kind === "opcional").map(renderTrainingLesson)}
      </div>
      <p className="mt-5 text-sm text-[var(--dim)]">
        Toque em “Abrir aula” e depois no play grande: na aula principal, a apresentadora da Emerald fala com você em vídeo, com legenda frase por frase — pessoa fictícia criada por IA, sem problema de direito de imagem.
      </p>
    </div>
  );

  // ---------- Guia ----------
  const guideSteps: Array<{ id: string; title: string; desc: string; view: View }> = [
    { id: "guia-1", title: "1. Escolha o tema", desc: "No catálogo Emerald Mini Apps, escolha o assunto que combina com você. São temas prontos em português, espanhol, inglês e italiano.", view: "catalogo" },
    { id: "guia-2", title: "2. A IA coloca sua marca", desc: "No Editor, nome, cor, logo, preço e textos já vêm preenchidos. Troque só o que quiser e publique para receber seu link.", view: "editor" },
    { id: "guia-3", title: "3. Gere a página de vendas", desc: "Um clique e a IA escreve a página inteira. Cole o link do seu checkout para receber 100% do valor. A página fica guardada em Minhas Páginas.", view: "pagina" },
    { id: "guia-4", title: "4. Monte o funil", desc: "A IA sugere upsells e downsells que combinam com o produto principal.", view: "funil" },
    { id: "guia-5", title: "5. Anuncie com a IA", desc: "A IA cria o pixel, instala na página e monta a campanha no Meta e no Google. Você confere o resumo e aprova.", view: "campanha" },
    { id: "guia-6", title: "6. Acompanhe os números", desc: "Clientes em Assinantes e resultados da campanha, sempre com a fonte indicada.", view: "assinantes" },
  ];
  const guideDone = state.data?.guideDone ?? [];
  const guidePct = Math.round(
    (guideSteps.filter((s) => guideDone.includes(s.id)).length / guideSteps.length) * 100,
  );

  const guia = (
    <div>
      <SectionTitle title="Guia Completo"
        sub="Tudo em linguagem simples: você escolhe, a IA faz, você aprova e acompanha. Marque cada passo conforme for fazendo — o progresso fica salvo." />
      <div className="mb-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <div className="flex items-center justify-between text-sm font-bold">
          <span>Seu progresso no guia</span>
          <span className="tabular-nums" data-no-translate>
            {platformLang === "es"
              ? `${guideSteps.filter((s) => guideDone.includes(s.id)).length} de ${guideSteps.length} pasos · ${guidePct}%`
              : platformLang === "en"
                ? `${guideSteps.filter((s) => guideDone.includes(s.id)).length} of ${guideSteps.length} steps · ${guidePct}%`
                : platformLang === "it"
                  ? `${guideSteps.filter((s) => guideDone.includes(s.id)).length} di ${guideSteps.length} passi · ${guidePct}%`
                  : `${guideSteps.filter((s) => guideDone.includes(s.id)).length} de ${guideSteps.length} passos · ${guidePct}%`}
          </span>
        </div>
        <div className="mt-2 h-3 overflow-hidden rounded-full bg-[var(--surface-alt)]"
          role="progressbar" aria-valuenow={guidePct} aria-valuemin={0} aria-valuemax={100}
          aria-label="Progresso do Guia Completo">
          <div className="h-full rounded-full bg-[var(--accent)] transition-all duration-500"
            style={{ width: `${guidePct}%` }} />
        </div>
        {guidePct === 100 && (
          <p className="mt-2 flex items-center gap-2 text-sm font-bold" role="status">
            <CheckCircle2 className="h-5 w-5 text-[var(--accent)]" aria-hidden />
            Guia completo! Agora é acompanhar os números e a live de quarta.
          </p>
        )}
      </div>
      <ol className="space-y-3">
        {guideSteps.map((s) => {
          const done = guideDone.includes(s.id);
          return (
            <li key={s.id} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
              <div className="flex items-start gap-3">
                <input type="checkbox" className="mt-1 h-6 w-6 shrink-0" checked={done}
                  aria-label={`Marcar passo concluído: ${s.title}`}
                  onChange={(e) => guideMut.mutate({ stepId: s.id, done: e.target.checked })} />
                <div className="min-w-0 flex-1">
                  <p className={`font-extrabold ${done ? "text-[var(--dim)] line-through" : ""}`}>{s.title}</p>
                  <p className="mt-1 text-sm text-[var(--dim)]">{s.desc}</p>
                </div>
                <button type="button" className={btnGhost} aria-label={`Abrir tela do passo: ${s.title}`}
                  onClick={() => go(s.view)}>
                  Abrir <ChevronRight className="h-4 w-4" aria-hidden />
                </button>
              </div>
            </li>
          );
        })}
      </ol>

      <h3 className="mb-3 mt-7 text-xl font-extrabold">Sua licença, sem letra miúda</h3>
      <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <ul className="space-y-2 text-sm">
          {[
            "Você revende os mini apps com a sua marca e fica com 100% do valor de cada venda.",
            "O checkout é seu: o dinheiro cai direto na sua conta.",
            "Você não pode repassar o direito de revenda para outra pessoa (a licença é só sua).",
            "Os anúncios são seus: você aprova orçamento e criativos antes de qualquer gasto.",
            "Nada de promessa de ganho garantido nos seus anúncios — além de errado, o Meta e o Google reprovam.",
            "Reembolso: ofereça pelo menos 7 dias de garantia aos seus clientes, como pede a lei do consumidor.",
          ].map((item) => (
            <li key={item} className="flex gap-2"><CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--accent)]" aria-hidden />{item}</li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-[var(--dim)]">
          Termos de demonstração deste protótipo. Na plataforma final, os termos completos e a política de
          reembolso ficam publicados nesta tela.
        </p>
      </div>

      <h3 className="mb-3 mt-7 text-xl font-extrabold">Perguntas frequentes</h3>
      <div className="space-y-2">
        {[
          ["Preciso assistir a muitas aulas?", "Não. Como é tudo automático, o treinamento é bem resumido: uma aula principal curtinha (menos de 1 minuto) e quatro opcionais, só para quem quiser detalhe."],
          ["Preciso entender de tecnologia?", "Não. O fluxo foi feito para quem não entende: você escolhe o tema, a IA monta tudo e você só aprova cada etapa."],
          ["Quanto custa anunciar?", "Você define o orçamento diário (a IA sugere começar com R$ 30/dia). Nada gasta sem a sua aprovação."],
          ["Posso vender em espanhol, inglês e italiano?", "Sim. Cada tema já vem nos 4 idiomas, com página e criativos traduzidos."],
          ["E se eu quiser um tema que não existe?", "Peça aos 15 agentes na tela “Os 15 Agentes”: eles criam o tema novo e ele entra no catálogo."],
          ["O selo da Emerald aparece no meu app?", "Sim, pequeno no rodapé. Se quiser remover, custa R$ 15/mês (demonstração neste protótipo)."],
        ].map(([q, a]) => (
          <details key={q} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
            <summary className="cursor-pointer font-bold">{q}</summary>
            <p className="mt-2 text-sm text-[var(--dim)]">{a}</p>
          </details>
        ))}
      </div>
    </div>
  );

  // ---------- Premium ----------
  const premiumTabs = [
    { id: "pagina", label: "Página pronta" },
    { id: "videos", label: "Vídeos" },
    { id: "imagens", label: "Imagens" },
    { id: "anuncios", label: "Anúncios prontos" },
    { id: "marca", label: "Marca & áudio" },
    { id: "copies", label: "Copies" },
    { id: "regras", label: "Regras" },
    { id: "ajuda", label: "Ajuda" },
  ];
  const premiumSel = PREMIUM_PRODUCTS.find((p) => p.id === premiumProduct) ?? null;
  const premiumLink = premiumSel
    ? `/parceiro/${(state.data?.account.username ?? "voce")}/${premiumSel.id}`
    : "";

  const premium = (
    <div>
      <SectionTitle title="Produtos Premium"
        sub="Indique os produtos da Emerald e ganhe comissão em cada venda. Afiliação de demonstração neste protótipo." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {PREMIUM_PRODUCTS.map((p) => {
          const isAff = affiliated.includes(p.id);
          return (
            <article key={p.id} className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)]">
              <div className="flex h-28 items-end p-4 text-white"
                style={{ background: `linear-gradient(135deg, ${p.colorA}, ${p.colorB})` }}>
                <div>
                  <ThemeIcon name={p.icon} className="h-8 w-8" />
                  <p className="mt-1 text-xl font-extrabold">{p.names[platformLang]}</p>
                </div>
              </div>
              <div className="p-4">
                <p className="text-sm text-[var(--dim)]">{p.descriptions[platformLang]}</p>
                <p className="mt-3 font-bold" data-no-translate>
                  {platformLang === "es"
                    ? `${money(p.price)} · comisión del ${p.commission}% (${money((p.price * p.commission) / 100)} por venta)`
                    : platformLang === "en"
                      ? `${money(p.price)} · ${p.commission}% commission (${money((p.price * p.commission) / 100)} per sale)`
                      : platformLang === "it"
                        ? `${money(p.price)} · commissione del ${p.commission}% (${money((p.price * p.commission) / 100)} per vendita)`
                        : `${money(p.price)} · comissão de ${p.commission}% (${money((p.price * p.commission) / 100)} por venda)`}
                </p>
                <button type="button" disabled={isAff} className={`${isAff ? btnGhost : btnPrimary} mt-3 w-full`}
                  aria-label={isAff ? `Você já é afiliado de ${p.names[platformLang]}` : `Quero me afiliar ao ${p.names[platformLang]}`}
                  onClick={() => { setAffiliated((a) => [...a, p.id]); setToast(`Afiliação registrada (demonstração): ${p.names[platformLang]}.`); }}>
                  {isAff ? "Você já é afiliado ✓" : "Quero me afiliar"}
                </button>
                <button type="button" className={`${btnGhost} mt-2 w-full`}
                  aria-label={`Abrir central do parceiro do ${p.names[platformLang]}`}
                  aria-expanded={premiumProduct === p.id}
                  onClick={() => {
                    setPremiumProduct(premiumProduct === p.id ? null : p.id);
                    setPremiumTab("pagina");
                  }}>
                  <Package className="h-5 w-5" aria-hidden /> Central do parceiro
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {premiumSel && (
        <div className="mt-6 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-xl font-extrabold">Central do parceiro — {premiumSel.names[platformLang]}</h3>
            <DemoBadge>Material de demonstração, original Emerald</DemoBadge>
          </div>
          <p className="mt-1 text-sm text-[var(--dim)]">
            Comissão de {premiumSel.commission}% ({money((premiumSel.price * premiumSel.commission) / 100)} por venda).
            Tudo pronto para divulgar: página, vídeos, imagens, anúncios e textos.
          </p>
          <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Central do parceiro">
            {premiumTabs.map((t) => (
              <button key={t.id} type="button" role="tab" aria-selected={premiumTab === t.id}
                onClick={() => setPremiumTab(t.id)}
                className={`rounded-full px-3.5 py-2 text-sm font-bold ${
                  premiumTab === t.id
                    ? "bg-[var(--accent)] text-[var(--on-accent)]"
                    : "border border-[var(--border)] bg-[var(--surface)]"
                }`}>
                {t.label}
              </button>
            ))}
          </div>

          <div className="mt-4">
            {premiumTab === "pagina" && (
              <div>
                <p className="font-bold">Sua página de divulgação já está pronta</p>
                <p className="mt-1 break-all font-mono text-sm text-[var(--dim)]">{premiumLink}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button type="button" className={btnGhost}
                    onClick={() => copyText(premiumLink, "Link de parceiro copiado!")}>
                    <Copy className="h-4 w-4" aria-hidden /> Copiar meu link
                  </button>
                  <button type="button" className={btnGhost}
                    onClick={() => setToast("Demonstração: a página do parceiro abre aqui.")}>
                    <Eye className="h-4 w-4" aria-hidden /> Ver página
                  </button>
                </div>
              </div>
            )}
            {premiumTab === "videos" && (
              <ul className="space-y-2">
                {[
                  `Vídeo de apresentação do ${premiumSel.names[platformLang]} (1 min)`,
                  "Vídeo de depoimento de aluno (45 s)",
                  "Vídeo curto para Reels e TikTok (30 s)",
                ].map((v) => (
                  <li key={v} className="flex items-center gap-3 rounded-2xl border border-[var(--border)] p-3">
                    <PlayCircle className="h-6 w-6 shrink-0 text-[var(--accent)]" aria-hidden />
                    <span className="flex-1 font-semibold">{v}</span>
                    <button type="button" className={btnGhost} aria-label={`Baixar ${v}`}
                      onClick={() => setToast("Demonstração: o vídeo seria baixado aqui.")}>
                      <Download className="h-4 w-4" aria-hidden /> Baixar
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {premiumTab === "imagens" && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {["Feed quadrado", "Stories vertical", "Capa de destaque", "Banner largo"].map((img) => (
                  <div key={img} className="overflow-hidden rounded-2xl border border-[var(--border)]">
                    <div className="flex h-24 items-center justify-center text-white"
                      style={{ background: `linear-gradient(135deg, ${premiumSel.colorA}, ${premiumSel.colorB})` }}>
                      <ThemeIcon name={premiumSel.icon} className="h-10 w-10" />
                    </div>
                    <div className="p-2.5 text-center">
                      <p className="text-sm font-bold">{img}</p>
                      <button type="button" className={`${btnGhost} mt-1.5 w-full`} aria-label={`Baixar imagem ${img}`}
                        onClick={() => setToast("Demonstração: a imagem seria baixada aqui.")}>
                        <Download className="h-4 w-4" aria-hidden /> Baixar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {premiumTab === "anuncios" && (
              <ul className="space-y-2">
                {[
                  `Anúncio 1 — “Conheça o ${premiumSel.names[platformLang]}” (imagem + texto pronto)`,
                  "Anúncio 2 — dor e solução em 15 segundos (vídeo)",
                  "Anúncio 3 — prova social e garantia (carrossel)",
                ].map((ad) => (
                  <li key={ad} className="flex items-center gap-3 rounded-2xl border border-[var(--border)] p-3">
                    <Megaphone className="h-6 w-6 shrink-0 text-[var(--accent)]" aria-hidden />
                    <span className="flex-1 font-semibold">{ad}</span>
                    <button type="button" className={btnGhost} aria-label={`Usar ${ad}`}
                      onClick={() => { setToast("Anúncio pronto copiado para a Campanha com IA (demonstração)."); go("campanha"); }}>
                      Usar na campanha
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {premiumTab === "marca" && (
              <div className="space-y-3">
                <p className="text-sm text-[var(--dim)]">
                  Identidade do {premiumSel.names[platformLang]}: use as cores oficiais e a assinatura sonora nos seus vídeos.
                </p>
                <div className="flex flex-wrap gap-3">
                  {[premiumSel.colorA, premiumSel.colorB].map((c) => (
                    <button key={c} type="button" className={btnGhost} aria-label={`Copiar cor ${c}`}
                      onClick={() => copyText(c, `Cor ${c} copiada!`)}>
                      <span className="h-6 w-6 rounded-full border border-white shadow" style={{ background: c }} />
                      {c}
                    </button>
                  ))}
                  <button type="button" className={btnGhost}
                    onClick={() => setToast("Demonstração: o áudio da marca seria baixado aqui.")}>
                    <Headphones className="h-4 w-4" aria-hidden /> Baixar áudio da marca
                  </button>
                  <button type="button" className={btnGhost}
                    onClick={() => setToast("Demonstração: o kit de marca seria baixado aqui.")}>
                    <Download className="h-4 w-4" aria-hidden /> Kit de marca completo
                  </button>
                </div>
              </div>
            )}
            {premiumTab === "copies" && (
              <ul className="space-y-2">
                {[
                  `Legenda pronta: “Se você quer avançar de verdade, o ${premiumSel.names[platformLang]} foi feito para você. Link na bio.”`,
                  "Mensagem de WhatsApp: “Oi! Lembrei de você: abriu a turma do " + premiumSel.names[platformLang] + ". Quer que eu te mande os detalhes?”",
                  "E-mail curto: assunto “Um passo de cada vez” + texto de 5 linhas pronto para enviar.",
                ].map((copy) => (
                  <li key={copy} className="flex items-start gap-3 rounded-2xl border border-[var(--border)] p-3">
                    <span className="flex-1 text-sm font-medium">{copy}</span>
                    <button type="button" className={btnGhost} aria-label="Copiar texto pronto"
                      onClick={() => copyText(copy, "Texto copiado!")}>
                      <Copy className="h-4 w-4" aria-hidden /> Copiar
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {premiumTab === "regras" && (
              <ul className="space-y-2 text-sm">
                {[
                  `Comissão de ${premiumSel.commission}% sobre cada venda pelo seu link, paga na sua conta.`,
                  "Nada de promessa de ganho garantido — além de errado, o Meta e o Google reprovam o anúncio.",
                  "Não compre pelo seu próprio link para gerar comissão.",
                  "Use só o material oficial desta central nos anúncios pagos.",
                  "Reembolso do cliente cancela a comissão daquela venda.",
                ].map((r) => (
                  <li key={r} className="flex gap-2">
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--accent)]" aria-hidden />{r}
                  </li>
                ))}
              </ul>
            )}
            {premiumTab === "ajuda" && (
              <div className="space-y-2">
                {[
                  ["Quando recebo minha comissão?", "Após o prazo de garantia da venda, direto na conta cadastrada (demonstração)."],
                  ["Posso anunciar no Meta e no Google?", "Sim, com o material oficial desta central e sem promessa de ganho garantido."],
                  ["Onde tiro dúvidas de parceiro?", "Na Comunidade e na live dos Bastidores, toda quarta às 10h."],
                ].map(([q, a]) => (
                  <details key={q} className="rounded-2xl border border-[var(--border)] p-4">
                    <summary className="cursor-pointer font-bold">{q}</summary>
                    <p className="mt-2 text-sm text-[var(--dim)]">{a}</p>
                  </details>
                ))}
                <button type="button" className={btnGhost} onClick={() => go("ajuda")}>
                  <LifeBuoy className="h-4 w-4" aria-hidden /> Abrir Central de Ajuda
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );

  // ---------- Campanha ----------
  const campThemeObj = themeBySlug(campTheme);
  const campSteps = [
    { done: camp.metaConnected, label: "Conectar Meta (Facebook/Instagram)", action: () => setCamp({ ...camp, metaConnected: true }) },
    { done: camp.googleConnected, label: "Conectar Google Ads", action: () => setCamp({ ...camp, googleConnected: true }) },
    { done: camp.pixelCreated, label: "Criar o pixel automaticamente", action: () => setCamp({ ...camp, pixelCreated: true }) },
    { done: camp.pixelInstalled, label: "Instalar o pixel na página e no checkout", action: () => setCamp({ ...camp, pixelInstalled: true }) },
    { done: camp.eventsChecked, label: "Conferir os eventos (visita, checkout, compra)", action: () => setCamp({ ...camp, eventsChecked: true }) },
  ];
  const simResults = {
    impressions: camp.budget * 186,
    clicks: Math.round(camp.budget * 6.4),
    checkouts: Math.round(camp.budget * 0.9),
    sales: Math.max(1, Math.round(camp.budget * 0.22)),
  };

  const campanha = (
    <div>
      <SectionTitle title="Campanha com IA"
        sub="O diferencial da Emerald: a IA cria o pixel, instala, monta a campanha no Meta e no Google — e você só aprova. Nada gasta de verdade aqui." />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <DemoBadge>Simulação completa — nenhum anúncio real é criado</DemoBadge>
        <button type="button" className={btnGold} onClick={() => setCampAi(true)}>
          <Sparkles className="h-5 w-5" aria-hidden /> Fazer tudo por mim com IA
        </button>
      </div>
      {campAi && (
        <div className="mb-4">
          <AiRun title="O Gestor de Campanhas está trabalhando…"
            steps={[
              "Conectando Meta e Google (demonstração)",
              "Criando o pixel do seu mini app",
              "Instalando o pixel na página e no checkout",
              "Conferindo eventos: visita, checkout e compra",
              "Montando público, orçamento e posicionamentos",
              "Revisor conferindo o resumo para sua aprovação",
            ]}
            onDone={() => {
              setCamp((c) => ({
                ...c, metaConnected: true, googleConnected: true, pixelCreated: true,
                pixelInstalled: true, eventsChecked: true,
                keywords: c.keywords || `${campThemeObj.names[platformLang].toLowerCase()}, ${(CATEGORY_LABELS[campThemeObj.category]?.[platformLang] ?? campThemeObj.category).toLowerCase()}, ${platformLang === "es" ? "curso en línea" : platformLang === "en" ? "online course" : platformLang === "it" ? "corso online" : "curso online"}`,
              }));
              setCampAi(false);
              setToast("Tudo pronto! Confira o resumo e aprove quando quiser.");
            }} />
        </div>
      )}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <h3 className="text-lg font-extrabold">1. Conexões e pixel</h3>
          <div className="mt-3 space-y-2.5">
            {campSteps.map((s) => (
              <div key={s.label} className="flex items-center gap-3">
                {s.done
                  ? <CheckCircle2 className="h-6 w-6 shrink-0 text-[var(--accent)]" aria-hidden />
                  : <span className="h-6 w-6 shrink-0 rounded-full border-2 border-[var(--border)]" aria-hidden />}
                <span className="flex-1 text-sm font-semibold">{s.label}</span>
                {!s.done && (
                  <button type="button" className={btnGhost} onClick={s.action} aria-label={s.label}>
                    Fazer
                  </button>
                )}
              </div>
            ))}
          </div>
          {camp.pixelCreated && (
            <p className="mt-4 rounded-xl bg-[var(--surface-alt)] p-3 font-mono text-sm">
              Pixel (demonstração): DEMO-{campTheme.replace(/[^a-z]/g, "").slice(0, 6).toUpperCase()}-2026
            </p>
          )}
          {camp.eventsChecked && (
            <ul className="mt-3 space-y-1 text-sm">
              {["PageView — visita na página ✓", "InitiateCheckout — início do checkout ✓", "Purchase — compra concluída ✓"].map((e) => (
                <li key={e} className="flex gap-2"><Check className="h-5 w-5 text-[var(--accent)]" aria-hidden />{e}</li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <h3 className="text-lg font-extrabold">2. Sua campanha</h3>
          <div className="mt-3 space-y-4">
            <div>
              <label className={labelCls} htmlFor="camp-theme">Mini app anunciado</label>
              <select id="camp-theme" className={inputCls} value={campTheme} onChange={(e) => setCampTheme(e.target.value)}>
                {allThemes.map((t) => <option key={t.slug} value={t.slug}>{t.names[platformLang]}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls} htmlFor="camp-audience">Público (sugerido pela IA)</label>
              <input id="camp-audience" className={inputCls} value={camp.audience}
                onChange={(e) => setCamp({ ...camp, audience: e.target.value })} />
            </div>
            <div>
              <label className={labelCls} htmlFor="camp-budget">Orçamento por dia: {money(camp.budget)}</label>
              <input id="camp-budget" type="range" min={10} max={200} step={5} value={camp.budget}
                className="w-full accent-[#047857]"
                onChange={(e) => setCamp({ ...camp, budget: Number(e.target.value) })} />
              <p className="text-xs text-[var(--dim)]">A IA sugere começar com R$ 30/dia e ajustar pelos resultados.</p>
            </div>
            <fieldset>
              <legend className={labelCls}>Onde o anúncio aparece (Meta)</legend>
              <div className="flex flex-wrap gap-2">
                {["Feed do Instagram", "Reels", "Feed do Facebook", "Stories"].map((p) => {
                  const on = camp.placements.includes(p);
                  return (
                    <button key={p} type="button" aria-pressed={on}
                      onClick={() => setCamp({ ...camp, placements: on ? camp.placements.filter((x) => x !== p) : [...camp.placements, p] })}
                      className={`rounded-full px-3.5 py-2 text-sm font-semibold ${on ? "bg-[var(--accent)] text-[var(--on-accent)]" : "border border-[var(--border)]"}`}>
                      {p}
                    </button>
                  );
                })}
              </div>
            </fieldset>
            <div>
              <label className={labelCls} htmlFor="camp-keywords">Palavras-chave do Google Ads</label>
              <input id="camp-keywords" className={inputCls} value={camp.keywords}
                placeholder="A IA preenche para você"
                onChange={(e) => setCamp({ ...camp, keywords: e.target.value })} />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-5 rounded-3xl border border-[var(--gold)] bg-[var(--gold-soft)] p-5">
        <h3 className="text-lg font-extrabold">3. Resumo para você aprovar</h3>
        <ul className="mt-2 space-y-1 text-sm">
          <li><strong>Produto:</strong> {campThemeObj.names[platformLang]} · página de vendas gerada pela IA</li>
          <li><strong>Meta Ads:</strong> {camp.audience} · {camp.placements.map((p) => ({ "Feed do Instagram": { pt: "Feed do Instagram", es: "Feed de Instagram", en: "Instagram Feed", it: "Feed di Instagram" }, "Feed do Facebook": { pt: "Feed do Facebook", es: "Feed de Facebook", en: "Facebook Feed", it: "Feed di Facebook" }, Stories: { pt: "Stories", es: "Historias", en: "Stories", it: "Storie" } }[p]?.[platformLang] ?? p)).join(", ") || { pt: "nenhum posicionamento", es: "ninguna ubicación", en: "no placements", it: "nessun posizionamento" }[platformLang]}</li>
          <li><strong>Google Ads:</strong> palavras-chave “{camp.keywords || "a IA preenche ao montar"}”</li>
          <li><strong>Orçamento:</strong> {money(camp.budget)}/dia · pixel {camp.pixelInstalled ? "instalado e conferido" : "ainda não instalado"}</li>
        </ul>
        <button type="button" className={`${btnGold} mt-4`} disabled={camp.approved}
          onClick={() => { setCamp({ ...camp, approved: true }); setToast("Campanha aprovada (simulação). Veja os resultados simulados abaixo."); }}>
          {camp.approved ? "Campanha no ar (simulação) ✓" : "Aprovar e subir (simulação)"}
        </button>
        <p className="mt-2 text-xs text-[var(--dim)]">Neste protótipo nada é cobrado e nenhum anúncio real é criado.</p>
      </div>

      {camp.approved && (
        <div className="mt-5 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <h3 className="flex flex-wrap items-center gap-2 text-lg font-extrabold">
            <TrendingUp className="h-6 w-6 text-[var(--accent)]" aria-hidden /> Resultados
            <DemoBadge>Simulação — números de exemplo</DemoBadge>
          </h3>
          <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              { n: simResults.impressions.toLocaleString(platformLang === "pt" ? "pt-BR" : platformLang === "es" ? "es" : platformLang === "it" ? "it-IT" : "en-US"), label: "Impressões (Meta)" },
              { n: simResults.clicks.toLocaleString(platformLang === "pt" ? "pt-BR" : platformLang === "es" ? "es" : platformLang === "it" ? "it-IT" : "en-US"), label: "Cliques (Meta + Google)" },
              { n: simResults.checkouts.toLocaleString(platformLang === "pt" ? "pt-BR" : platformLang === "es" ? "es" : platformLang === "it" ? "it-IT" : "en-US"), label: "Checkouts iniciados (pixel)" },
              { n: simResults.sales.toLocaleString(platformLang === "pt" ? "pt-BR" : platformLang === "es" ? "es" : platformLang === "it" ? "it-IT" : "en-US"), label: "Vendas (checkout)" },
            ].map((r) => (
              <div key={r.label} className="rounded-2xl bg-[var(--surface-alt)] p-4">
                <p className="text-3xl font-extrabold tabular-nums">{r.n}</p>
                <p className="mt-1 text-sm text-[var(--dim)]">{r.label}</p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-sm text-[var(--dim)]">
            Na plataforma real, cada número mostra a fonte (Meta, Google ou checkout), porque os números
            podem ser diferentes entre eles. Resultado de verdade depende do produto, do criativo e do público.
          </p>
          <button type="button" className={`${btnGhost} mt-3`} onClick={() => setCamp({ ...camp, approved: false })}>
            Pausar campanha (simulação)
          </button>
        </div>
      )}
    </div>
  );

  // ---------- Meus Apps ----------
  const meusApps = (
    <div>
      <SectionTitle title="Meus Apps"
        sub="Tudo que você personalizou e publicou neste protótipo, salvo aqui para continuar quando quiser." />
      {apps.length === 0 ? (
        <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
          <Package className="mx-auto h-12 w-12 text-[var(--accent)]" aria-hidden />
          <p className="mt-3 font-bold">Você ainda não tem mini apps.</p>
          <p className="mt-1 text-sm text-[var(--dim)]">Escolha um tema e a IA monta o primeiro para você.</p>
          <button type="button" className={`${btnPrimary} mx-auto mt-4 flex`} onClick={() => go("catalogo")}>
            <Wand2 className="h-5 w-5" aria-hidden /> Escolher meu primeiro mini app
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {apps.map((a) => {
            const t = themeBySlug(a.themeSlug);
            return (
              <article key={a.id} className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)]">
                <Cover theme={t} lang={platformLang} compact title={a.name}
                  subtitle={`${a.brandName || BRAND_DEFAULT[platformLang]} · ${money(a.price)}`} colorA={a.color} />
                <div className="p-4">
                  <p className="flex flex-wrap items-center gap-2 text-sm">
                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-extrabold ${a.status === "publicado" ? "bg-[var(--accent)] text-white" : "bg-[var(--surface-alt)]"}`}>
                      {a.status === "publicado" ? "Publicado" : "Rascunho"}
                    </span>
                    <span className="break-all font-mono text-xs">{a.link}</span>
                  </p>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <button type="button" className={btnGhost} aria-label={`Editar ${a.name}`}
                      onClick={() => openEditor(t, a)}>Editar</button>
                    <button type="button" className={btnGhost} aria-label={`Página de vendas de ${a.name}`}
                      onClick={() => { setPageTheme(a.themeSlug); setPagePrice(a.price); setPageCheckout(a.checkoutUrl); go("pagina"); }}>Página</button>
                    <button type="button" className={btnGhost} aria-label={`Funil de ${a.name}`}
                      onClick={() => { setFunnel(autoFunnel(t, allThemes, platformLang)); go("funil"); }}>Funil</button>
                    <button type="button" className={btnGhost} aria-label={`Campanha de ${a.name}`}
                      onClick={() => { setCampTheme(a.themeSlug); go("campanha"); }}>Campanha</button>
                  </div>
                  <button type="button" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-red-600"
                    aria-label={`Excluir ${a.name}`} onClick={() => deleteAppMut.mutate(a.id)}>
                    <Trash2 className="h-4 w-4" aria-hidden /> Excluir
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );

  // ---------- Agentes ----------
  const agentes = (
    <div>
      <SectionTitle title="Os 15 Agentes da Emerald Agency"
        sub="A máquina geradora: cada agente cuida de uma parte, e o Chefe coordena todos. Você escolhe e aprova; eles fazem." />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {AGENTS.map((agent, i) => (
          <article key={agent.names.pt} className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white"
                style={{ background: i === 0 ? "linear-gradient(135deg,#c9a227,#b45309)" : "linear-gradient(135deg,#047857,#0f766e)" }}>
                <ThemeIcon name={agent.icon} className="h-6 w-6" />
              </span>
              <div>
                <p className="font-extrabold leading-tight">{i + 1}. {agent.names[platformLang]}</p>
                <p className="text-sm font-semibold text-[var(--accent-deep)] dark:text-[var(--accent)]">{agent.roles[platformLang]}</p>
              </div>
            </div>
            <p className="mt-2 text-sm text-[var(--dim)]">{agent.does[platformLang]}</p>
          </article>
        ))}
      </div>

      <div className="mt-7 rounded-3xl border border-[var(--gold)] bg-[var(--gold-soft)] p-5">
        <h3 className="flex items-center gap-2 text-xl font-extrabold">
          <Sparkles className="h-6 w-6 text-[var(--gold)]" aria-hidden />
          Criar mini app novo com os agentes
        </h3>
        <p className="mt-1 text-sm text-[var(--dim)]">
          Conte sua ideia em uma frase. Os agentes pesquisam, escrevem e colocam o tema novo no catálogo
          (simulação neste protótipo).
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="sm:col-span-1">
            <label className={labelCls} htmlFor="idea-name">Nome do tema</label>
            <input id="idea-name" {...FIELDS.addCustomTheme.name} className={inputCls} value={ideaName}
              placeholder="Ex.: Jardinagem em Apartamento"
              onChange={(e) => setIdeaName(e.target.value)} />
          </div>
          <div>
            <label className={labelCls} htmlFor="idea-cat">Categoria</label>
            <select id="idea-cat" className={inputCls} value={ideaCat} onChange={(e) => setIdeaCat(e.target.value)}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABELS[c]?.[platformLang] ?? c}</option>)}
            </select>
          </div>
          <div>
            <label className={labelCls} htmlFor="idea-desc">Sua ideia em uma frase</label>
            <input id="idea-desc" {...FIELDS.addCustomTheme.tagline} className={inputCls} value={idea}
              placeholder="Ex.: ensinar a cuidar de plantas em apartamento pequeno"
              onChange={(e) => setIdea(e.target.value)} />
          </div>
        </div>
        <button type="button" className={`${btnGold} mt-4`} disabled={!ideaName.trim() || agentsAi}
          onClick={() => setAgentsAi(true)}>
          <Wand2 className="h-5 w-5" aria-hidden /> Os agentes criam para mim
        </button>
        {!ideaName.trim() && <p className="mt-2 text-sm text-[var(--dim)]">Dê um nome ao tema para os agentes começarem.</p>}
        {agentsAi && (
          <div className="mt-4">
            <AiRun title="A máquina geradora está trabalhando…"
              steps={[
                "Pesquisa estudou a demanda do tema",
                "Estrategista definiu público e promessa",
                "Copywriter escreveu aulas e descrição",
                "Diretor de Criativo fez a capa",
                "Revisor aprovou e publicou no catálogo",
              ]}
              onDone={() => {
                setAgentsAi(false);
                addThemeMut.mutate({
                  name: ideaName.trim(),
                  category: ideaCat,
                  tagline: idea.trim()
                    ? `${idea.trim().replace(/\.$/, "")} — ${platformLang === "es" ? "paso a paso en el celular" : platformLang === "en" ? "step by step on your phone" : platformLang === "it" ? "passo dopo passo sul cellulare" : "passo a passo no celular"}.`
                    : platformLang === "es"
                      ? "Tema nuevo creado por los agentes, paso a paso en el celular."
                      : platformLang === "en"
                        ? "New theme created by the agents, step by step on your phone."
                        : platformLang === "it"
                          ? "Nuovo tema creato dagli agenti, passo dopo passo sul cellulare."
                          : "Tema novo criado pelos agentes, passo a passo no celular.",
                  colorA: "#047857", colorB: "#c9a227",
                });
                setIdeaName(""); setIdea("");
              }} />
          </div>
        )}
      </div>
    </div>
  );

  const account: Account = state.data?.account ?? {
    fullName: "", email: "", phone: "", username: "", domain: "",
    platformLang: "pt", updatedAt: "",
  };
  // ---------- Áreas do membro ----------
  const settings = state.data?.settings ?? {};
  const opiniao = (
    <OpiniaoView
      key={state.data?.poll?.option ?? "sem-voto"}
      saved={state.data?.poll ?? null}
      saving={pollMut.isPending}
      onSave={(option, comment) => pollMut.mutate({ option, comment })}
    />
  );
  const paginas = (
    <PaginasView
      pages={state.data?.pages ?? []}
      onGenerate={() => go("pagina")}
      onCopy={copyText}
      onOpen={(page) => {
        setPageTheme(page.themeSlug);
        setPageLang(page.lang);
        setPagePrice(page.price);
        setPageGenerated(true);
        go("pagina");
      }}
      onToggleStatus={(page) => pageStatusMut.mutate(page)}
      onDelete={(page) => deletePageMut.mutate(page.id)}
    />
  );
  const bastidores = (
    <BastidoresView
      email={account.email}
      lang={platformLang}
      reminderOn={settings["live-reminder"] === "1"}
      onToggleReminder={(on) => {
        settingMut.mutate({ key: "live-reminder", value: on ? "1" : "0" });
        setToast(on
          ? `Lembrete ligado: avisaremos ${account.email} antes da live (demonstração).`
          : "Lembrete por e-mail desligado.");
      }}
      onToast={setToast}
    />
  );
  const comunidade = <ComunidadeView go={go} onToast={setToast} />;
  const ajuda = <AjudaView go={go} onToast={setToast} />;
  const assinantes = (
    <AssinantesView
      appNames={apps.length > 0 ? apps.map((a) => a.name) : THEMES.slice(0, 4).map((t) => t.names[platformLang])}
      lang={platformLang}
      settingsJson={settings["assinantes-ajustes"] ?? ""}
      onSaveSettings={(json) => settingMut.mutate({ key: "assinantes-ajustes", value: json })}
      onToast={setToast}
    />
  );

  const conta = (
    <ContaView
      key={account.updatedAt}
      account={account}
      lang={platformLang}
      onLangChange={changeLang}
      themesCount={counts.themes}
      versionsCount={counts.versions}
      saving={accountMut.isPending}
      onSave={(patch, msg) => accountMut.mutate({ patch, msg })}
      onCopy={copyText}
      onToast={setToast}
    />
  );

  const views: Record<View, ReactNode> = {
    dashboard, catalogo, editor, pagina, paginas, funil, criativos, materiais,
    assinantes, aulas, bastidores, comunidade, opiniao, guia, premium, campanha,
    meusapps: meusApps, agentes, ajuda, conta,
    privacidade: (
      <LegalView kind="privacidade" lang={platformLang}
        onBack={() => go(prevViewRef.current)} onOpen={go} />
    ),
    termos: (
      <LegalView kind="termos" lang={platformLang}
        onBack={() => go(prevViewRef.current)} onOpen={go} />
    ),
  };

  if (loggedOut) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] px-4 text-[var(--text)]">
        <SafeAreaTopScrim backgroundColor="var(--bg)" />
        <div className="w-full max-w-md rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center shadow-xl">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl text-white"
            style={{ background: "linear-gradient(135deg,#064e3b,#047857 60%,#c9a227)" }}>
            <Gem className="h-9 w-9" aria-hidden />
          </span>
          <p className="mt-4 text-2xl font-extrabold">Você saiu da conta</p>
          <p className="mt-1 text-sm text-[var(--dim)]">
            Emerald Agency · Emerald Mini Apps. Seus mini apps, páginas e progresso continuam guardados
            (demonstração — nenhuma sessão real foi encerrada).
          </p>
          <button type="button" className={`${btnPrimary} mt-5 w-full py-3`}
            onClick={() => { setLoggedOut(false); go("dashboard"); }}>
            Entrar de novo
          </button>
        </div>
        <div className="fixed inset-x-0 bottom-0 px-4 pb-safe">
          <PanelFooter lang={platformLang} onOpen={(v) => { setLoggedOut(false); go(v); }} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SafeAreaTopScrim backgroundColor="var(--bg)" />
      <div className="mx-auto flex max-w-[1400px]">
        {/* Menu lateral (desktop) */}
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-[var(--border)] bg-[var(--surface)] p-4 lg:flex">
          <div className="flex items-center gap-3 px-2 py-2">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl text-white"
              style={{ background: "linear-gradient(135deg,#064e3b,#047857 60%,#c9a227)" }}>
              <Gem className="h-6 w-6" aria-hidden />
            </span>
            <div>
              <p className="font-extrabold leading-tight">Emerald Agency</p>
              <p className="text-xs font-semibold text-[var(--dim)]">Emerald Mini Apps</p>
            </div>
          </div>
          <nav className="mt-4 flex-1 space-y-1 overflow-y-auto" aria-label="Menu principal">
            {NAV.map((item) => (
              <button key={item.view} type="button" onClick={() => go(item.view)}
                aria-current={view === item.view ? "page" : undefined}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left font-semibold ${view === item.view ? "bg-[var(--accent)] text-[var(--on-accent)]" : "hover:bg-[var(--surface-alt)]"}`}>
                <item.icon className="h-5 w-5 shrink-0" aria-hidden />
                <span className="flex-1">{item.label}</span>
                {item.badge && (
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-white ${
                    item.view === "bastidores" && isLiveNow() ? "bg-red-600" : "bg-[var(--accent)]"
                  }`}>
                    {item.view === "bastidores" && isLiveNow() ? "AO VIVO" : item.badge}
                  </span>
                )}
              </button>
            ))}
          </nav>
          <div className="space-y-2 border-t border-[var(--border)] pt-3">
            <div className="flex items-center gap-2 px-1" role="group" aria-label="Idioma da plataforma">
              <Globe className="h-5 w-5 shrink-0 text-[var(--dim)]" aria-hidden />
              {LANGS.map((l) => (
                <button key={l.id} type="button" aria-pressed={platformLang === l.id}
                  aria-label={`Idioma da plataforma: ${l.label}`}
                  onClick={() => changeLang(l.id)}
                  className={`rounded-full px-2.5 py-1 text-xs font-extrabold uppercase ${
                    platformLang === l.id
                      ? "bg-[var(--accent)] text-[var(--on-accent)]"
                      : "border border-[var(--border)]"
                  }`}>
                  {l.id}
                </button>
              ))}
            </div>
            <button type="button" onClick={() => setLoggedOut(true)}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left font-semibold hover:bg-[var(--surface-alt)]">
              <LogOut className="h-5 w-5 shrink-0" aria-hidden /> Sair da conta
            </button>
          </div>
          <div className="mt-3 rounded-2xl bg-[var(--gold-soft)] p-3 text-sm">
            <p className="font-extrabold">Nível Raiz · 2 de 3</p>
            <p className="text-[var(--dim)]">Você escolhe, a IA faz, você aprova.</p>
          </div>
        </aside>

        <main className="min-w-0 flex-1 px-4 pb-28 pt-4 sm:px-6 lg:pb-10 lg:pt-6">
          {/* Topo mobile */}
          <header className="mb-4 flex items-center gap-3 lg:hidden">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl text-white"
              style={{ background: "linear-gradient(135deg,#064e3b,#047857 60%,#c9a227)" }}>
              <Gem className="h-5 w-5" aria-hidden />
            </span>
            <div className="flex-1">
              <p className="font-extrabold leading-tight">Emerald Agency</p>
              <p className="text-xs font-semibold text-[var(--dim)]">Emerald Mini Apps · Nível Raiz</p>
            </div>
            <button type="button" className={btnGhost} aria-label="Abrir menu completo" onClick={() => setMenuOpen(true)}>
              <Menu className="h-5 w-5" aria-hidden /> Menu
            </button>
          </header>

          {state.isPending ? (
            <p className="py-16 text-center text-[var(--dim)]" role="status">Carregando seu painel…</p>
          ) : state.isError ? (
            <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
              <p className="font-bold">Não consegui carregar seus dados agora.</p>
              <button type="button" className={`${btnPrimary} mx-auto mt-4 flex`} onClick={() => state.refetch()}>
                Tentar de novo
              </button>
            </div>
          ) : (
            views[view]
          )}

          <PanelFooter lang={platformLang} onOpen={go} />
        </main>
      </div>

      {/* Navegação inferior mobile */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border)] bg-[var(--surface)] pb-safe lg:hidden"
        aria-label="Navegação rápida">
        <div className="grid grid-cols-5">
          {[
            { view: "dashboard" as View, label: "Início", icon: LayoutDashboard },
            { view: "catalogo" as View, label: "Mini Apps", icon: ShoppingBag },
            { view: "meusapps" as View, label: "Meus Apps", icon: Package },
            { view: "campanha" as View, label: "Campanha", icon: Megaphone },
          ].map((item) => (
            <button key={item.view} type="button" onClick={() => go(item.view)}
              aria-current={view === item.view ? "page" : undefined}
              className={`flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-bold ${view === item.view ? "text-[var(--accent)]" : "text-[var(--dim)]"}`}>
              <item.icon className="h-6 w-6" aria-hidden />
              {item.label}
            </button>
          ))}
          <button type="button" onClick={() => setMenuOpen(true)}
            className="flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-bold text-[var(--dim)]"
            aria-label="Mais opções do menu">
            <Menu className="h-6 w-6" aria-hidden />
            Mais
          </button>
        </div>
      </nav>

      {/* Menu completo mobile */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu completo">
          <div className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-3xl bg-[var(--surface)] p-4 pb-safe">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-lg font-extrabold">Emerald Mini Apps</p>
              <button type="button" className={btnGhost} aria-label="Fechar menu" onClick={() => setMenuOpen(false)}>
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {NAV.map((item) => (
                <button key={item.view} type="button" onClick={() => go(item.view)}
                  className={`flex items-center gap-2 rounded-2xl border p-3.5 text-left font-semibold ${view === item.view ? "border-[var(--accent)] bg-[var(--surface-alt)]" : "border-[var(--border)]"}`}>
                  <item.icon className="h-5 w-5 shrink-0 text-[var(--accent)]" aria-hidden />
                  <span className="flex-1">{item.label}</span>
                  {item.badge && (
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-white ${
                      item.view === "bastidores" && isLiveNow() ? "bg-red-600" : "bg-[var(--accent)]"
                    }`}>
                      {item.view === "bastidores" && isLiveNow() ? "AO VIVO" : item.badge}
                    </span>
                  )}
                </button>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--border)] pt-4">
              <span className="flex items-center gap-2 font-semibold">
                <Globe className="h-5 w-5 text-[var(--dim)]" aria-hidden /> Idioma
              </span>
              {LANGS.map((l) => (
                <button key={l.id} type="button" aria-pressed={platformLang === l.id}
                  aria-label={`Idioma da plataforma: ${l.label}`}
                  onClick={() => changeLang(l.id)}
                  className={`rounded-full px-3 py-1.5 text-xs font-extrabold uppercase ${
                    platformLang === l.id
                      ? "bg-[var(--accent)] text-[var(--on-accent)]"
                      : "border border-[var(--border)]"
                  }`}>
                  {l.id}
                </button>
              ))}
              <button type="button" className={`${btnGhost} ml-auto`}
                onClick={() => { setMenuOpen(false); setLoggedOut(true); }}>
                <LogOut className="h-5 w-5" aria-hidden /> Sair da conta
              </button>
            </div>
          </div>
        </div>
      )}

      {previewTheme && (
        <PreviewModal theme={previewTheme} lang={platformLang} onClose={() => setPreviewTheme(null)}
          onPersonalize={() => { setPreviewTheme(null); openEditor(previewTheme); }} />
      )}

      {toast && (
        <div role="status" className="fixed inset-x-4 bottom-24 z-[60] mx-auto max-w-md rounded-2xl bg-[var(--accent-deep)] px-4 py-3 text-center font-semibold text-white shadow-xl lg:bottom-8">
          {toast}
        </div>
      )}
    </div>
  );
}

/**
 * Rodapé do painel — aparece no fim de todas as telas, nos 4 idiomas.
 * E-mail, CNPJ e nomes da empresa não mudam com o idioma.
 */
function PanelFooter({ lang, onOpen }: { lang: Lang; onOpen: (v: View) => void }) {
  const t = {
    pt: {
      privacy: "Política de Privacidade",
      terms: "Termos de Uso",
      developed: "Desenvolvido por Emerald Perfect Technology",
      rights: "CNPJ 57.601.632/0001-28 — Software proprietário · Todos os direitos reservados",
    },
    es: {
      privacy: "Política de Privacidad",
      terms: "Términos de Uso",
      developed: "Desarrollado por Emerald Perfect Technology",
      rights: "CNPJ 57.601.632/0001-28 — Software propietario · Todos los derechos reservados",
    },
    en: {
      privacy: "Privacy Policy",
      terms: "Terms of Use",
      developed: "Developed by Emerald Perfect Technology",
      rights: "CNPJ 57.601.632/0001-28 — Proprietary software · All rights reserved",
    },
    it: {
      privacy: "Informativa sulla Privacy",
      terms: "Termini di Utilizzo",
      developed: "Sviluppato da Emerald Perfect Technology",
      rights: "CNPJ 57.601.632/0001-28 — Software proprietario · Tutti i diritti riservati",
    },
  }[lang];
  return (
    <footer className="mt-10 border-t border-[var(--border)] pt-5 pb-2 text-center text-xs leading-relaxed text-[var(--dim)]" data-no-translate>
      <p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm font-semibold">
        <button type="button" className="min-h-0 underline decoration-dotted underline-offset-4 hover:text-[var(--accent)]"
          onClick={() => onOpen("privacidade")}>
          {t.privacy}
        </button>
        <span aria-hidden>·</span>
        <button type="button" className="min-h-0 underline decoration-dotted underline-offset-4 hover:text-[var(--accent)]"
          onClick={() => onOpen("termos")}>
          {t.terms}
        </button>
      </p>
      <p className="mt-1.5">
        <a className="font-semibold hover:text-[var(--accent)]"
          href="mailto:emeraldperfect.vendas@gmail.com">
          emeraldperfect.vendas@gmail.com
        </a>
      </p>
      <p className="mt-1.5">{t.developed}</p>
      <p>{t.rights}</p>
      <p>© 2026 Emerald Agency</p>
    </footer>
  );
}

interface LegalDoc {
  title: string;
  updated: string;
  intro: string;
  sections: Array<[string, string[]]>;
}

const LEGAL_COPY: Record<"privacidade" | "termos", Record<Lang, LegalDoc>> = {
  privacidade: {
    pt: {
      title: "Política de Privacidade",
      updated: "Última atualização: 27 de dezembro de 2026.",
      intro:
        "Esta política explica, em linguagem simples, quais dados a Emerald Agency coleta, para que usa e quais são os seus direitos. A Emerald Agency é um produto da Emerald Perfect Technology, CNPJ 57.601.632/0001-28. Dúvidas: emeraldperfect.vendas@gmail.com.",
      sections: [
        ["1. Quais dados coletamos", [
          "Dados da sua conta: nome, e-mail, telefone (se você informar), nome de usuário do link público e idioma da plataforma.",
          "Dados do seu trabalho no painel: mini apps que você cria e publica, páginas de vendas geradas, funil, temas criados, progresso no treinamento e no guia, voto na enquete e ajustes que você salva.",
          "Dados que você cola no painel, como links de checkout, ID de pixel e domínio registrado. Esses dados são seus e ficam salvos para o seu uso.",
          "Dados técnicos básicos de acesso (como tipo de aparelho e navegador), necessários para a plataforma funcionar e ficar segura.",
        ]],
        ["2. Para que usamos seus dados", [
          "Para você entrar na conta, criar e publicar seus mini apps e páginas, e continuar de onde parou.",
          "Para mostrar seu progresso, suas páginas e seus assinantes dentro do painel.",
          "Para melhorar a plataforma, corrigir erros e proteger contra fraude e abuso.",
          "Para enviar avisos importantes da sua conta. Mensagens de divulgação só com a sua permissão, e você pode cancelar quando quiser.",
        ]],
        ["3. O que não fazemos", [
          "Não vendemos seus dados pessoais.",
          "Não compartilhamos seus dados com anunciantes. O pixel e as campanhas são ligados por você, nas suas próprias contas de anúncio, e seguem as regras daquelas plataformas.",
          "Não pedimos sua senha por e-mail, WhatsApp ou telefone.",
        ]],
        ["4. Com quem compartilhamos", [
          "Com fornecedores que fazem a plataforma funcionar (hospedagem, envio de e-mail e processamento de pagamento da sua assinatura), sempre só com o necessário para cada serviço.",
          "Quando a lei exigir, por ordem de autoridade competente.",
        ]],
        ["5. Seus clientes e assinantes", [
          "Quando alguém compra um mini app seu, o pagamento acontece no seu checkout (a plataforma de pagamento que você escolher). Os dados do comprador ficam com você e com aquela plataforma, seguindo a política dela.",
          "Você é responsável por cuidar dos dados dos seus clientes e por responder aos pedidos deles.",
        ]],
        ["6. Cookies e armazenamento no aparelho", [
          "Usamos o armazenamento do seu navegador para lembrar o idioma escolhido e manter você conectado. Sem isso, o painel não funciona direito.",
          "Você pode apagar esses dados nas configurações do navegador; o idioma salvo na sua conta continua valendo.",
        ]],
        ["7. Segurança e tempo de guarda", [
          "Protegemos os dados com acesso restrito e boas práticas de segurança. Nenhum sistema é 100% seguro, mas tratamos qualquer incidente com rapidez e transparência.",
          "Guardamos seus dados enquanto sua conta estiver ativa. Se você encerrar a conta, apagamos ou anonimizamos o que não precisarmos guardar por obrigação legal.",
        ]],
        ["8. Seus direitos (LGPD)", [
          "Você pode pedir, a qualquer momento e de graça: confirmar se tratamos seus dados, ver uma cópia, corrigir dados errados, apagar dados desnecessários e saber com quem compartilhamos.",
          "Para exercer qualquer direito, escreva para emeraldperfect.vendas@gmail.com. Respondemos em até 15 dias.",
        ]],
        ["9. Crianças e adolescentes", [
          "A plataforma é para maiores de 18 anos. Não coletamos dados de crianças de propósito; se isso acontecer, apagamos assim que soubermos.",
        ]],
        ["10. Mudanças nesta política", [
          "Se algo importante mudar, avisamos no painel ou por e-mail antes de valer. A data no topo desta página mostra a versão atual.",
        ]],
        ["11. Contato", [
          "Emerald Perfect Technology — CNPJ 57.601.632/0001-28. E-mail: emeraldperfect.vendas@gmail.com.",
        ]],
      ],
    },
    es: {
      title: "Política de Privacidad",
      updated: "Última actualización: 27 de diciembre de 2026.",
      intro:
        "Esta política explica, en lenguaje simple, qué datos recopila Emerald Agency, para qué los usa y cuáles son tus derechos. Emerald Agency es un producto de Emerald Perfect Technology, CNPJ 57.601.632/0001-28. Dudas: emeraldperfect.vendas@gmail.com.",
      sections: [
        ["1. Qué datos recopilamos", [
          "Datos de tu cuenta: nombre, correo, teléfono (si lo informas), nombre de usuario del enlace público e idioma de la plataforma.",
          "Datos de tu trabajo en el panel: mini apps que creas y publicas, páginas de ventas generadas, embudo, temas creados, progreso en el entrenamiento y en la guía, voto en la encuesta y ajustes que guardas.",
          "Datos que pegas en el panel, como enlaces de checkout, ID de pixel y dominio registrado. Esos datos son tuyos y quedan guardados para tu uso.",
          "Datos técnicos básicos de acceso (como tipo de dispositivo y navegador), necesarios para que la plataforma funcione y sea segura.",
        ]],
        ["2. Para qué usamos tus datos", [
          "Para que entres a tu cuenta, crees y publiques tus mini apps y páginas, y sigas donde quedaste.",
          "Para mostrar tu progreso, tus páginas y tus suscriptores dentro del panel.",
          "Para mejorar la plataforma, corregir errores y proteger contra fraude y abuso.",
          "Para enviar avisos importantes de tu cuenta. Mensajes de divulgación solo con tu permiso, y puedes cancelarlos cuando quieras.",
        ]],
        ["3. Lo que no hacemos", [
          "No vendemos tus datos personales.",
          "No compartimos tus datos con anunciantes. El pixel y las campañas los conectas tú, en tus propias cuentas de anuncios, y siguen las reglas de esas plataformas.",
          "No pedimos tu contraseña por correo, WhatsApp ni teléfono.",
        ]],
        ["4. Con quién compartimos", [
          "Con proveedores que hacen funcionar la plataforma (hospedaje, envío de correo y procesamiento del pago de tu suscripción), siempre solo con lo necesario para cada servicio.",
          "Cuando la ley lo exija, por orden de una autoridad competente.",
        ]],
        ["5. Tus clientes y suscriptores", [
          "Cuando alguien compra una mini app tuya, el pago ocurre en tu checkout (la plataforma de pago que elijas). Los datos del comprador quedan contigo y con esa plataforma, según su política.",
          "Eres responsable de cuidar los datos de tus clientes y de responder a sus pedidos.",
        ]],
        ["6. Cookies y almacenamiento en el dispositivo", [
          "Usamos el almacenamiento de tu navegador para recordar el idioma elegido y mantener tu sesión. Sin eso, el panel no funciona bien.",
          "Puedes borrar esos datos en la configuración del navegador; el idioma guardado en tu cuenta sigue valiendo.",
        ]],
        ["7. Seguridad y tiempo de guarda", [
          "Protegemos los datos con acceso restringido y buenas prácticas de seguridad. Ningún sistema es 100% seguro, pero tratamos cualquier incidente con rapidez y transparencia.",
          "Guardamos tus datos mientras tu cuenta esté activa. Si cierras la cuenta, borramos o anonimizamos lo que no debamos guardar por obligación legal.",
        ]],
        ["8. Tus derechos", [
          "Puedes pedir, en cualquier momento y gratis: confirmar si tratamos tus datos, ver una copia, corregir datos incorrectos, borrar datos innecesarios y saber con quién compartimos.",
          "Para ejercer cualquier derecho, escribe a emeraldperfect.vendas@gmail.com. Respondemos en hasta 15 días.",
        ]],
        ["9. Niños y adolescentes", [
          "La plataforma es para mayores de 18 años. No recopilamos datos de niños a propósito; si ocurre, los borramos en cuanto lo sepamos.",
        ]],
        ["10. Cambios en esta política", [
          "Si algo importante cambia, avisamos en el panel o por correo antes de que valga. La fecha al inicio de esta página muestra la versión actual.",
        ]],
        ["11. Contacto", [
          "Emerald Perfect Technology — CNPJ 57.601.632/0001-28. Correo: emeraldperfect.vendas@gmail.com.",
        ]],
      ],
    },
    en: {
      title: "Privacy Policy",
      updated: "Last updated: December 27, 2026.",
      intro:
        "This policy explains, in plain language, what data Emerald Agency collects, why we use it and what your rights are. Emerald Agency is a product of Emerald Perfect Technology, CNPJ 57.601.632/0001-28. Questions: emeraldperfect.vendas@gmail.com.",
      sections: [
        ["1. What data we collect", [
          "Account data: name, email, phone (if you provide it), public-link username and platform language.",
          "Your work in the panel: mini apps you create and publish, generated sales pages, funnel, created themes, training and guide progress, poll vote and settings you save.",
          "Data you paste into the panel, such as checkout links, pixel ID and registered domain. That data is yours and stays saved for your use.",
          "Basic technical access data (such as device and browser type), needed for the platform to work and stay secure.",
        ]],
        ["2. How we use your data", [
          "So you can sign in, create and publish your mini apps and pages, and pick up where you left off.",
          "To show your progress, pages and subscribers inside the panel.",
          "To improve the platform, fix errors and protect against fraud and abuse.",
          "To send important account notices. Marketing messages only with your permission, and you can opt out at any time.",
        ]],
        ["3. What we do not do", [
          "We do not sell your personal data.",
          "We do not share your data with advertisers. You connect the pixel and campaigns yourself, in your own ad accounts, under those platforms' rules.",
          "We never ask for your password by email, WhatsApp or phone.",
        ]],
        ["4. Who we share with", [
          "Providers that make the platform run (hosting, email delivery and subscription payment processing), always only with what each service needs.",
          "When the law requires it, by order of a competent authority.",
        ]],
        ["5. Your customers and subscribers", [
          "When someone buys one of your mini apps, payment happens in your checkout (the payment platform you choose). Buyer data stays with you and that platform, under its policy.",
          "You are responsible for looking after your customers' data and answering their requests.",
        ]],
        ["6. Cookies and on-device storage", [
          "We use your browser storage to remember your chosen language and keep you signed in. Without it, the panel does not work properly.",
          "You can delete that data in your browser settings; the language saved in your account still applies.",
        ]],
        ["7. Security and retention", [
          "We protect data with restricted access and good security practices. No system is 100% secure, but we handle any incident quickly and transparently.",
          "We keep your data while your account is active. If you close your account, we delete or anonymize anything we do not need to keep by law.",
        ]],
        ["8. Your rights", [
          "You can ask, at any time and free of charge: to confirm whether we process your data, to see a copy, to correct wrong data, to delete unnecessary data and to know who we share with.",
          "To exercise any right, write to emeraldperfect.vendas@gmail.com. We reply within 15 days.",
        ]],
        ["9. Children and teenagers", [
          "The platform is for people over 18. We do not knowingly collect children's data; if it happens, we delete it as soon as we learn of it.",
        ]],
        ["10. Changes to this policy", [
          "If something important changes, we will let you know in the panel or by email before it takes effect. The date at the top of this page shows the current version.",
        ]],
        ["11. Contact", [
          "Emerald Perfect Technology — CNPJ 57.601.632/0001-28. Email: emeraldperfect.vendas@gmail.com.",
        ]],
      ],
    },
    it: {
      title: "Informativa sulla Privacy",
      updated: "Ultimo aggiornamento: 27 dicembre 2026.",
      intro:
        "Questa informativa spiega, in linguaggio semplice, quali dati Emerald Agency raccoglie, per cosa li usa e quali sono i tuoi diritti. Emerald Agency è un prodotto di Emerald Perfect Technology, CNPJ 57.601.632/0001-28. Domande: emeraldperfect.vendas@gmail.com.",
      sections: [
        ["1. Quali dati raccogliamo", [
          "Dati del tuo account: nome, email, telefono (se lo fornisci), nome utente del link pubblico e lingua della piattaforma.",
          "Dati del tuo lavoro nel pannello: mini app che crei e pubblichi, pagine di vendita generate, funnel, temi creati, progressi nella formazione e nella guida, voto nel sondaggio e impostazioni che salvi.",
          "Dati che incolli nel pannello, come link di checkout, ID pixel e dominio registrato. Questi dati sono tuoi e restano salvati per il tuo uso.",
          "Dati tecnici di base di accesso (come tipo di dispositivo e browser), necessari perché la piattaforma funzioni e resti sicura.",
        ]],
        ["2. Per cosa usiamo i tuoi dati", [
          "Per farti entrare nell'account, creare e pubblicare le tue mini app e pagine, e riprendere da dove hai lasciato.",
          "Per mostrarti i tuoi progressi, le tue pagine e i tuoi abbonati dentro il pannello.",
          "Per migliorare la piattaforma, correggere errori e proteggere da frodi e abusi.",
          "Per inviare avvisi importanti sul tuo account. Messaggi promozionali solo con il tuo permesso, e puoi cancellarti quando vuoi.",
        ]],
        ["3. Cosa non facciamo", [
          "Non vendiamo i tuoi dati personali.",
          "Non condividiamo i tuoi dati con gli inserzionisti. Il pixel e le campagne li colleghi tu, sui tuoi account pubblicitari, e seguono le regole di quelle piattaforme.",
          "Non chiediamo la tua password via email, WhatsApp o telefono.",
        ]],
        ["4. Con chi condividiamo", [
          "Con i fornitori che fanno funzionare la piattaforma (hosting, invio email e elaborazione del pagamento del tuo abbonamento), sempre solo con il necessario per ciascun servizio.",
          "Quando la legge lo richiede, per ordine dell'autorità competente.",
        ]],
        ["5. I tuoi clienti e abbonati", [
          "Quando qualcuno compra una tua mini app, il pagamento avviene nel tuo checkout (la piattaforma di pagamento che scegli). I dati dell'acquirente restano con te e con quella piattaforma, secondo la sua informativa.",
          "Sei responsabile di custodire i dati dei tuoi clienti e di rispondere alle loro richieste.",
        ]],
        ["6. Cookie e archiviazione sul dispositivo", [
          "Usiamo l'archiviazione del tuo browser per ricordare la lingua scelta e mantenerti connesso. Senza, il pannello non funziona bene.",
          "Puoi cancellare questi dati nelle impostazioni del browser; la lingua salvata nel tuo account continua a valere.",
        ]],
        ["7. Sicurezza e tempi di conservazione", [
          "Proteggiamo i dati con accesso limitato e buone pratiche di sicurezza. Nessun sistema è sicuro al 100%, ma trattiamo qualsiasi incidente con rapidità e trasparenza.",
          "Conserviamo i tuoi dati finché il tuo account è attivo. Se chiudi l'account, cancelliamo o rendiamo anonimo ciò che non dobbiamo conservare per obbligo di legge.",
        ]],
        ["8. I tuoi diritti (LGPD)", [
          "Puoi chiedere, in qualsiasi momento e gratis: confermare se trattiamo i tuoi dati, vederne una copia, correggere dati sbagliati, cancellare dati non necessari e sapere con chi li condividiamo.",
          "Per esercitare qualsiasi diritto, scrivi a emeraldperfect.vendas@gmail.com. Rispondiamo entro 15 giorni.",
        ]],
        ["9. Bambini e adolescenti", [
          "La piattaforma è per i maggiori di 18 anni. Non raccogliamo dati di bambini di proposito; se succede, li cancelliamo appena lo sappiamo.",
        ]],
        ["10. Modifiche a questa informativa", [
          "Se cambia qualcosa di importante, ti avvisiamo nel pannello o via email prima che entri in vigore. La data in cima a questa pagina mostra la versione attuale.",
        ]],
        ["11. Contatto", [
          "Emerald Perfect Technology — CNPJ 57.601.632/0001-28. Email: emeraldperfect.vendas@gmail.com.",
        ]],
      ],
    },
  },
  termos: {
    pt: {
      title: "Termos de Uso",
      updated: "Última atualização: 27 de dezembro de 2026.",
      intro:
        "Estes termos são o acordo entre você e a Emerald Perfect Technology (CNPJ 57.601.632/0001-28) para usar a Emerald Agency. Ao criar a conta ou usar o painel, você concorda com eles. Dúvidas: emeraldperfect.vendas@gmail.com.",
      sections: [
        ["1. O que é a Emerald Agency", [
          "Uma plataforma para você criar mini aplicativos, páginas de vendas, funis e criativos com ajuda de inteligência artificial, personalizar com a sua marca e vender pelo seu próprio checkout.",
          "Algumas áreas podem ser demonstração ou simulação (por exemplo, resultados de campanha de exemplo). Quando for demonstração, isso aparece escrito na tela e nada é cobrado por ela.",
        ]],
        ["2. Sua conta", [
          "Você precisa ter 18 anos ou mais e informar dados verdadeiros.",
          "Sua senha é pessoal: não compartilhe. Tudo que acontecer na sua conta é responsabilidade sua; avise a gente se suspeitar de uso indevido.",
          "Você pode encerrar a conta quando quiser, escrevendo para emeraldperfect.vendas@gmail.com.",
        ]],
        ["3. Licença de uso e revenda", [
          "Com a assinatura ativa, você pode criar mini apps a partir dos temas da plataforma, colocar sua marca e vender o acesso aos seus clientes.",
          "A licença é sua e não pode ser repassada: você não pode vender, alugar ou ceder sua conta, nem revender o acesso à plataforma para terceiros montarem os próprios mini apps.",
          "O conteúdo dos temas (aulas, textos, capas e áudios) continua sendo da Emerald Perfect Technology; você recebe o direito de vendê-lo dentro dos seus mini apps enquanto a assinatura estiver ativa.",
        ]],
        ["4. Suas vendas e seu checkout", [
          "As vendas dos seus mini apps acontecem no seu checkout, na plataforma de pagamento que você escolher. O dinheiro das vendas é seu, seguindo as regras e taxas daquela plataforma.",
          "Você define o preço, responde pelo atendimento aos seus clientes e cumpre as leis que valem para o que você vende (incluindo impostos e direitos do consumidor).",
          "Nada de promessa de ganho garantido, resultado milagroso ou afirmação falsa nos seus anúncios e páginas. Além de errado, isso pode derrubar suas contas de anúncio e sua conta aqui.",
        ]],
        ["5. Anúncios e pixel", [
          "Campanhas no Meta, no Google ou em outra plataforma rodam nas suas contas de anúncio e gastam o seu orçamento. A IA monta e sugere; quem aprova e responde pelo gasto é você.",
          "Confira sempre público, orçamento e criativo antes de aprovar. A Emerald não se responsabiliza por gasto em conta de anúncio sua.",
        ]],
        ["6. Assinatura, pagamento e reembolso", [
          "O valor e o período da assinatura aparecem na hora da compra, antes de você pagar.",
          "Você tem 7 dias corridos, a partir da compra, para desistir e receber 100% do valor de volta, conforme o Código de Defesa do Consumidor. É só escrever para emeraldperfect.vendas@gmail.com.",
          "Depois desse prazo, o cancelamento vale para o próximo período, sem multa, e o acesso continua até o fim do período já pago.",
          "Se o pagamento atrasar, podemos pausar o acesso até a regularização.",
        ]],
        ["7. O que não pode", [
          "Usar a plataforma para golpe, spam, conteúdo ilegal, que viole direitos de outras pessoas ou que engane consumidores.",
          "Tentar invadir, copiar o código, sobrecarregar ou burlar os limites da plataforma.",
          "Usar a marca Emerald Agency como se fosse sua, ou dizer que a Emerald aprova o seu produto.",
        ]],
        ["8. Disponibilidade e mudanças", [
          "Trabalhamos para a plataforma ficar no ar e melhorar sempre, mas podem acontecer paradas para manutenção e falhas. Avisamos as paradas planejadas com antecedência quando der.",
          "Podemos atualizar temas, funções e estes termos. Mudanças importantes são avisadas no painel ou por e-mail antes de valerem.",
        ]],
        ["9. Responsabilidade", [
          "A plataforma é uma ferramenta: resultado de vendas depende do seu produto, preço, criativo e público, e não é garantido.",
          "Na medida permitida pela lei, nossa responsabilidade total fica limitada ao valor que você pagou pela assinatura nos 12 meses anteriores ao fato.",
        ]],
        ["10. Encerramento", [
          "Podemos suspender ou encerrar contas que violem estes termos, com aviso quando for possível. Você pode baixar seus dados antes, escrevendo para o nosso e-mail.",
        ]],
        ["11. Lei e foro", [
          "Vale a lei brasileira. Fica eleito o foro do domicílio do consumidor para resolver qualquer disputa, conforme a lei.",
        ]],
        ["12. Contato", [
          "Emerald Perfect Technology — CNPJ 57.601.632/0001-28. E-mail: emeraldperfect.vendas@gmail.com.",
        ]],
      ],
    },
    es: {
      title: "Términos de Uso",
      updated: "Última actualización: 27 de diciembre de 2026.",
      intro:
        "Estos términos son el acuerdo entre tú y Emerald Perfect Technology (CNPJ 57.601.632/0001-28) para usar Emerald Agency. Al crear la cuenta o usar el panel, aceptas estos términos. Dudas: emeraldperfect.vendas@gmail.com.",
      sections: [
        ["1. Qué es Emerald Agency", [
          "Una plataforma para crear mini aplicaciones, páginas de ventas, embudos y creativos con ayuda de inteligencia artificial, personalizarlos con tu marca y vender por tu propio checkout.",
          "Algunas áreas pueden ser demostración o simulación (por ejemplo, resultados de campaña de ejemplo). Cuando sea demostración, aparece escrito en la pantalla y no se cobra nada por ella.",
        ]],
        ["2. Tu cuenta", [
          "Necesitas tener 18 años o más e informar datos verdaderos.",
          "Tu contraseña es personal: no la compartas. Todo lo que ocurra en tu cuenta es tu responsabilidad; avísanos si sospechas un uso indebido.",
          "Puedes cerrar la cuenta cuando quieras, escribiendo a emeraldperfect.vendas@gmail.com.",
        ]],
        ["3. Licencia de uso y reventa", [
          "Con la suscripción activa, puedes crear mini apps a partir de los temas de la plataforma, poner tu marca y vender el acceso a tus clientes.",
          "La licencia es tuya y no se puede traspasar: no puedes vender, alquilar ni ceder tu cuenta, ni revender el acceso a la plataforma para que terceros armen sus propias mini apps.",
          "El contenido de los temas (lecciones, textos, portadas y audios) sigue siendo de Emerald Perfect Technology; recibes el derecho de venderlo dentro de tus mini apps mientras la suscripción esté activa.",
        ]],
        ["4. Tus ventas y tu checkout", [
          "Las ventas de tus mini apps ocurren en tu checkout, en la plataforma de pago que elijas. El dinero de las ventas es tuyo, según las reglas y tasas de esa plataforma.",
          "Tú defines el precio, respondes por la atención a tus clientes y cumples las leyes que valen para lo que vendes (incluidos impuestos y derechos del consumidor).",
          "Nada de promesas de ganancia garantizada, resultados milagrosos o afirmaciones falsas en tus anuncios y páginas. Además de estar mal, eso puede tumbar tus cuentas de anuncios y tu cuenta aquí.",
        ]],
        ["5. Anuncios y pixel", [
          "Las campañas en Meta, Google u otra plataforma corren en tus cuentas de anuncios y gastan tu presupuesto. La IA arma y sugiere; quien aprueba y responde por el gasto eres tú.",
          "Revisa siempre público, presupuesto y creativo antes de aprobar. Emerald no se responsabiliza por gastos en tu cuenta de anuncios.",
        ]],
        ["6. Suscripción, pago y reembolso", [
          "El valor y el período de la suscripción aparecen al momento de la compra, antes de pagar.",
          "Tienes 7 días corridos, desde la compra, para desistir y recibir el 100% del valor de vuelta. Solo escribe a emeraldperfect.vendas@gmail.com.",
          "Después de ese plazo, la cancelación vale para el próximo período, sin multa, y el acceso sigue hasta el fin del período ya pagado.",
          "Si el pago se atrasa, podemos pausar el acceso hasta la regularización.",
        ]],
        ["7. Lo que no se puede", [
          "Usar la plataforma para estafas, spam, contenido ilegal, que viole derechos de otras personas o que engañe a consumidores.",
          "Intentar invadir, copiar el código, sobrecargar o burlar los límites de la plataforma.",
          "Usar la marca Emerald Agency como si fuera tuya, o decir que Emerald aprueba tu producto.",
        ]],
        ["8. Disponibilidad y cambios", [
          "Trabajamos para que la plataforma esté en línea y mejore siempre, pero pueden ocurrir paradas de mantenimiento y fallas. Avisamos las paradas planificadas con anticipación cuando se pueda.",
          "Podemos actualizar temas, funciones y estos términos. Los cambios importantes se avisan en el panel o por correo antes de valer.",
        ]],
        ["9. Responsabilidad", [
          "La plataforma es una herramienta: el resultado de ventas depende de tu producto, precio, creativo y público, y no está garantizado.",
          "En la medida permitida por la ley, nuestra responsabilidad total se limita al valor que pagaste por la suscripción en los 12 meses anteriores al hecho.",
        ]],
        ["10. Cierre", [
          "Podemos suspender o cerrar cuentas que violen estos términos, con aviso cuando sea posible. Puedes descargar tus datos antes, escribiendo a nuestro correo.",
        ]],
        ["11. Ley y foro", [
          "Vale la ley brasileña. Queda elegido el foro del domicilio del consumidor para resolver cualquier disputa, conforme a la ley.",
        ]],
        ["12. Contacto", [
          "Emerald Perfect Technology — CNPJ 57.601.632/0001-28. Correo: emeraldperfect.vendas@gmail.com.",
        ]],
      ],
    },
    en: {
      title: "Terms of Use",
      updated: "Last updated: December 27, 2026.",
      intro:
        "These terms are the agreement between you and Emerald Perfect Technology (CNPJ 57.601.632/0001-28) for using Emerald Agency. By creating an account or using the panel, you agree to them. Questions: emeraldperfect.vendas@gmail.com.",
      sections: [
        ["1. What Emerald Agency is", [
          "A platform for creating mini apps, sales pages, funnels and creatives with the help of artificial intelligence, branding them as your own and selling through your own checkout.",
          "Some areas may be demos or simulations (for example, sample campaign results). When something is a demo, it says so on screen and nothing is charged for it.",
        ]],
        ["2. Your account", [
          "You must be 18 or older and provide true information.",
          "Your password is personal: do not share it. Everything that happens in your account is your responsibility; tell us if you suspect misuse.",
          "You can close your account at any time by writing to emeraldperfect.vendas@gmail.com.",
        ]],
        ["3. License to use and resell", [
          "With an active subscription, you may create mini apps from the platform themes, apply your brand and sell access to your customers.",
          "The license is yours and cannot be transferred: you may not sell, rent or assign your account, nor resell platform access for third parties to build their own mini apps.",
          "Theme content (lessons, texts, covers and audios) remains the property of Emerald Perfect Technology; you receive the right to sell it inside your mini apps while your subscription is active.",
        ]],
        ["4. Your sales and your checkout", [
          "Sales of your mini apps happen in your checkout, on the payment platform you choose. Sales money is yours, under that platform's rules and fees.",
          "You set the price, handle support for your customers and comply with the laws that apply to what you sell (including taxes and consumer rights).",
          "No guaranteed-income promises, miracle results or false claims in your ads and pages. Besides being wrong, that can get your ad accounts and your account here shut down.",
        ]],
        ["5. Ads and pixel", [
          "Campaigns on Meta, Google or other platforms run in your ad accounts and spend your budget. The AI builds and suggests; you approve and are responsible for the spend.",
          "Always check audience, budget and creative before approving. Emerald is not responsible for spend in your ad account.",
        ]],
        ["6. Subscription, payment and refunds", [
          "The subscription price and period are shown at purchase time, before you pay.",
          "You have 7 calendar days from purchase to change your mind and receive 100% of your money back. Just write to emeraldperfect.vendas@gmail.com.",
          "After that period, cancellation applies to the next period, with no penalty, and access continues until the end of the period already paid.",
          "If payment is late, we may pause access until it is settled.",
        ]],
        ["7. What is not allowed", [
          "Using the platform for scams, spam, illegal content, content that violates other people's rights or that deceives consumers.",
          "Trying to break in, copy the code, overload or bypass the platform's limits.",
          "Using the Emerald Agency brand as if it were yours, or claiming Emerald endorses your product.",
        ]],
        ["8. Availability and changes", [
          "We work to keep the platform online and improving, but maintenance downtime and failures can happen. We announce planned downtime in advance when possible.",
          "We may update themes, features and these terms. Important changes are announced in the panel or by email before they take effect.",
        ]],
        ["9. Liability", [
          "The platform is a tool: sales results depend on your product, price, creative and audience, and are not guaranteed.",
          "To the extent permitted by law, our total liability is limited to what you paid for the subscription in the 12 months before the event.",
        ]],
        ["10. Termination", [
          "We may suspend or close accounts that violate these terms, with notice when possible. You can download your data beforehand by writing to our email.",
        ]],
        ["11. Governing law", [
          "Brazilian law applies. The courts of the consumer's domicile are chosen to resolve any dispute, as provided by law.",
        ]],
        ["12. Contact", [
          "Emerald Perfect Technology — CNPJ 57.601.632/0001-28. Email: emeraldperfect.vendas@gmail.com.",
        ]],
      ],
    },
    it: {
      title: "Termini di Utilizzo",
      updated: "Ultimo aggiornamento: 27 dicembre 2026.",
      intro:
        "Questi termini sono l'accordo tra te ed Emerald Perfect Technology (CNPJ 57.601.632/0001-28) per usare Emerald Agency. Creando l'account o usando il pannello, li accetti. Domande: emeraldperfect.vendas@gmail.com.",
      sections: [
        ["1. Cos'è Emerald Agency", [
          "Una piattaforma per creare mini applicazioni, pagine di vendita, funnel e creatività con l'aiuto dell'intelligenza artificiale, personalizzarle con il tuo brand e vendere tramite il tuo checkout.",
          "Alcune aree possono essere dimostrazione o simulazione (per esempio, risultati di campagna di esempio). Quando è una dimostrazione, è scritto sullo schermo e non viene addebitato nulla.",
        ]],
        ["2. Il tuo account", [
          "Devi avere 18 anni o più e fornire dati veri.",
          "La tua password è personale: non condividerla. Tutto ciò che accade nel tuo account è tua responsabilità; avvisaci se sospetti un uso indebito.",
          "Puoi chiudere l'account quando vuoi, scrivendo a emeraldperfect.vendas@gmail.com.",
        ]],
        ["3. Licenza d'uso e rivendita", [
          "Con l'abbonamento attivo, puoi creare mini app dai temi della piattaforma, mettere il tuo brand e vendere l'accesso ai tuoi clienti.",
          "La licenza è tua e non può essere ceduta: non puoi vendere, affittare o cedere il tuo account, né rivendere l'accesso alla piattaforma perché terzi creino le proprie mini app.",
          "Il contenuto dei temi (lezioni, testi, copertine e audio) resta di Emerald Perfect Technology; ricevi il diritto di venderlo dentro le tue mini app finché l'abbonamento è attivo.",
        ]],
        ["4. Le tue vendite e il tuo checkout", [
          "Le vendite delle tue mini app avvengono nel tuo checkout, sulla piattaforma di pagamento che scegli. Il denaro delle vendite è tuo, secondo le regole e le tariffe di quella piattaforma.",
          "Sei tu a definire il prezzo, rispondi dell'assistenza ai tuoi clienti e rispetti le leggi che valgono per ciò che vendi (incluse tasse e diritti dei consumatori).",
          "Niente promesse di guadagno garantito, risultati miracolosi o affermazioni false nei tuoi annunci e pagine. Oltre a essere sbagliato, può far chiudere i tuoi account pubblicitari e il tuo account qui.",
        ]],
        ["5. Annunci e pixel", [
          "Le campagne su Meta, Google o altre piattaforme girano sui tuoi account pubblicitari e spendono il tuo budget. L'IA crea e suggerisce; chi approva e risponde della spesa sei tu.",
          "Controlla sempre pubblico, budget e creatività prima di approvare. Emerald non è responsabile delle spese sul tuo account pubblicitario.",
        ]],
        ["6. Abbonamento, pagamento e rimborso", [
          "Il valore e il periodo dell'abbonamento appaiono al momento dell'acquisto, prima di pagare.",
          "Hai 7 giorni di calendario, dall'acquisto, per recedere e ricevere il 100% dell'importo, secondo il Codice di Difesa del Consumatore brasiliano. Basta scrivere a emeraldperfect.vendas@gmail.com.",
          "Dopo questo termine, la cancellazione vale per il periodo successivo, senza penale, e l'accesso continua fino alla fine del periodo già pagato.",
          "Se il pagamento è in ritardo, possiamo sospendere l'accesso fino alla regolarizzazione.",
        ]],
        ["7. Cosa non è consentito", [
          "Usare la piattaforma per truffe, spam, contenuti illegali, che violino i diritti di altre persone o che ingannino i consumatori.",
          "Tentare di violare, copiare il codice, sovraccaricare o aggirare i limiti della piattaforma.",
          "Usare il marchio Emerald Agency come se fosse tuo, o dire che Emerald approva il tuo prodotto.",
        ]],
        ["8. Disponibilità e modifiche", [
          "Lavoriamo perché la piattaforma resti online e migliori sempre, ma possono esserci fermi per manutenzione e guasti. Avvisiamo i fermi programmati in anticipo quando possibile.",
          "Possiamo aggiornare temi, funzioni e questi termini. Le modifiche importanti vengono comunicate nel pannello o via email prima di entrare in vigore.",
        ]],
        ["9. Responsabilità", [
          "La piattaforma è uno strumento: il risultato delle vendite dipende dal tuo prodotto, prezzo, creatività e pubblico, e non è garantito.",
          "Nei limiti consentiti dalla legge, la nostra responsabilità totale è limitata all'importo che hai pagato per l'abbonamento nei 12 mesi precedenti al fatto.",
        ]],
        ["10. Chiusura", [
          "Possiamo sospendere o chiudere account che violano questi termini, con preavviso quando possibile. Puoi scaricare i tuoi dati prima, scrivendo alla nostra email.",
        ]],
        ["11. Legge e foro", [
          "Vale la legge brasiliana. È eletto il foro del domicilio del consumatore per risolvere qualsiasi controversia, secondo la legge.",
        ]],
        ["12. Contatto", [
          "Emerald Perfect Technology — CNPJ 57.601.632/0001-28. Email: emeraldperfect.vendas@gmail.com.",
        ]],
      ],
    },
  },
};

/** Página legal completa (Privacidade ou Termos), no idioma da plataforma. */
function LegalView({ kind, lang, onBack, onOpen }: {
  kind: "privacidade" | "termos";
  lang: Lang;
  onBack: () => void;
  onOpen: (v: View) => void;
}) {
  const doc = LEGAL_COPY[kind][lang];
  const back = lang === "es" ? "Volver" : lang === "en" ? "Back" : lang === "it" ? "Indietro" : "Voltar";
  const other: View = kind === "privacidade" ? "termos" : "privacidade";
  const otherLabel = LEGAL_COPY[other][lang].title;
  return (
    <article className="mx-auto max-w-3xl" data-no-translate>
      <button type="button" className={btnGhost} onClick={onBack}>
        <ChevronLeft className="h-5 w-5" aria-hidden /> {back}
      </button>
      <div className="mt-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-8">
        <h2 className="text-3xl font-extrabold tracking-tight">{doc.title}</h2>
        <p className="mt-1 text-sm font-semibold text-[var(--dim)]">{doc.updated}</p>
        <p className="mt-4 leading-relaxed">{doc.intro}</p>
        {doc.sections.map(([heading, paragraphs]) => (
          <section key={heading} className="mt-6">
            <h3 className="text-lg font-extrabold">{heading}</h3>
            {paragraphs.map((p) => (
              <p key={p} className="mt-2 leading-relaxed text-[var(--text)]">{p}</p>
            ))}
          </section>
        ))}
        <div className="mt-8 flex flex-wrap gap-2 border-t border-[var(--border)] pt-5">
          <button type="button" className={btnGhost} onClick={() => onOpen(other)}>
            {otherLabel}
          </button>
          <a className={btnGhost} href="mailto:emeraldperfect.vendas@gmail.com">
            emeraldperfect.vendas@gmail.com
          </a>
        </div>
      </div>
    </article>
  );
}

/**
 * Duração real da aula narrada (soma dos trechos de áudio gravados),
 * para a lista bater com o player. Trecho sem áudio cai na estimativa
 * pelo tamanho do texto.
 */
function scenesSeconds(scenes: LessonScene[], lang: Lang): number {
  return scenes.reduce(
    (acc, s) =>
      acc +
      s.segments.reduce((sum, id) => {
        const seg = AUDIO_SEGMENTS_BY_LANG[lang][id];
        return sum + (seg ? seg.duration : 6);
      }, 0),
    0,
  );
}

const fmtTime = (s: number) => {
  const t = Math.max(0, Math.floor(s));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
};

/** Frases curtas da narração: a legenda mostra uma frase por vez. */
function splitSentences(text: string): string[] {
  const parts = text.match(/[^.!?…]+[.!?…]+["”)]?\s*|[^.!?…]+$/g) ?? [text];
  return parts.map((p) => p.trim()).filter(Boolean);
}

interface PlaylistSegment {
  id: string;
  scene: number;
  /** Arquivo sprite que contém o trecho. */
  src: string;
  /** Posição do trecho dentro do sprite, em bytes. */
  offset: number;
  /** Tamanho do trecho, em bytes. */
  length: number;
  duration: number;
}

/**
 * Os trechos de narração vivem colados em poucos arquivos "sprite" por
 * idioma (um MP3 por trecho passava do limite de arquivos publicados).
 * Cada trecho já está sem ID3/frame Info dentro do sprite, então fatiar
 * os bytes dele e colar os trechos da aula reproduz exatamente o MP3
 * único de antes: mesma narração, mesma duração, legenda e cena
 * sincronizadas pelos mesmos tempos.
 *
 * A fatia é pedida com Range (só os bytes do trecho). Se o servidor
 * ignorar o Range e mandar o sprite inteiro, ele fica em cache e os
 * próximos trechos são fatiados dele, sem baixar de novo.
 */
const spriteBufferCache = new Map<string, Promise<ArrayBuffer>>();
const segmentUrlCache = new Map<string, Promise<string>>();

async function fetchSegmentBytes(seg: PlaylistSegment): Promise<ArrayBuffer> {
  const cached = spriteBufferCache.get(seg.src);
  if (cached) {
    const buf = await cached;
    return buf.slice(seg.offset, seg.offset + seg.length);
  }
  const res = await fetch(seg.src, {
    headers: { Range: `bytes=${seg.offset}-${seg.offset + seg.length - 1}` },
  });
  if (res.status === 206) {
    const buf = await res.arrayBuffer();
    if (buf.byteLength !== seg.length) {
      throw new Error(`Trecho ${seg.id} veio incompleto`);
    }
    return buf;
  }
  if (!res.ok) throw new Error(`Falha ao carregar o trecho ${seg.id}`);
  const whole = res.arrayBuffer();
  spriteBufferCache.set(seg.src, whole);
  const buf = await whole;
  if (seg.offset + seg.length > buf.byteLength) {
    throw new Error(`Trecho ${seg.id} fora do arquivo de áudio`);
  }
  return buf.slice(seg.offset, seg.offset + seg.length);
}

/**
 * Junta os trechos da aula num único MP3 (blob) e devolve a URL dele.
 * Tocar um arquivo só, do começo ao fim, evita a pausa a cada troca de
 * trecho que alguns navegadores fazem ao trocar o `src` do <audio>.
 */
async function buildLessonAudio(playlist: PlaylistSegment[]): Promise<string> {
  // O primeiro trecho de cada sprite vai sozinho: se o servidor ignorar o
  // Range, o sprite inteiro entra no cache antes dos demais trechos dele,
  // e nenhum arquivo é baixado duas vezes.
  const seenSprites = new Set<string>();
  const firstIndexes: number[] = [];
  playlist.forEach((seg, i) => {
    if (!seenSprites.has(seg.src)) {
      seenSprites.add(seg.src);
      firstIndexes.push(i);
    }
  });
  const parts: (ArrayBuffer | undefined)[] = playlist.map(() => undefined);
  await Promise.all(
    firstIndexes.map(async (i) => {
      const seg = playlist[i];
      if (seg) parts[i] = await fetchSegmentBytes(seg);
    }),
  );
  await Promise.all(
    playlist.map(async (seg, i) => {
      if (!parts[i]) parts[i] = await fetchSegmentBytes(seg);
    }),
  );
  const ready = parts.filter((part): part is ArrayBuffer => part !== undefined);
  if (ready.length !== playlist.length) {
    throw new Error("Não foi possível montar o áudio da aula");
  }
  return URL.createObjectURL(new Blob(ready, { type: "audio/mpeg" }));
}

/** URL (blob) de um trecho só, para a reserva trecho a trecho. */
function segmentObjectUrl(seg: PlaylistSegment): Promise<string> {
  const key = `${seg.src}:${seg.offset}`;
  let pending = segmentUrlCache.get(key);
  if (!pending) {
    pending = fetchSegmentBytes(seg).then((buf) =>
      URL.createObjectURL(new Blob([buf], { type: "audio/mpeg" })),
    );
    segmentUrlCache.set(key, pending);
  }
  return pending;
}

/**
 * Player limpo estilo podcast, nas cores da Emerald: capa sem texto com
 * play grande; ao tocar, a capa vira a cena ilustrada da narração (ícone
 * grande do tema/cena, título da cena e tópicos com check aparecendo
 * sincronizados), com transição suave entre cenas. Abaixo: título da
 * aula, nome do mini app, progresso fino e legenda de uma frase por vez.
 * A narração é áudio real gravado (arquivos MP3): os trechos da aula são
 * colados num MP3 único e tocados por um elemento <audio>, direto, sem
 * parar entre trechos e sem depender da voz instalada no navegador.
 * Não toca sozinho ao abrir: o play grande é o gesto que libera o som.
 */
function LessonPlayer({ title, appName, badge, scenes, lang, presenter = false, video }: {
  title: string; appName: string; badge: string; scenes: LessonScene[]; lang: Lang;
  // Só o treinamento passa presenter: a apresentadora da Emerald.
  // Aulas dos mini apps seguem voz + cenas, sem apresentadora.
  presenter?: boolean;
  // Vídeo gerado dela falando (aula principal PT): o vídeo é a mídia da
  // aula — voz, boca e relógio vêm dele, sem MP3 por baixo. Sem vídeo,
  // ela fica fixa piscando e quem narra é o áudio gravado.
  video?: PresenterVideo;
}) {
  // A chave inclui o idioma e o texto: trocar de idioma com a aula aberta
  // remonta o MP3 único com a narração e as legendas do novo idioma.
  const scenesKey = `${lang}|` + scenes.map((s) => `${s.segments.join(",")}:${s.text}`).join("|");
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const stableScenes = useMemo(() => scenes, [scenesKey]);
  const playlist = useMemo<PlaylistSegment[]>(
    () =>
      stableScenes.flatMap((s, sceneIdx) =>
        s.segments.flatMap((id) => {
          const seg = AUDIO_SEGMENTS_BY_LANG[lang][id];
          return seg
            ? [{ id, scene: sceneIdx, src: seg.src, offset: seg.offset, length: seg.length, duration: seg.duration }]
            : [];
        }),
      ),
    [stableScenes],
  );
  const segStarts = useMemo(() => {
    const out: number[] = [];
    let acc = 0;
    for (const seg of playlist) { out.push(acc); acc += seg.duration; }
    return out;
  }, [playlist]);
  const audioTotal = (segStarts[segStarts.length - 1] ?? 0) +
    (playlist[playlist.length - 1]?.duration ?? 0);
  const total = video ? video.duration : audioTotal;
  const sceneStarts = useMemo(
    () =>
      video
        ? video.sceneStarts
        : stableScenes.map((_, sceneIdx) => {
            const at = playlist.findIndex((seg) => seg.scene === sceneIdx);
            return at >= 0 ? (segStarts[at] ?? 0) : audioTotal;
          }),
    [video, stableScenes, playlist, segStarts, audioTotal],
  );
  const sceneSentences = useMemo(
    () => stableScenes.map((s) => splitSentences(s.text)),
    [stableScenes],
  );

  const [sceneIdx, setSceneIdx] = useState(0);
  const [sentenceIdx, setSentenceIdx] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const [muted, setMuted] = useState(false);
  const [captions, setCaptions] = useState(true);
  const [audioError, setAudioError] = useState(false);
  const [ready, setReady] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  // Mídia da aula: <audio> da narração ou <video> da apresentadora falando.
  const audioRef = useRef<HTMLMediaElement>(null);
  const segRef = useRef(0);
  const playingRef = useRef(false);
  const endedRef = useRef(false);
  const pendingOffsetRef = useRef<number | null>(null);
  // "single": MP3 único da aula (caminho normal). "segments": reserva,
  // trecho a trecho, só se montar o arquivo único falhar.
  const modeRef = useRef<"single" | "segments">("single");
  const readyRef = useRef(false);
  const pendingPlayRef = useRef(false);
  const pendingSeekRef = useRef<number | null>(null);
  const objectUrlRef = useRef<string | null>(null);

  function syncFromTime(time: number) {
    const t = Math.min(Math.max(time, 0), total);
    setElapsed(t);
    let scene = 0;
    for (let i = 0; i < sceneStarts.length; i++) {
      if (t >= (sceneStarts[i] ?? 0)) scene = i;
    }
    setSceneIdx(scene);
    const sceneStart = sceneStarts[scene] ?? 0;
    const sceneEnd = sceneStarts[scene + 1] ?? total;
    const progress = sceneEnd > sceneStart ? (t - sceneStart) / (sceneEnd - sceneStart) : 0;
    const sentences = sceneSentences[scene] ?? [];
    const words = sentences.map((s) => s.split(/\s+/).filter(Boolean).length);
    const totalWords = words.reduce((a, w) => a + w, 0) || 1;
    let sentence = 0;
    let acc = 0;
    for (let j = 0; j < words.length; j++) {
      if (progress >= acc / totalWords) sentence = j;
      acc += words[j] ?? 0;
    }
    setSentenceIdx(sentence);
  }

  // Reserva trecho a trecho (só se montar o MP3 único falhar).
  function loadSegment(idx: number, offset: number) {
    const seg = playlist[idx];
    const audio = audioRef.current;
    if (!seg || !audio) return;
    segRef.current = idx;
    // Só agenda seek quando há deslocamento: buscar 0 no meio do play()
    // interrompe a reprodução em alguns navegadores.
    pendingOffsetRef.current = offset > 0.05 ? offset : null;
    const segKey = `${seg.src}:${seg.offset}`;
    if (audio.dataset.segId !== segKey || !audio.src) {
      audio.dataset.segId = segKey;
      // Limpa o trecho anterior enquanto a fatia nova carrega, para o
      // play() não retomar o trecho velho; startPlayback espera o src.
      audio.pause();
      audio.removeAttribute("src");
      void segmentObjectUrl(seg)
        .then((url) => {
          const el = audioRef.current;
          if (!el || segRef.current !== idx || el.dataset.segId !== segKey) return;
          el.src = url;
          if (pendingPlayRef.current || playingRef.current) {
            pendingPlayRef.current = false;
            startPlayback();
          }
        })
        .catch(() => {
          playingRef.current = false;
          pendingPlayRef.current = false;
          setPlaying(false);
          setAudioError(true);
        });
    } else if (audio.readyState >= 1 && offset > 0.05) {
      audio.currentTime = offset;
      pendingOffsetRef.current = null;
    }
    // Pré-carrega a fatia do próximo trecho para a troca ser sem buraco.
    const next = playlist[idx + 1];
    if (next) void segmentObjectUrl(next).catch(() => undefined);
    syncFromTime((segStarts[idx] ?? 0) + offset);
  }

  function startPlayback() {
    const audio = audioRef.current;
    if (!audio || playlist.length === 0) {
      setAudioError(true);
      return;
    }
    setAudioError(false);
    playingRef.current = true;
    setPlaying(true);
    if (!readyRef.current || (modeRef.current === "segments" && !audio.src)) {
      // Arquivo único ainda montando (ou fatia do trecho carregando):
      // toca assim que ficar pronto.
      pendingPlayRef.current = true;
      return;
    }
    void audio.play().catch((err: unknown) => {
      const name = err instanceof DOMException ? err.name : "";
      if (name === "AbortError") {
        // Um seek ou troca de trecho interrompeu o play(): tenta de novo
        // se a aula ainda deve estar tocando, sem mostrar erro.
        window.setTimeout(() => {
          const el = audioRef.current;
          if (playingRef.current && el?.paused && !endedRef.current) {
            void el.play().catch(() => undefined);
          }
        }, 200);
        return;
      }
      playingRef.current = false;
      pendingPlayRef.current = false;
      setPlaying(false);
      setAudioError(true);
    });
  }

  function play() {
    if (ended) {
      setEnded(false);
      endedRef.current = false;
      seek(0, false);
    }
    startPlayback();
  }

  function pause() {
    audioRef.current?.pause();
    playingRef.current = false;
    pendingPlayRef.current = false;
    setPlaying(false);
  }

  function finish() {
    playingRef.current = false;
    pendingPlayRef.current = false;
    setPlaying(false);
    setEnded(true);
    endedRef.current = true;
    syncFromTime(total);
  }

  function advanceSegment() {
    const next = segRef.current + 1;
    if (next < playlist.length) {
      loadSegment(next, 0);
      if (playingRef.current) startPlayback();
    } else {
      finish();
    }
  }

  function seek(seconds: number, autoplay: boolean = playingRef.current) {
    if (playlist.length === 0) return;
    const target = Math.min(Math.max(seconds, 0), Math.max(total - 0.1, 0));
    setEnded(false);
    endedRef.current = false;
    if (modeRef.current === "single") {
      const audio = audioRef.current;
      if (readyRef.current && audio) {
        audio.currentTime = target;
      } else {
        pendingSeekRef.current = target;
      }
      syncFromTime(target);
    } else {
      let idx = 0;
      for (let i = 0; i < segStarts.length; i++) {
        if (target >= (segStarts[i] ?? 0)) idx = i;
      }
      loadSegment(idx, target - (segStarts[idx] ?? 0));
    }
    if (autoplay) startPlayback();
  }

  function goScene(scene: number) {
    const clamped = Math.min(Math.max(scene, 0), stableScenes.length - 1);
    seek(sceneStarts[clamped] ?? 0);
  }

  function toggleMute() {
    const next = !muted;
    setMuted(next);
    if (audioRef.current) audioRef.current.muted = next;
  }

  function fullscreen() {
    const el = containerRef.current;
    if (el?.requestFullscreen) void el.requestFullscreen().catch(() => undefined);
  }

  // Ao abrir, monta o MP3 único da aula (sem tocar) e para o som ao fechar.
  // Se montar falhar, cai para a reserva trecho a trecho. Com vídeo da
  // apresentadora, não há MP3: o <video> já nasce com src e o
  // onLoadedMetadata dele marca pronto (e dispara play/seek pendentes).
  useEffect(() => {
    let cancelled = false;
    const audio = audioRef.current;
    if (video) {
      modeRef.current = "single";
      return () => {
        audio?.pause();
        playingRef.current = false;
      };
    }
    buildLessonAudio(playlist)
      .then((url) => {
        if (cancelled) {
          URL.revokeObjectURL(url);
          return;
        }
        objectUrlRef.current = url;
        modeRef.current = "single";
        readyRef.current = true;
        setReady(true);
        const el = audioRef.current;
        if (!el) return;
        el.src = url;
        if (pendingSeekRef.current !== null) {
          const at = pendingSeekRef.current;
          pendingSeekRef.current = null;
          el.addEventListener(
            "loadedmetadata",
            () => {
              el.currentTime = at;
            },
            { once: true },
          );
        }
        if (pendingPlayRef.current) {
          pendingPlayRef.current = false;
          startPlayback();
        }
      })
      .catch(() => {
        if (cancelled) return;
        modeRef.current = "segments";
        readyRef.current = true;
        setReady(true);
        const at = pendingSeekRef.current;
        pendingSeekRef.current = null;
        if (at !== null && at > 0) seek(at, false);
        else loadSegment(0, 0);
        if (pendingPlayRef.current) {
          pendingPlayRef.current = false;
          startPlayback();
        }
      });
    return () => {
      cancelled = true;
      audio?.pause();
      playingRef.current = false;
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Vigia: se o navegador pausar sozinho no meio da aula (buffer, troca de
  // trecho), retoma o play sem a pessoa precisar clicar de novo.
  useEffect(() => {
    const id = window.setInterval(() => {
      const audio = audioRef.current;
      if (!audio || !playingRef.current || endedRef.current) return;
      if (!readyRef.current) return;
      if (audio.ended) {
        if (modeRef.current === "segments") advanceSegment();
        return;
      }
      if (audio.paused && audio.readyState >= 2) {
        void audio.play().catch(() => undefined);
      }
    }, 2000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const scene = stableScenes[sceneIdx] ?? stableScenes[0]!;
  const caption = sceneSentences[sceneIdx]?.[sentenceIdx] ?? scene.text;
  const progressPct = total > 0 ? Math.min((elapsed / total) * 100, 100) : 0;
  // Cena ilustrada: aparece assim que a aula começa (tocando, pausada no
  // meio ou terminada); antes do primeiro play, a capa limpa aprovada.
  const started = playing || elapsed > 0 || ended;
  const sceneStartAt = sceneStarts[sceneIdx] ?? 0;
  const sceneEndAt = sceneStarts[sceneIdx + 1] ?? total;
  const sceneProgress = ended
    ? 1
    : sceneEndAt > sceneStartAt
      ? Math.min(Math.max((elapsed - sceneStartAt) / (sceneEndAt - sceneStartAt), 0), 1)
      : 0;
  const visiblePoints = scene.points.filter(
    (_, i) => sceneProgress >= i / Math.max(scene.points.length, 1),
  ).length;
  const pillBtn =
    "inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs font-bold text-white/85 hover:bg-white/[0.12]";
  const roundBtn =
    "flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 disabled:opacity-35";
  // Tópicos da cena atual, revelados conforme a fala avança.
  const scenePoints = (
    <span key={sceneIdx} className="scene-enter min-w-0 flex-1">
      <span className="inline-block rounded-full bg-[#c9a227] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-[#3a2c05]">
        {scene.kicker}
      </span>
      <span className="mt-2 block break-normal text-base font-extrabold leading-snug [hyphens:none] min-[420px]:text-lg sm:text-2xl">
        {scene.title}
      </span>
      <span className="mt-3 block space-y-1.5">
        {scene.points.map((point, i) => (
          <span key={point}
            className={`flex items-start gap-2 break-normal text-xs font-semibold leading-snug text-white/95 transition-all duration-500 [hyphens:none] min-[420px]:text-[13px] sm:text-[15px] ${
              i < visiblePoints ? "translate-y-0 opacity-100" : "translate-y-1.5 opacity-0"
            }`}>
            <span className="mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-[#c9a227] text-[#3a2c05]">
              <Check className="h-3 w-3" strokeWidth={3.5} aria-hidden />
            </span>
            {point}
          </span>
        ))}
      </span>
    </span>
  );
  // Pontinhos das cenas + indicador de estado, nos cantos do palco.
  const stageCorners = (
    <>
      <span className="absolute bottom-4 left-5 flex items-center gap-1.5 sm:left-8">
        {stableScenes.map((s, i) => (
          <span key={`${s.kicker}-${i}`}
            className={`h-1.5 rounded-full transition-all duration-500 ${
              i === sceneIdx ? "w-5 bg-[#f3d97b]" : i < sceneIdx ? "w-1.5 bg-white/70" : "w-1.5 bg-white/30"
            }`} />
        ))}
      </span>
      <span className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-sm">
        {ended
          ? <RotateCcw className="h-5 w-5" aria-hidden />
          : playing
            ? <Pause className="h-5 w-5" aria-hidden />
            : <Play className="ml-0.5 h-5 w-5" aria-hidden />}
      </span>
    </>
  );

  return (
    <div ref={containerRef}
      className="lesson-player mx-auto w-full max-w-2xl overflow-hidden rounded-3xl text-white shadow-xl ring-1 ring-black/10"
      style={{ background: "linear-gradient(180deg, #0a3527 0%, #06231a 100%)" }}
      role="region" aria-label={`Player da aula ${title}`}>
      {!video && (
        <audio ref={audioRef} preload="auto" aria-label={`Áudio da aula ${title}`}
          onLoadedMetadata={(e) => {
            if (pendingOffsetRef.current !== null) {
              e.currentTarget.currentTime = pendingOffsetRef.current;
              pendingOffsetRef.current = null;
            }
          }}
          onTimeUpdate={(e) => {
            if (modeRef.current === "single") {
              syncFromTime(e.currentTarget.currentTime);
              return;
            }
            if (pendingOffsetRef.current !== null) return;
            syncFromTime((segStarts[segRef.current] ?? 0) + e.currentTarget.currentTime);
          }}
          onEnded={() => {
            if (modeRef.current === "segments") advanceSegment();
            else finish();
          }}
          onError={() => {
            if (!audioRef.current?.src) return;
            playingRef.current = false;
            setPlaying(false);
            setAudioError(true);
          }} />
      )}
      {/* Capa limpa antes do play; tocando, vira a cena da narração.
          O palco inteiro é o botão de tocar/pausar. */}
      <div className={`lesson-cover relative w-full overflow-hidden ${presenter ? "min-h-64 sm:min-h-80" : "min-h-56 sm:min-h-64"}`}
        style={{ background: "linear-gradient(135deg, #064e3b 0%, #047857 52%, #0f766e 78%, #c9a227 135%)" }}>
        <span aria-hidden className="absolute -right-10 -top-14 h-48 w-48 rounded-full bg-[#f3d97b]/25 blur-2xl" />
        <span aria-hidden className="absolute -bottom-16 -left-8 h-44 w-44 rounded-full bg-black/20 blur-xl" />
        {presenter ? (
          /* Treinamento: apresentadora à esquerda o tempo todo (vídeo dela
             falando na aula principal PT; fixa piscando nas demais), play
             grande antes de começar e tópicos da cena depois. O <video>
             nunca remonta: é ele o relógio e a voz da aula. */
          <div className="relative flex min-h-64 items-center gap-3 px-4 py-4 sm:min-h-80 sm:gap-6 sm:px-8">
            {video ? (
              <span className="relative block h-56 w-42 shrink-0 overflow-hidden rounded-[1.25rem] bg-[#064e3b] shadow-2xl ring-1 ring-[#f3d97b]/60 min-[420px]:h-64 min-[420px]:w-48 sm:h-72 sm:w-54">
                <video
                  ref={(el) => { audioRef.current = el; }}
                  src={video.src} poster={video.poster}
                  preload="auto" playsInline muted={muted}
                  aria-label={`Vídeo da apresentadora da Emerald falando a aula ${title}`}
                  className="absolute inset-0 h-full w-full object-cover"
                  onLoadedMetadata={(e) => {
                    readyRef.current = true;
                    setReady(true);
                    if (pendingSeekRef.current !== null) {
                      e.currentTarget.currentTime = pendingSeekRef.current;
                      pendingSeekRef.current = null;
                    }
                    if (pendingPlayRef.current) {
                      pendingPlayRef.current = false;
                      startPlayback();
                    }
                  }}
                  onTimeUpdate={(e) => syncFromTime(e.currentTarget.currentTime)}
                  onEnded={() => finish()}
                  onError={() => {
                    playingRef.current = false;
                    setPlaying(false);
                    setAudioError(true);
                  }} />
                <PresenterBadge />
              </span>
            ) : (
              <PresenterAvatar className="h-56 w-42 shrink-0 min-[420px]:h-64 min-[420px]:w-48 sm:h-72 sm:w-54" />
            )}
            {!started ? (
              <span aria-hidden className="flex flex-1 items-center justify-center">
                <span className="flex h-20 w-20 items-center justify-center rounded-full bg-white text-[#064e3b] shadow-2xl">
                  <Play className="ml-1 h-9 w-9" aria-hidden />
                </span>
              </span>
            ) : (
              <>
                {scenePoints}
                {stageCorners}
              </>
            )}
          </div>
        ) : !started ? (
          <>
            <span aria-hidden className="absolute left-1/2 top-1/2 h-36 w-36 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/15" />
            <span aria-hidden className="absolute inset-0 flex items-center justify-center">
              <span className="flex h-20 w-20 items-center justify-center rounded-full bg-white text-[#064e3b] shadow-2xl">
                <Play className="ml-1 h-9 w-9" aria-hidden />
              </span>
            </span>
          </>
        ) : (
          <div className="relative flex min-h-56 items-center gap-3 px-4 py-5 sm:min-h-64 sm:gap-6 sm:px-8">
            <span aria-hidden className="relative flex h-20 w-20 shrink-0 items-center justify-center min-[420px]:h-28 min-[420px]:w-28 sm:h-36 sm:w-36">
              <span className="absolute inset-0 rounded-full border border-[#f3d97b]/35" />
              <span className="absolute inset-2.5 rounded-full border border-white/15" />
              <span className="absolute inset-5 rounded-full bg-white/10 shadow-inner" />
              <span className="relative flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#064e3b] shadow-xl min-[420px]:h-16 min-[420px]:w-16 sm:h-20 sm:w-20">
                <ThemeIcon name={scene.icon} className="h-9 w-9 sm:h-11 sm:w-11" />
              </span>
              {playing && (
                <span className="absolute inset-0 rounded-full border-2 border-white/25 motion-safe:animate-ping" />
              )}
            </span>
            {scenePoints}
            {stageCorners}
          </div>
        )}
        <button type="button" onClick={() => (playing ? pause() : play())}
          aria-label={ended ? `Assistir de novo: ${title}` : playing ? `Pausar aula ${title}` : `Assistir aula ${title}`}
          className="absolute inset-0 h-full w-full cursor-pointer" />
      </div>

      <div className="px-5 pt-5 text-center">
        <span className="inline-block rounded-full border border-[#c9a227]/45 bg-[#c9a227]/15 px-3 py-1 text-[11px] font-extrabold uppercase tracking-widest text-[#f3d97b]">
          {badge}
        </span>
        <p className="mx-auto mt-3 max-w-md text-xl font-extrabold leading-tight sm:text-2xl">{title}</p>
        <p className="mt-1.5 text-sm font-semibold text-white/65">
          {scene.kicker === badge ? appName : `${appName} · ${scene.kicker}`}
        </p>
      </div>

      <div className="mx-4 mt-4 rounded-2xl border border-white/10 bg-white/[0.06] px-4 pb-4 pt-3.5">
        <input type="range" min={0} max={Math.max(total, 1)} step={0.25}
          value={Math.min(elapsed, total)}
          aria-label="Progresso da aula"
          aria-valuetext={`${fmtTime(elapsed)} de ${fmtTime(total)}`}
          onChange={(e) => seek(Number(e.target.value))}
          className="lesson-range w-full"
          style={{
            background: `linear-gradient(to right, #e3c558 ${progressPct}%, rgba(255,255,255,0.18) ${progressPct}%)`,
          }} />
        <div className="mt-1.5 flex items-center justify-between text-xs font-bold tabular-nums text-white/80">
          <span>{fmtTime(elapsed)}</span>
          <span>{fmtTime(total)}</span>
        </div>
        <div className="mt-2 flex items-center justify-center gap-5">
          <button type="button" className={roundBtn} aria-label="Cena anterior"
            disabled={sceneIdx === 0}
            onClick={() => goScene(sceneIdx - 1)}>
            <SkipBack className="h-6 w-6" aria-hidden />
          </button>
          <button type="button"
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full text-white shadow-lg shadow-black/40"
            style={{ background: "linear-gradient(135deg, #10b981 0%, #047857 55%, #c9a227 145%)" }}
            aria-label={playing ? "Pausar" : ended ? "Assistir de novo" : "Tocar"}
            onClick={() => (playing ? pause() : play())}>
            {ended
              ? <RotateCcw className="h-8 w-8" aria-hidden />
              : playing
                ? <Pause className="h-8 w-8" aria-hidden />
                : <Play className="ml-1 h-8 w-8" aria-hidden />}
          </button>
          <button type="button" className={roundBtn} aria-label="Próxima cena"
            disabled={sceneIdx >= stableScenes.length - 1}
            onClick={() => goScene(sceneIdx + 1)}>
            <SkipForward className="h-6 w-6" aria-hidden />
          </button>
        </div>
      </div>

      {captions && (
        <p aria-live="polite"
          className="flex min-h-[3.5rem] items-center justify-center px-6 py-3 text-center text-[15px] font-medium leading-relaxed text-white/90">
          {caption}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-center gap-2 px-4 pb-3 pt-1">
        <button type="button" className={pillBtn} aria-label="Reiniciar aula"
          onClick={() => {
            setEnded(false);
            endedRef.current = false;
            seek(0, false);
            startPlayback();
          }}>
          <RotateCcw className="h-4 w-4" aria-hidden /> Reiniciar
        </button>
        <button type="button" className={pillBtn} aria-pressed={muted}
          aria-label={muted ? "Ligar a voz da narração" : "Desligar a voz da narração"}
          onClick={toggleMute}>
          {muted
            ? <VolumeX className="h-4 w-4" aria-hidden />
            : <Volume2 className="h-4 w-4" aria-hidden />}
          {muted ? "Voz desligada" : "Voz ligada"}
        </button>
        <button type="button" className={pillBtn} aria-pressed={captions}
          aria-label={captions ? "Desligar legenda" : "Ligar legenda"}
          onClick={() => setCaptions((c) => !c)}>
          Legenda {captions ? "ligada" : "desligada"}
        </button>
        <button type="button" className={pillBtn} aria-label="Tela cheia" onClick={fullscreen}>
          <Maximize className="h-4 w-4" aria-hidden /> Tela cheia
        </button>
      </div>

      <p className="px-4 pb-5 text-center text-[11px] font-semibold text-white/50" role="status">
        {audioError
          ? video
            ? "Não consegui tocar o vídeo desta aula. Confira sua conexão e o volume, e toque no play para tentar de novo."
            : "Não consegui tocar o áudio desta aula. Confira sua conexão e o volume, e toque no play para tentar de novo."
          : ended
            ? "Aula terminada — toque no play para ouvir de novo."
            : playing && !ready
              ? "Preparando a aula… já começa, sem precisar clicar de novo."
              : playing
                ? video
                  ? "Tocando agora · a apresentadora da Emerald está falando com você."
                  : presenter
                    ? "Tocando agora · a apresentadora da Emerald está narrando a aula."
                    : "Tocando agora · narração original, sem pessoa falando."
                : !ready
                  ? "Preparando a aula…"
                  : elapsed > 0
                    ? "Pausado — toque no play para continuar."
                    : video
                      ? "Toque no play: a apresentadora da Emerald fala a aula com você."
                      : presenter
                        ? "Toque no play: a apresentadora da Emerald narra a aula para você."
                        : "Toque no play para ouvir a aula · narração original, sem pessoa falando."}
      </p>
    </div>
  );
}

/**
 * Prévia simulando o mini app do cliente final, em duas visões:
 * - Dono (membro avaliando): as aulas abrem normalmente, para testar tudo.
 * - Cliente final: antes da compra as aulas ficam bloqueadas com cadeado;
 *   depois da compra (demonstração) elas liberam.
 */
function PreviewModal({ theme, lang, onClose, onPersonalize }: {
  theme: Theme; lang: Lang; onClose: () => void; onPersonalize: () => void;
}) {
  // Moldura de celular por padrão (é assim que o cliente final usa);
  // "Ampliar" abre maior no notebook e volta ao tamanho celular.
  const [expanded, setExpanded] = useState(false);
  const lessonWord = lang === "es" ? "Lección" : lang === "en" ? "Lesson" : lang === "it" ? "Lezione" : "Aula";
  const [tab, setTab] = useState<"inicio" | "aulas" | "quiz" | "progresso">("inicio");
  const [answers, setAnswers] = useState<number[]>([]);
  const [audience, setAudience] = useState<"dono" | "cliente">("dono");
  const [purchased, setPurchased] = useState(false);
  const [openLesson, setOpenLesson] = useState<number | null>(null);
  const [lockedLesson, setLockedLesson] = useState<number | null>(null);
  const [completed, setCompleted] = useState<number[]>([]);

  const unlocked = audience === "dono" || purchased;
  const lessonCount = theme.lessons;
  const lessonTitle = (i: number) =>
    MINI_LESSON_TITLES[lang][i % MINI_LESSON_TITLES[lang].length] ??
    (lang === "es" ? "Paso del camino" : lang === "en" ? "Step of the path" : lang === "it" ? "Passo del percorso" : "Passo do caminho");
  const lessonDuration = (i: number) =>
    `${Math.max(1, Math.round(scenesSeconds(miniLessonScenes(theme, i, lessonTitle(i), lessonCount, lang), lang) / 60))} min`;
  const firstOpen = Array.from({ length: lessonCount }, (_, i) => i).find((i) => !completed.includes(i)) ?? 0;
  const progressPct = Math.round((completed.length / lessonCount) * 100);

  const switchAudience = (next: "dono" | "cliente") => {
    setAudience(next);
    setOpenLesson(null);
    setLockedLesson(null);
  };
  const tapLesson = (i: number) => {
    if (!unlocked) {
      setLockedLesson(i);
      setOpenLesson(null);
      return;
    }
    setLockedLesson(null);
    setOpenLesson(i);
  };
  const buyDemo = () => {
    setPurchased(true);
    const target = lockedLesson ?? 0;
    setLockedLesson(null);
    setTab("aulas");
    setOpenLesson(target);
  };
  const completeLesson = (i: number) => {
    setCompleted((c) => (c.includes(i) ? c : [...c, i]));
    if (i + 1 < lessonCount) setOpenLesson(i + 1);
    else setOpenLesson(null);
  };

  const quiz = {
    pt: [
      { q: "Quanto tempo você tem por dia?", options: ["5 minutos", "15 minutos", "30 minutos ou mais"] },
      { q: "Você já tentou algo parecido antes?", options: ["Nunca tentei", "Tentei e parei", "Já faço, quero melhorar"] },
      { q: "O que você mais quer agora?", options: ["Começar do zero", "Criar o hábito", "Avançar mais rápido"] },
    ],
    es: [
      { q: "¿Cuánto tiempo tienes por día?", options: ["5 minutos", "15 minutos", "30 minutos o más"] },
      { q: "¿Ya probaste algo parecido antes?", options: ["Nunca lo probé", "Lo probé y paré", "Ya lo hago, quiero mejorar"] },
      { q: "¿Qué es lo que más quieres ahora?", options: ["Empezar desde cero", "Crear el hábito", "Avanzar más rápido"] },
    ],
    en: [
      { q: "How much time do you have per day?", options: ["5 minutes", "15 minutes", "30 minutes or more"] },
      { q: "Have you tried something like this before?", options: ["Never tried", "Tried and stopped", "Already doing it, want to improve"] },
      { q: "What do you want most right now?", options: ["Start from scratch", "Build the habit", "Move faster"] },
    ],
    it: [
      { q: "Quanto tempo hai al giorno?", options: ["5 minuti", "15 minuti", "30 minuti o più"] },
      { q: "Hai già provato qualcosa di simile prima?", options: ["Mai provato", "Provato e smesso", "Lo faccio già, voglio migliorare"] },
      { q: "Cosa vuoi di più in questo momento?", options: ["Iniziare da zero", "Creare l'abitudine", "Avanzare più in fretta"] },
    ],
  }[lang];
  const tabs = [
    { id: "inicio" as const, label: lang === "es" ? "Inicio" : lang === "en" ? "Home" : lang === "it" ? "Inizio" : "Início" },
    { id: "aulas" as const, label: lang === "es" ? "Lecciones" : lang === "en" ? "Lessons" : lang === "it" ? "Lezioni" : "Aulas" },
    { id: "quiz" as const, label: "Quiz" },
    { id: "progresso" as const, label: lang === "es" ? "Progreso" : lang === "en" ? "Progress" : lang === "it" ? "Progressi" : "Progresso" },
  ];
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/55 p-4" role="dialog" aria-modal="true"
      aria-label={`Prévia do mini app ${theme.names[lang]}`}>
      <div className={`mx-auto my-4 w-full rounded-3xl bg-[var(--surface)] p-4 transition-[max-width] ${expanded ? "max-w-4xl" : "max-w-md"}`}>
        <div className="mb-3 flex items-center justify-between gap-2">
          <p className="font-extrabold">Prévia: {theme.names[lang]}</p>
          <div className="flex shrink-0 gap-2">
            <button type="button" className={btnGhost} aria-pressed={expanded}
              onClick={() => setExpanded((v) => !v)}>
              {expanded
                ? <><Minimize2 className="h-5 w-5" aria-hidden /> Voltar ao tamanho celular</>
                : <><Maximize2 className="h-5 w-5" aria-hidden /> Ampliar</>}
            </button>
            <button type="button" className={btnGhost} aria-label="Fechar prévia" onClick={onClose}>
              <X className="h-5 w-5" aria-hidden />
            </button>
          </div>
        </div>

        <div className="mb-3 grid grid-cols-2 gap-2" role="group" aria-label="Quem está vendo a prévia">
          <button type="button" aria-pressed={audience === "dono"} onClick={() => switchAudience("dono")}
            className={`rounded-2xl px-3 py-2.5 text-sm font-extrabold ${audience === "dono" ? "bg-[var(--accent)] text-[var(--on-accent)]" : "border border-[var(--border)]"}`}>
            Visão do dono — testar
          </button>
          <button type="button" aria-pressed={audience === "cliente"} onClick={() => switchAudience("cliente")}
            className={`rounded-2xl px-3 py-2.5 text-sm font-extrabold ${audience === "cliente" ? "bg-[var(--accent)] text-[var(--on-accent)]" : "border border-[var(--border)]"}`}>
            Visão do cliente final
          </button>
        </div>
        <p className="mb-4 rounded-2xl bg-[var(--gold-soft)] px-3 py-2.5 text-sm font-semibold" role="status">
          {audience === "dono"
            ? "Você é o dono: aqui as aulas abrem normalmente para você testar tudo antes de vender."
            : purchased
              ? "Cliente final depois da compra (demonstração): as aulas estão liberadas."
              : "Cliente final antes da compra: as aulas ficam bloqueadas com cadeado. Ele só entra depois de comprar."}
        </p>

        <div className={`mx-auto w-full overflow-hidden rounded-[2rem] border-4 border-[#12241c] bg-white transition-[max-width] dark:border-black ${expanded ? "max-w-[640px]" : "max-w-[320px]"}`}>
          <Cover theme={theme} lang={lang} subtitle={theme.taglines[lang]} />
          <div className="min-h-[300px] p-4 text-[#12241c]">
            {tab === "inicio" && (
              <div className="space-y-3">
                <p className="font-bold">Olá! Que bom te ver por aqui.</p>
                <div className="rounded-2xl bg-[#eaf3ec] p-3">
                  <p className="text-xs font-bold uppercase tracking-wide text-[#047857]">
                    {unlocked ? "Continue de onde parou" : "Comece pela Aula 1"}
                  </p>
                  <p className="flex items-center gap-1.5 font-bold">
                    {!unlocked && <Lock className="h-4 w-4 shrink-0" aria-hidden />}
                    {lessonWord} {firstOpen + 1} — {lessonTitle(firstOpen)}
                  </p>
                  {unlocked ? (
                    <button type="button" className="mt-2 w-full rounded-xl py-2.5 font-extrabold text-white"
                      style={{ background: theme.colorA }}
                      onClick={() => { setTab("aulas"); tapLesson(firstOpen); }}>
                      {completed.length > 0 ? "Continuar aula" : "Abrir a Aula 1"}
                    </button>
                  ) : (
                    <>
                      <p className="mt-1 text-sm text-[#5b6f64]">
                        {lang === "es"
                          ? `Las ${lessonCount} lecciones se liberan justo después de la compra.`
                          : lang === "en"
                            ? `All ${lessonCount} lessons unlock right after purchase.`
                            : lang === "it"
                              ? `Tutte le ${lessonCount} lezioni si sbloccano subito dopo l'acquisto.`
                              : `As ${lessonCount} aulas liberam logo depois da compra.`}
                      </p>
                      <button type="button" className="mt-2 w-full rounded-xl py-2.5 font-extrabold text-white"
                        style={{ background: theme.colorA }} onClick={buyDemo}>
                        Comprar e liberar as aulas · {money(theme.price)}
                      </button>
                      <p className="mt-1 text-center text-[11px] font-semibold text-[#5b6f64]">Compra de demonstração — nada é cobrado aqui.</p>
                    </>
                  )}
                </div>
                <p className="text-sm text-[#5b6f64]" data-no-translate>
                  {lang === "es"
                    ? `${theme.modules} módulos · ${theme.lessons} lecciones · quiz de perfil · audios guiados`
                    : lang === "en"
                      ? `${theme.modules} modules · ${theme.lessons} lessons · profile quiz · guided audios`
                      : lang === "it"
                        ? `${theme.modules} moduli · ${theme.lessons} lezioni · quiz del profilo · audio guidati`
                        : `${theme.modules} módulos · ${theme.lessons} aulas · quiz de perfil · áudios guiados`}
                </p>
              </div>
            )}
            {tab === "aulas" && openLesson === null && lockedLesson === null && (
              <div className="space-y-2">
                {!unlocked && (
                  <p className="flex items-center gap-2 rounded-2xl bg-[#faf3dd] px-3 py-2.5 text-sm font-semibold">
                    <Lock className="h-4 w-4 shrink-0" aria-hidden />
                    Aulas bloqueadas: o cliente só abre depois de comprar.
                  </p>
                )}
                {Array.from({ length: lessonCount }, (_, i) => (
                  <button key={i} type="button" onClick={() => tapLesson(i)}
                    aria-label={unlocked
                      ? `Abrir ${lessonWord} ${i + 1} — ${lessonTitle(i)}`
                      : `${lessonWord} ${i + 1} — ${lessonTitle(i)} (bloqueada, libera após a compra)`}
                    className="flex w-full items-center gap-2 rounded-2xl border border-[#dce8df] px-3 py-2.5 text-left">
                    {!unlocked
                      ? <Lock className="h-5 w-5 shrink-0 text-[#b45309]" aria-hidden />
                      : completed.includes(i)
                        ? <CheckCircle2 className="h-5 w-5 shrink-0 text-[#047857]" aria-hidden />
                        : <PlayCircle className="h-5 w-5 shrink-0" style={{ color: theme.colorA }} aria-hidden />}
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold">{lessonWord} {i + 1} — {lessonTitle(i)}</span>
                      <span className="block text-xs text-[#5b6f64]">
                        {unlocked
                          ? `${lessonDuration(i)}${completed.includes(i) ? " · concluída" : ""} · toque para abrir`
                          : "Bloqueada — libera após a compra"}
                      </span>
                    </span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-[#5b6f64]" aria-hidden />
                  </button>
                ))}
              </div>
            )}
            {tab === "aulas" && lockedLesson !== null && (
              <div className="space-y-3 text-center">
                <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#faf3dd]">
                  <Lock className="h-8 w-8 text-[#b45309]" aria-hidden />
                </span>
                <p className="font-extrabold">
                  {lang === "es" ? `Lección ${lockedLesson + 1} bloqueada`
                    : lang === "en" ? `Lesson ${lockedLesson + 1} locked`
                    : lang === "it" ? `Lezione ${lockedLesson + 1} bloccata`
                    : `Aula ${lockedLesson + 1} bloqueada`}
                </p>
                <p className="text-sm text-[#5b6f64]">
                  {lang === "es"
                    ? `“${lessonTitle(lockedLesson)}” y todas las demás ${lessonCount - 1} lecciones solo se abren después de comprar ${theme.names[lang]}.`
                    : lang === "en"
                      ? `“${lessonTitle(lockedLesson)}” and all the other ${lessonCount - 1} lessons only open after buying ${theme.names[lang]}.`
                      : lang === "it"
                        ? `“${lessonTitle(lockedLesson)}” e tutte le altre ${lessonCount - 1} lezioni si aprono solo dopo l'acquisto di ${theme.names[lang]}.`
                        : `“${lessonTitle(lockedLesson)}” e todas as outras ${lessonCount - 1} aulas só abrem depois da compra do ${theme.names[lang]}.`}
                </p>
                <button type="button" className="w-full rounded-xl py-3 font-extrabold text-white"
                  style={{ background: theme.colorA }} onClick={buyDemo}>
                  Comprar agora · {money(theme.price)}
                </button>
                <p className="text-[11px] font-semibold text-[#5b6f64]">Compra de demonstração — nada é cobrado aqui. Na plataforma, o pagamento libera o acesso na hora.</p>
                <button type="button" className="w-full rounded-xl border border-[#dce8df] py-2.5 font-bold"
                  onClick={() => setLockedLesson(null)}>
                  Voltar para a lista de aulas
                </button>
              </div>
            )}
            {tab === "aulas" && openLesson !== null && (
              <div className="space-y-3">
                <button type="button" className="inline-flex items-center gap-1 font-bold" style={{ color: theme.colorA }}
                  onClick={() => setOpenLesson(null)} aria-label="Voltar para a lista de aulas">
                  <ChevronLeft className="h-5 w-5" aria-hidden /> Todas as aulas
                </button>
                <LessonPlayer key={`${theme.slug}-${openLesson}-${lang}`}
                  title={lessonTitle(openLesson)}
                  appName={theme.names[lang]}
                  lang={lang}
                  badge={`${lessonWord} ${openLesson + 1} ${lang === "en" ? "of" : lang === "it" ? "di" : "de"} ${lessonCount}`}
                  scenes={miniLessonScenes(theme, openLesson, lessonTitle(openLesson), lessonCount, lang)} />
                <p className="font-bold">Passo a passo desta aula</p>
                <ol className="space-y-2">
                  {miniLessonSteps(openLesson, lang).map((step, i) => (
                    <li key={step} className="flex gap-2 text-sm">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-extrabold text-white"
                        style={{ background: theme.colorA }}>{i + 1}</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
                <button type="button" className="w-full rounded-xl py-3 font-extrabold text-white"
                  style={{ background: theme.colorA }} onClick={() => completeLesson(openLesson)}>
                  {openLesson + 1 < lessonCount
                    ? lang === "es"
                      ? `Completar e ir a la Lección ${openLesson + 2}`
                      : lang === "en"
                        ? `Complete and go to Lesson ${openLesson + 2}`
                        : lang === "it"
                          ? `Completa e vai alla Lezione ${openLesson + 2}`
                          : `Concluir e ir para a Aula ${openLesson + 2}`
                    : "Concluir a última aula"}
                </button>
                {completed.includes(openLesson) && (
                  <p className="flex items-center justify-center gap-1 text-sm font-bold text-[#047857]">
                    <CheckCircle2 className="h-4 w-4" aria-hidden /> Aula concluída
                  </p>
                )}
              </div>
            )}
            {tab === "quiz" && (
              <div className="space-y-4">
                {answers.length < quiz.length ? (
                  <>
                    <p className="text-xs font-bold uppercase tracking-wide text-[#047857]">
                      {lang === "es"
                        ? `Quiz de perfil · pregunta ${answers.length + 1} de ${quiz.length}`
                        : lang === "en"
                          ? `Profile quiz · question ${answers.length + 1} of ${quiz.length}`
                          : lang === "it"
                            ? `Quiz del profilo · domanda ${answers.length + 1} di ${quiz.length}`
                            : `Quiz de perfil · pergunta ${answers.length + 1} de ${quiz.length}`}
                    </p>
                    <p className="font-bold">{quiz[answers.length]?.q}</p>
                    {quiz[answers.length]?.options.map((opt, i) => (
                      <button key={opt} type="button"
                        className="block w-full rounded-2xl border border-[#dce8df] px-3 py-3 text-left font-semibold"
                        onClick={() => setAnswers([...answers, i])}>
                        {opt}
                      </button>
                    ))}
                  </>
                ) : (
                  <div className="text-center">
                    <Sparkles className="mx-auto h-10 w-10 text-[#c9a227]" aria-hidden />
                    <p className="mt-2 font-extrabold">Seu perfil: Começo Guiado</p>
                    <p className="mt-1 text-sm text-[#5b6f64]">
                      Montamos um caminho curto para você: uma aula por dia, no seu tempo.
                    </p>
                    <button type="button" className="mt-3 rounded-xl px-4 py-2.5 font-extrabold text-white"
                      style={{ background: theme.colorA }} onClick={() => setTab("progresso")}>
                      Ver meu progresso
                    </button>
                  </div>
                )}
              </div>
            )}
            {tab === "progresso" && (
              unlocked ? (
                <div className="space-y-3 text-center">
                  <p className="text-5xl font-extrabold tabular-nums" style={{ color: theme.colorA }}>{progressPct}%</p>
                  <div className="h-3 overflow-hidden rounded-full bg-[#eaf3ec]" role="progressbar"
                    aria-valuenow={progressPct} aria-valuemin={0} aria-valuemax={100} aria-label="Progresso nas aulas">
                    <div className="h-full rounded-full transition-all" style={{ width: `${progressPct}%`, background: theme.colorA }} />
                  </div>
                  <p className="text-sm text-[#5b6f64]">
                    {lang === "es"
                      ? `${completed.length} de ${lessonCount} lecciones completadas`
                      : lang === "en"
                        ? `${completed.length} of ${lessonCount} lessons completed`
                        : lang === "it"
                          ? `${completed.length} di ${lessonCount} lezioni completate`
                          : `${completed.length} de ${lessonCount} aulas concluídas`}
                  </p>
                  <p className="rounded-2xl bg-[#faf3dd] p-3 text-sm font-semibold">
                    {completed.length === 0
                      ? "Comece pela Aula 1 — um passo por dia já muda tudo."
                      : "Você está indo bem. Um passo por dia já muda tudo."}
                  </p>
                  <button type="button" className="w-full rounded-xl py-2.5 font-extrabold text-white"
                    style={{ background: theme.colorA }}
                    onClick={() => { setTab("aulas"); tapLesson(firstOpen); }}>
                    {completed.length > 0 ? "Continuar de onde parei" : "Abrir a Aula 1"}
                  </button>
                </div>
              ) : (
                <div className="space-y-3 text-center">
                  <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#faf3dd]">
                    <Lock className="h-8 w-8 text-[#b45309]" aria-hidden />
                  </span>
                  <p className="font-extrabold">Progresso liberado após a compra</p>
                  <p className="text-sm text-[#5b6f64]">
                    {lang === "es"
                      ? `Después de comprar, el cliente sigue aquí las ${lessonCount} lecciones y continúa donde quedó.`
                      : lang === "en"
                        ? `After buying, the customer tracks all ${lessonCount} lessons here and continues where they left off.`
                        : lang === "it"
                          ? `Dopo l'acquisto, il cliente segue qui le ${lessonCount} lezioni e riprende da dove ha lasciato.`
                          : `Depois de comprar, o cliente acompanha aqui as ${lessonCount} aulas e continua de onde parou.`}
                  </p>
                  <button type="button" className="w-full rounded-xl py-3 font-extrabold text-white"
                    style={{ background: theme.colorA }} onClick={buyDemo}>
                    Comprar e liberar · {money(theme.price)}
                  </button>
                  <p className="text-[11px] font-semibold text-[#5b6f64]">Compra de demonstração — nada é cobrado aqui.</p>
                </div>
              )
            )}
          </div>
          <nav className="grid grid-cols-4 border-t border-[#dce8df] bg-white" aria-label="Abas do mini app">
            {tabs.map((t) => (
              <button key={t.id} type="button" onClick={() => setTab(t.id)} aria-pressed={tab === t.id}
                className={`py-3 text-xs font-extrabold ${tab === t.id ? "text-[#047857]" : "text-[#5b6f64]"}`}>
                {t.label}
              </button>
            ))}
          </nav>
        </div>
        <button type="button" className={`${btnPrimary} mt-4 w-full`} onClick={onPersonalize}>
          <Wand2 className="h-5 w-5" aria-hidden /> Quero esse com a minha marca
        </button>
        <p className="mt-2 text-center text-xs text-[var(--dim)]">
          Prévia de demonstração: dono testa com as aulas abertas; cliente final só entra depois da compra.
        </p>
      </div>
    </div>
  );
}
