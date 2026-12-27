import { integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";

// Mini app personalizado/publicado pelo usuário no protótipo (editor white-label).
export const myApps = sqliteTable("my_apps", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  themeSlug: text("theme_slug").notNull(),
  name: text("name").notNull(),
  subtitle: text("subtitle").notNull().default(""),
  description: text("description").notNull().default(""),
  brandName: text("brand_name").notNull().default(""),
  color: text("color").notNull().default("#047857"),
  logoInitials: text("logo_initials").notNull().default("EA"),
  bannerText: text("banner_text").notNull().default(""),
  price: real("price").notNull().default(27),
  checkoutUrl: text("checkout_url").notNull().default(""),
  pixelId: text("pixel_id").notNull().default(""),
  upsellUrl: text("upsell_url").notNull().default(""),
  upsellText: text("upsell_text").notNull().default(""),
  downsellUrl: text("downsell_url").notNull().default(""),
  downsellText: text("downsell_text").notNull().default(""),
  bonusText: text("bonus_text").notNull().default(""),
  affiliateUrl: text("affiliate_url").notNull().default(""),
  removeBadge: integer("remove_badge").notNull().default(0),
  status: text("status", { enum: ["rascunho", "publicado"] })
    .notNull()
    .default("rascunho"),
  link: text("link").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Aulas concluídas da trilha.
export const lessonProgress = sqliteTable("lesson_progress", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  lessonId: text("lesson_id").notNull().unique(),
  doneAt: integer("done_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Configuração do funil de upsells (uma linha, JSON).
export const funnelConfig = sqliteTable("funnel_config", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  data: text("data").notNull().default("{}"),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Conta do dono (tela "Minha Conta"): perfil, usuário do link público,
// domínio registrado e idioma da plataforma. Uma linha só.
export const accountProfile = sqliteTable("account_profile", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  fullName: text("full_name").notNull().default(""),
  email: text("email").notNull().default(""),
  phone: text("phone").notNull().default(""),
  username: text("username").notNull().default(""),
  domain: text("domain").notNull().default(""),
  platformLang: text("platform_lang", { enum: ["pt", "es", "en", "it"] })
    .notNull()
    .default("pt"),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Voto da enquete "Sua Opinião" (uma linha: o voto atual do membro).
export const pollVotes = sqliteTable("poll_votes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  option: text("option").notNull().default(""),
  comment: text("comment").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Páginas de vendas geradas (tela "Minhas Páginas").
export const generatedPages = sqliteTable("generated_pages", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  themeSlug: text("theme_slug").notNull(),
  lang: text("lang", { enum: ["pt", "es", "en", "it"] }).notNull().default("pt"),
  price: real("price").notNull().default(27),
  status: text("status", { enum: ["rascunho", "publicada"] })
    .notNull()
    .default("publicada"),
  link: text("link").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Passos marcados do checklist do Guia Completo.
export const guideProgress = sqliteTable("guide_progress", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  stepId: text("step_id").notNull().unique(),
  doneAt: integer("done_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Ajustes do membro em chave/valor (lembrete da live, mensagens
// automáticas dos assinantes, seções do editor por tema etc.).
export const memberSettings = sqliteTable("member_settings", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  key: text("key").notNull().unique(),
  value: text("value").notNull().default(""),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Temas novos criados pela máquina geradora (agentes) no protótipo.
export const customThemes = sqliteTable("custom_themes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  tagline: text("tagline").notNull().default(""),
  colorA: text("color_a").notNull().default("#047857"),
  colorB: text("color_b").notNull().default("#c9a227"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});
