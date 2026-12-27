CREATE TABLE poll_votes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  option TEXT NOT NULL DEFAULT '',
  comment TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE generated_pages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  theme_slug TEXT NOT NULL,
  lang TEXT NOT NULL DEFAULT 'pt',
  price REAL NOT NULL DEFAULT 27,
  status TEXT NOT NULL DEFAULT 'publicada',
  link TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE guide_progress (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  step_id TEXT NOT NULL UNIQUE,
  done_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE member_settings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  key TEXT NOT NULL UNIQUE,
  value TEXT NOT NULL DEFAULT '',
  updated_at INTEGER NOT NULL
);
