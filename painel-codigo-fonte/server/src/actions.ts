import { defineAction, z, type ActionsModule } from "@hatch/space-sdk";
import { asc, desc, eq } from "drizzle-orm";
import * as schema from "./schema";

const appShape = z.object({
  id: z.number(),
  themeSlug: z.string(),
  name: z.string(),
  subtitle: z.string(),
  description: z.string(),
  brandName: z.string(),
  color: z.string(),
  logoInitials: z.string(),
  bannerText: z.string(),
  price: z.number(),
  checkoutUrl: z.string(),
  pixelId: z.string(),
  upsellUrl: z.string(),
  upsellText: z.string(),
  downsellUrl: z.string(),
  downsellText: z.string(),
  bonusText: z.string(),
  affiliateUrl: z.string(),
  removeBadge: z.boolean(),
  status: z.enum(["rascunho", "publicado"]),
  link: z.string(),
  updatedAt: z.string(),
});

const appInput = z.object({
  id: z.number().int().positive().nullable().default(null),
  themeSlug: z.string().trim().min(1).max(80),
  name: z.string().trim().min(1, "Dê um nome ao seu mini app.").max(80),
  subtitle: z.string().trim().max(140).default(""),
  description: z.string().trim().max(600).default(""),
  brandName: z.string().trim().max(60).default(""),
  color: z.string().trim().max(20).default("#047857"),
  logoInitials: z.string().trim().max(3).default("EA"),
  bannerText: z.string().trim().max(120).default(""),
  price: z.number().min(1).max(9999).default(27),
  checkoutUrl: z.string().trim().max(500).default(""),
  pixelId: z.string().trim().max(60).default(""),
  upsellUrl: z.string().trim().max(500).default(""),
  upsellText: z.string().trim().max(200).default(""),
  downsellUrl: z.string().trim().max(500).default(""),
  downsellText: z.string().trim().max(200).default(""),
  bonusText: z.string().trim().max(300).default(""),
  affiliateUrl: z.string().trim().max(500).default(""),
  removeBadge: z.boolean().default(false),
  status: z.enum(["rascunho", "publicado"]).default("rascunho"),
});

const pageShape = z.object({
  id: z.number(),
  title: z.string(),
  themeSlug: z.string(),
  lang: z.enum(["pt", "es", "en", "it"]),
  price: z.number(),
  status: z.enum(["rascunho", "publicada"]),
  link: z.string(),
  updatedAt: z.string(),
});

function toPage(row: typeof schema.generatedPages.$inferSelect): z.infer<typeof pageShape> {
  return {
    id: row.id,
    title: row.title,
    themeSlug: row.themeSlug,
    lang: row.lang,
    price: row.price,
    status: row.status,
    link: row.link,
    updatedAt: row.updatedAt.toISOString(),
  };
}

const accountShape = z.object({
  fullName: z.string(),
  email: z.string(),
  phone: z.string(),
  username: z.string(),
  domain: z.string(),
  platformLang: z.enum(["pt", "es", "en", "it"]),
  updatedAt: z.string(),
});

// Conta inicial do dono (antes de qualquer edição na tela Minha Conta).
const ACCOUNT_DEFAULTS = {
  fullName: "Audinei Leopoldino",
  email: "audineileopodino@gmail.com",
  phone: "",
  username: "audineileopodino",
  domain: "",
  platformLang: "pt" as const,
};

function toAccount(
  row: typeof schema.accountProfile.$inferSelect | undefined,
): z.infer<typeof accountShape> {
  if (!row) return { ...ACCOUNT_DEFAULTS, updatedAt: "" };
  return {
    fullName: row.fullName,
    email: row.email,
    phone: row.phone,
    username: row.username,
    domain: row.domain,
    platformLang: row.platformLang,
    updatedAt: row.updatedAt.toISOString(),
  };
}

function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48) || "mini-app";
}

function toApp(row: typeof schema.myApps.$inferSelect): z.infer<typeof appShape> {
  return {
    id: row.id,
    themeSlug: row.themeSlug,
    name: row.name,
    subtitle: row.subtitle,
    description: row.description,
    brandName: row.brandName,
    color: row.color,
    logoInitials: row.logoInitials,
    bannerText: row.bannerText,
    price: row.price,
    checkoutUrl: row.checkoutUrl,
    pixelId: row.pixelId,
    upsellUrl: row.upsellUrl,
    upsellText: row.upsellText,
    downsellUrl: row.downsellUrl,
    downsellText: row.downsellText,
    bonusText: row.bonusText,
    affiliateUrl: row.affiliateUrl,
    removeBadge: row.removeBadge === 1,
    status: row.status,
    link: row.link,
    updatedAt: row.updatedAt.toISOString(),
  };
}

export const Actions = {
  getState: defineAction({
    description:
      "Carrega o estado do painel: meus apps salvos, aulas concluídas, funil e temas criados pelos agentes.",
    request: z.object({}),
    response: z.object({
      apps: z.array(appShape),
      lessonsDone: z.array(z.string()),
      funnel: z.string(),
      customThemes: z.array(
        z.object({
          slug: z.string(),
          name: z.string(),
          category: z.string(),
          tagline: z.string(),
          colorA: z.string(),
          colorB: z.string(),
        }),
      ),
      account: accountShape,
      poll: z.object({ option: z.string(), comment: z.string() }).nullable(),
      pages: z.array(pageShape),
      guideDone: z.array(z.string()),
      settings: z.record(z.string(), z.string()),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const apps = await db
        .select()
        .from(schema.myApps)
        .orderBy(desc(schema.myApps.updatedAt));
      const lessons = await db.select().from(schema.lessonProgress);
      const funnelRows = await db.select().from(schema.funnelConfig).limit(1);
      const themes = await db
        .select()
        .from(schema.customThemes)
        .orderBy(asc(schema.customThemes.id));
      const accountRows = await db.select().from(schema.accountProfile).limit(1);
      const pollRows = await db.select().from(schema.pollVotes).limit(1);
      const pages = await db
        .select()
        .from(schema.generatedPages)
        .orderBy(desc(schema.generatedPages.updatedAt));
      const guide = await db.select().from(schema.guideProgress);
      const settingsRows = await db.select().from(schema.memberSettings);
      return {
        account: toAccount(accountRows[0]),
        apps: apps.map(toApp),
        lessonsDone: lessons.map((l) => l.lessonId),
        funnel: funnelRows[0]?.data ?? "{}",
        customThemes: themes.map((t) => ({
          slug: t.slug,
          name: t.name,
          category: t.category,
          tagline: t.tagline,
          colorA: t.colorA,
          colorB: t.colorB,
        })),
        poll: pollRows[0]
          ? { option: pollRows[0].option, comment: pollRows[0].comment }
          : null,
        pages: pages.map(toPage),
        guideDone: guide.map((g) => g.stepId),
        settings: Object.fromEntries(settingsRows.map((s) => [s.key, s.value])),
      };
    },
  }),

  saveApp: defineAction({
    description:
      "Salva um rascunho ou publica um mini app personalizado, gerando o link curto simulado.",
    request: appInput,
    response: z.object({ app: appShape }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      // O link publicado usa o nome de usuário da Minha Conta (URL pública).
      const accountRows = await db.select().from(schema.accountProfile).limit(1);
      const brand = slugify(
        accountRows[0]?.username || ACCOUNT_DEFAULTS.username,
      );
      const link = `/m/${brand}/${slugify(args.name)}`;
      const values = {
        themeSlug: args.themeSlug,
        name: args.name,
        subtitle: args.subtitle,
        description: args.description,
        brandName: args.brandName,
        color: args.color,
        logoInitials: args.logoInitials || "EA",
        bannerText: args.bannerText,
        price: args.price,
        checkoutUrl: args.checkoutUrl,
        pixelId: args.pixelId,
        upsellUrl: args.upsellUrl,
        upsellText: args.upsellText,
        downsellUrl: args.downsellUrl,
        downsellText: args.downsellText,
        bonusText: args.bonusText,
        affiliateUrl: args.affiliateUrl,
        removeBadge: args.removeBadge ? 1 : 0,
        status: args.status,
        link,
        updatedAt: new Date(),
      };
      let row: typeof schema.myApps.$inferSelect | undefined;
      if (args.id) {
        const updated = await db
          .update(schema.myApps)
          .set(values)
          .where(eq(schema.myApps.id, args.id))
          .returning();
        row = updated[0];
      }
      if (!row) {
        const inserted = await db.insert(schema.myApps).values(values).returning();
        row = inserted[0];
      }
      if (!row) throw new Error("Não foi possível salvar o mini app.");
      ctx.invalidateQueries();
      return { app: toApp(row) };
    },
  }),

  deleteApp: defineAction({
    description: "Exclui um mini app salvo pelo usuário.",
    request: z.object({ id: z.number().int().positive() }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      await db.delete(schema.myApps).where(eq(schema.myApps.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  toggleLesson: defineAction({
    description: "Marca ou desmarca uma aula da trilha como concluída.",
    request: z.object({
      lessonId: z.string().trim().min(1).max(40),
      done: z.boolean(),
    }),
    response: z.object({ lessonsDone: z.array(z.string()) }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      if (args.done) {
        await db
          .insert(schema.lessonProgress)
          .values({ lessonId: args.lessonId })
          .onConflictDoNothing();
      } else {
        await db
          .delete(schema.lessonProgress)
          .where(eq(schema.lessonProgress.lessonId, args.lessonId));
      }
      const lessons = await db.select().from(schema.lessonProgress);
      ctx.invalidateQueries();
      return { lessonsDone: lessons.map((l) => l.lessonId) };
    },
  }),

  saveFunnel: defineAction({
    description: "Salva a configuração do funil de upsells montado pelo usuário.",
    request: z.object({ data: z.string().max(20000) }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const existing = await db.select().from(schema.funnelConfig).limit(1);
      if (existing[0]) {
        await db
          .update(schema.funnelConfig)
          .set({ data: args.data, updatedAt: new Date() })
          .where(eq(schema.funnelConfig.id, existing[0].id));
      } else {
        await db.insert(schema.funnelConfig).values({ data: args.data });
      }
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  addCustomTheme: defineAction({
    description:
      "Adiciona ao catálogo um tema novo criado pela máquina geradora dos agentes.",
    request: z.object({
      name: z.string().trim().min(2, "Dê um nome ao tema.").max(80),
      category: z.string().trim().min(1).max(60),
      tagline: z.string().trim().max(200).default(""),
      colorA: z.string().trim().max(20).default("#047857"),
      colorB: z.string().trim().max(20).default("#c9a227"),
    }),
    response: z.object({ slug: z.string() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      let slug = slugify(args.name);
      const existing = await db
        .select()
        .from(schema.customThemes)
        .where(eq(schema.customThemes.slug, slug));
      if (existing.length > 0) slug = `${slug}-${Date.now().toString(36)}`;
      await db.insert(schema.customThemes).values({
        slug,
        name: args.name,
        category: args.category,
        tagline: args.tagline,
        colorA: args.colorA,
        colorB: args.colorB,
      });
      ctx.invalidateQueries();
      return { slug };
    },
  }),

  updateAccount: defineAction({
    description:
      "Salva dados da Minha Conta: perfil, nome de usuário do link público, domínio registrado e idioma da plataforma.",
    request: z.object({
      fullName: z.string().trim().min(1, "Escreva seu nome completo.").max(80).optional(),
      phone: z.string().trim().max(30).optional(),
      username: z.string().trim().max(30).optional(),
      domain: z.string().trim().max(120).optional(),
      platformLang: z.enum(["pt", "es", "en", "it"]).optional(),
    }),
    response: z.object({ account: accountShape }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const existing = await db.select().from(schema.accountProfile).limit(1);
      const current = toAccount(existing[0]);
      const next = { ...current };

      if (args.fullName !== undefined) next.fullName = args.fullName;
      if (args.phone !== undefined) next.phone = args.phone;
      if (args.platformLang !== undefined) next.platformLang = args.platformLang;
      if (args.username !== undefined) {
        // Automático: tira o @, espaços viram hífen, tudo minúsculo.
        const username = slugify(args.username.replace(/^@+/, ""));
        if (!/^[a-z0-9][a-z0-9-]{2,29}$/.test(username)) {
          throw new Error(
            "Nome de usuário precisa ter de 3 a 30 letras, números ou hífen.",
          );
        }
        next.username = username;
      }
      if (args.domain !== undefined) {
        // Automático: aceita colar o endereço inteiro e guarda só o domínio.
        const domain = args.domain
          .toLowerCase()
          .replace(/^https?:\/\//, "")
          .replace(/^www\./, "")
          .split(/[/?#]/)[0]!
          .trim();
        if (
          domain !== "" &&
          !/^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/.test(domain)
        ) {
          throw new Error("Domínio inválido. Exemplo: meuapp.com.br");
        }
        next.domain = domain;
      }

      const values = {
        fullName: next.fullName,
        email: next.email,
        phone: next.phone,
        username: next.username,
        domain: next.domain,
        platformLang: next.platformLang,
        updatedAt: new Date(),
      };
      let row: typeof schema.accountProfile.$inferSelect | undefined;
      if (existing[0]) {
        const updated = await db
          .update(schema.accountProfile)
          .set(values)
          .where(eq(schema.accountProfile.id, existing[0].id))
          .returning();
        row = updated[0];
      } else {
        const inserted = await db
          .insert(schema.accountProfile)
          .values(values)
          .returning();
        row = inserted[0];
      }
      ctx.invalidateQueries();
      return { account: toAccount(row) };
    },
  }),

  deleteCustomTheme: defineAction({
    description: "Remove um tema criado pelos agentes do catálogo.",
    request: z.object({ slug: z.string().trim().min(1).max(80) }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      await db
        .delete(schema.customThemes)
        .where(eq(schema.customThemes.slug, args.slug));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  savePollVote: defineAction({
    description: "Salva (ou troca) o voto do membro na enquete Sua Opinião.",
    request: z.object({
      option: z.string().trim().min(1, "Escolha uma opção para votar.").max(120),
      comment: z.string().trim().max(500).default(""),
    }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const existing = await db.select().from(schema.pollVotes).limit(1);
      if (existing[0]) {
        await db
          .update(schema.pollVotes)
          .set({ option: args.option, comment: args.comment, updatedAt: new Date() })
          .where(eq(schema.pollVotes.id, existing[0].id));
      } else {
        await db.insert(schema.pollVotes).values({
          option: args.option,
          comment: args.comment,
        });
      }
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  savePage: defineAction({
    description:
      "Salva uma página de vendas gerada em Minhas Páginas (mesmo tema e idioma atualizam a existente).",
    request: z.object({
      title: z.string().trim().min(1).max(120),
      themeSlug: z.string().trim().min(1).max(80),
      lang: z.enum(["pt", "es", "en", "it"]).default("pt"),
      price: z.number().min(1).max(9999).default(27),
      status: z.enum(["rascunho", "publicada"]).default("publicada"),
    }),
    response: z.object({ page: pageShape }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const accountRows = await db.select().from(schema.accountProfile).limit(1);
      const brand = slugify(accountRows[0]?.username || ACCOUNT_DEFAULTS.username);
      const link = `/p/${brand}/${slugify(args.title)}${args.lang === "pt" ? "" : `-${args.lang}`}`;
      const values = {
        title: args.title,
        themeSlug: args.themeSlug,
        lang: args.lang,
        price: args.price,
        status: args.status,
        link,
        updatedAt: new Date(),
      };
      const existing = await db
        .select()
        .from(schema.generatedPages)
        .where(eq(schema.generatedPages.themeSlug, args.themeSlug));
      const same = existing.find((p) => p.lang === args.lang);
      let row: typeof schema.generatedPages.$inferSelect | undefined;
      if (same) {
        const updated = await db
          .update(schema.generatedPages)
          .set(values)
          .where(eq(schema.generatedPages.id, same.id))
          .returning();
        row = updated[0];
      } else {
        const inserted = await db.insert(schema.generatedPages).values(values).returning();
        row = inserted[0];
      }
      if (!row) throw new Error("Não foi possível salvar a página.");
      ctx.invalidateQueries();
      return { page: toPage(row) };
    },
  }),

  updatePageStatus: defineAction({
    description: "Publica ou volta para rascunho uma página de Minhas Páginas.",
    request: z.object({
      id: z.number().int().positive(),
      status: z.enum(["rascunho", "publicada"]),
    }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      await db
        .update(schema.generatedPages)
        .set({ status: args.status, updatedAt: new Date() })
        .where(eq(schema.generatedPages.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  deletePage: defineAction({
    description: "Exclui uma página gerada de Minhas Páginas.",
    request: z.object({ id: z.number().int().positive() }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      await db.delete(schema.generatedPages).where(eq(schema.generatedPages.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  toggleGuideStep: defineAction({
    description: "Marca ou desmarca um passo do checklist do Guia Completo.",
    request: z.object({
      stepId: z.string().trim().min(1).max(40),
      done: z.boolean(),
    }),
    response: z.object({ guideDone: z.array(z.string()) }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      if (args.done) {
        await db
          .insert(schema.guideProgress)
          .values({ stepId: args.stepId })
          .onConflictDoNothing();
      } else {
        await db
          .delete(schema.guideProgress)
          .where(eq(schema.guideProgress.stepId, args.stepId));
      }
      const guide = await db.select().from(schema.guideProgress);
      ctx.invalidateQueries();
      return { guideDone: guide.map((g) => g.stepId) };
    },
  }),

  saveSetting: defineAction({
    description:
      "Salva um ajuste do membro (lembrete da live, mensagens automáticas, seções do editor).",
    request: z.object({
      key: z.string().trim().min(1).max(80),
      value: z.string().max(30000),
    }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const existing = await db
        .select()
        .from(schema.memberSettings)
        .where(eq(schema.memberSettings.key, args.key));
      if (existing[0]) {
        await db
          .update(schema.memberSettings)
          .set({ value: args.value, updatedAt: new Date() })
          .where(eq(schema.memberSettings.id, existing[0].id));
      } else {
        await db.insert(schema.memberSettings).values({
          key: args.key,
          value: args.value,
        });
      }
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  bulkUpdateApps: defineAction({
    description:
      "Ajustes em massa: aplica cor, preço e/ou selo em todos os mini apps salvos de uma vez.",
    request: z.object({
      color: z.string().trim().max(20).optional(),
      price: z.number().min(1).max(9999).optional(),
      removeBadge: z.boolean().optional(),
    }),
    response: z.object({ updated: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const patch: Partial<typeof schema.myApps.$inferInsert> = {
        updatedAt: new Date(),
      };
      if (args.color !== undefined) patch.color = args.color;
      if (args.price !== undefined) patch.price = args.price;
      if (args.removeBadge !== undefined) patch.removeBadge = args.removeBadge ? 1 : 0;
      const rows = await db.update(schema.myApps).set(patch).returning();
      ctx.invalidateQueries();
      return { updated: rows.length };
    },
  }),
} satisfies ActionsModule;
