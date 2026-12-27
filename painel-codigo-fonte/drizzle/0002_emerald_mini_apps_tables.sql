DROP TABLE IF EXISTS entry_details;
--> statement-breakpoint
DROP TABLE IF EXISTS entries;
--> statement-breakpoint
CREATE TABLE my_apps (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  theme_slug TEXT NOT NULL,
  name TEXT NOT NULL,
  subtitle TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  brand_name TEXT NOT NULL DEFAULT '',
  color TEXT NOT NULL DEFAULT '#047857',
  logo_initials TEXT NOT NULL DEFAULT 'EA',
  banner_text TEXT NOT NULL DEFAULT '',
  price REAL NOT NULL DEFAULT 27,
  checkout_url TEXT NOT NULL DEFAULT '',
  pixel_id TEXT NOT NULL DEFAULT '',
  upsell_url TEXT NOT NULL DEFAULT '',
  upsell_text TEXT NOT NULL DEFAULT '',
  downsell_url TEXT NOT NULL DEFAULT '',
  downsell_text TEXT NOT NULL DEFAULT '',
  bonus_text TEXT NOT NULL DEFAULT '',
  affiliate_url TEXT NOT NULL DEFAULT '',
  remove_badge INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'rascunho',
  link TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE lesson_progress (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  lesson_id TEXT NOT NULL UNIQUE,
  done_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE funnel_config (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  data TEXT NOT NULL DEFAULT '{}',
  updated_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE custom_themes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  tagline TEXT NOT NULL DEFAULT '',
  color_a TEXT NOT NULL DEFAULT '#047857',
  color_b TEXT NOT NULL DEFAULT '#c9a227',
  created_at INTEGER NOT NULL
);
