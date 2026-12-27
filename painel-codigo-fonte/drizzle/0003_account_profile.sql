CREATE TABLE account_profile (
  id integer PRIMARY KEY AUTOINCREMENT,
  full_name text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  username text NOT NULL DEFAULT '',
  domain text NOT NULL DEFAULT '',
  platform_lang text NOT NULL DEFAULT 'pt',
  updated_at integer NOT NULL
);
