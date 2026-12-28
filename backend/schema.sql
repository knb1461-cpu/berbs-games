-- Berb's Games: the database behind accounts, cloud saves and the admin dashboard.
--
-- How to use it: in Supabase open SQL Editor, start a new query, paste this whole file, press Run.
-- It is safe to run again. It only creates what is missing and never deletes or changes anything a player saved.
--
-- Nobody can reach these tables from a browser. Row level security is on, there are no policies, and the public roles
-- have no rights at all. Only the server function (backend/berbs-api/index.ts) can, with a key that never leaves the server.

-- ---------------------------------------------------------------- players
-- Passwords are not in here. Supabase Auth keeps them, scrambled, in its own table.
create table if not exists public.players (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null check (username ~ '^[A-Za-z0-9_]{3,20}$'),
  username_key text not null unique check (username_key = lower(username)),
  name text not null default '' check (char_length(name) <= 40),
  avatar text not null default 'duck' check (char_length(avatar) between 1 and 20),
  card text not null default 'midnight' check (char_length(card) between 1 and 20),
  recovery_hash text not null check (char_length(recovery_hash) = 64),
  created_at timestamptz not null default now()
);

-- One row per player and kind of save. "mark" is a short fingerprint of the content, "rev" counts up by one each time.
-- Which kinds of save there are is decided by the server function, so a new game needs no change in here.
create table if not exists public.saves (
  player uuid not null references public.players (id) on delete cascade,
  slot text not null check (slot ~ '^[a-z][a-z0-9-]{0,30}$'),
  rev integer not null check (rev > 0),
  mark text not null check (char_length(mark) between 1 and 40),
  build text not null default '' check (char_length(build) <= 30),
  device text not null default '' check (char_length(device) <= 60),
  device_id text not null default '' check (char_length(device_id) <= 40),
  summary text not null default '' check (char_length(summary) <= 200),
  doubts text not null default '[]' check (char_length(doubts) <= 1000),
  data text not null check (char_length(data) <= 1900000),
  saved_at timestamptz not null default now(),
  primary key (player, slot)
);

-- A few older copies of every save, so a wrong choice can be taken back.
create table if not exists public.save_history (
  id bigint generated always as identity primary key,
  player uuid not null references public.players (id) on delete cascade,
  slot text not null check (slot ~ '^[a-z][a-z0-9-]{0,30}$'),
  mark text not null check (char_length(mark) between 1 and 40),
  build text not null default '' check (char_length(build) <= 30),
  device text not null default '' check (char_length(device) <= 60),
  summary text not null default '' check (char_length(summary) <= 200),
  why text not null default '' check (char_length(why) <= 40),
  data text not null check (char_length(data) <= 1900000),
  size integer not null default 0 check (size >= 0),
  saved_at timestamptz not null,
  kept_at timestamptz not null default now()
);
create index if not exists save_history_by_player on public.save_history (player, slot, id);

-- Only the server writes here, after checking the save itself.
create table if not exists public.achievements (
  player uuid not null references public.players (id) on delete cascade,
  id text not null check (char_length(id) between 1 and 60),
  won_at timestamptz not null default now(),
  primary key (player, id)
);

-- ---------------------------------------------------------------- what the website shows
create table if not exists public.announcements (
  id text primary key check (id ~ '^[A-Za-z0-9_.-]{1,80}$'),
  type text not null check (type in ('news', 'update', 'urgent', 'release', 'event')),
  icon text not null default '' check (char_length(icon) <= 20),
  title text not null default '' check (char_length(title) <= 80),
  message text not null check (char_length(message) between 1 and 400),
  link_label text not null default '' check (char_length(link_label) <= 40),
  link_to text not null default '' check (char_length(link_to) <= 300),
  publish_at timestamptz,
  expires_at timestamptz,
  dismissible boolean not null default true,
  draft boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (expires_at is null or publish_at is null or expires_at > publish_at)
);

create table if not exists public.game_settings (
  game text primary key check (game ~ '^[a-z][a-z0-9-]{0,30}$'),
  status text check (status in ('playable', 'beta', 'soon', 'maintenance', 'break')),
  access text not null default 'everyone' check (access in ('everyone', 'accounts', 'closed')),
  note text not null default '' check (char_length(note) <= 160),
  updated_at timestamptz not null default now()
);

-- Changelog entries written in the dashboard. "body" is a JSON list of what was added, changed, fixed and is known.
create table if not exists public.game_updates (
  id text primary key check (id ~ '^[A-Za-z0-9_.-]{1,80}$'),
  game text not null check (char_length(game) between 1 and 31),
  title text not null check (char_length(title) between 1 and 100),
  version text not null default '' check (char_length(version) <= 20),
  build text not null default '' check (char_length(build) <= 30),
  day text not null check (day ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'),
  body text not null default '{}' check (char_length(body) <= 20000),
  updated_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  key text primary key check (char_length(key) between 1 and 40),
  value text not null check (char_length(value) <= 2000),
  updated_at timestamptz not null default now()
);

-- The website makes up a "ticket" for every message, so one that arrives twice is stored once.
create table if not exists public.feedback (
  id bigint generated always as identity primary key,
  ticket text not null unique check (char_length(ticket) between 16 and 60),
  player uuid references public.players (id) on delete set null,
  kind text not null check (kind in ('bug', 'idea', 'other')),
  game text not null default '' check (char_length(game) <= 31),
  message text not null check (char_length(message) between 5 and 2000),
  build text not null default '' check (char_length(build) <= 60),
  browser text not null default '' check (char_length(browser) <= 120),
  state text not null default 'new' check (state in ('new', 'seen', 'done')),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------- limits
-- Counts tries (sign-ups, wrong codes, feedback) so nobody can hammer the server. "who" is a player's id or a
-- scrambled address that changes every day. Rows older than a day are removed.
create table if not exists public.attempts (
  id bigint generated always as identity primary key,
  kind text not null check (char_length(kind) between 1 and 30),
  who text not null check (char_length(who) between 1 and 80),
  at timestamptz not null default now()
);
create index if not exists attempts_by_kind on public.attempts (kind, who, at);

-- ---------------------------------------------------------------- admin
-- One account runs the site. Opening the dashboard takes three things: that account, its PIN and its key file.
create table if not exists public.admins (
  player uuid primary key references public.players (id) on delete cascade,
  pin_salt text not null check (char_length(pin_salt) between 16 and 64),
  pin_hash text not null check (char_length(pin_hash) = 64),
  pin_rounds integer not null check (pin_rounds >= 100000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Only the public half of a key is here. The private half exists in one place: the file on the USB drive.
create table if not exists public.admin_keys (
  id text primary key check (char_length(id) between 8 and 40),
  player uuid not null references public.admins (player) on delete cascade,
  label text not null default '' check (char_length(label) <= 60),
  public_key text not null check (char_length(public_key) <= 600),
  created_at timestamptz not null default now(),
  last_used_at timestamptz,
  revoked_at timestamptz
);

-- Recovery codes for a lost USB drive. Stored scrambled. Each one works once.
create table if not exists public.admin_codes (
  id bigint generated always as identity primary key,
  player uuid not null references public.admins (player) on delete cascade,
  code_hash text not null unique check (char_length(code_hash) = 64),
  created_at timestamptz not null default now(),
  used_at timestamptz
);

-- Set-up codes that were already used, so the same one can never be used twice.
create table if not exists public.admin_setups (
  code_hash text primary key check (char_length(code_hash) = 64),
  used_at timestamptz not null default now()
);

create table if not exists public.admin_challenges (
  id text primary key check (char_length(id) between 8 and 60),
  player uuid not null references public.admins (player) on delete cascade,
  nonce text not null check (char_length(nonce) between 32 and 100),
  used boolean not null default false,
  expires_at timestamptz not null
);

create table if not exists public.admin_sessions (
  token_hash text primary key check (char_length(token_hash) = 64),
  player uuid not null references public.admins (player) on delete cascade,
  key_id text references public.admin_keys (id) on delete cascade,
  how text not null check (how in ('key', 'code', 'setup')),
  started_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  expires_at timestamptz not null,
  ended_at timestamptz
);

create table if not exists public.admin_log (
  id bigint generated always as identity primary key,
  who text not null default '' check (char_length(who) <= 40),
  action text not null check (char_length(action) between 1 and 60),
  detail text not null default '' check (char_length(detail) <= 300),
  at timestamptz not null default now()
);

-- ---------------------------------------------------------------- locks on the doors
alter table public.players enable row level security;
alter table public.saves enable row level security;
alter table public.save_history enable row level security;
alter table public.achievements enable row level security;
alter table public.announcements enable row level security;
alter table public.game_settings enable row level security;
alter table public.game_updates enable row level security;
alter table public.site_settings enable row level security;
alter table public.feedback enable row level security;
alter table public.attempts enable row level security;
alter table public.admins enable row level security;
alter table public.admin_keys enable row level security;
alter table public.admin_codes enable row level security;
alter table public.admin_setups enable row level security;
alter table public.admin_challenges enable row level security;
alter table public.admin_sessions enable row level security;
alter table public.admin_log enable row level security;

revoke all on public.players, public.saves, public.save_history, public.achievements, public.announcements,
  public.game_settings, public.game_updates, public.site_settings, public.feedback, public.attempts, public.admins,
  public.admin_keys, public.admin_codes, public.admin_setups, public.admin_challenges, public.admin_sessions,
  public.admin_log from anon, authenticated;

grant select, insert, update, delete on public.players, public.saves, public.save_history, public.achievements,
  public.announcements, public.game_settings, public.game_updates, public.site_settings, public.feedback,
  public.attempts, public.admins, public.admin_keys, public.admin_codes, public.admin_setups, public.admin_challenges,
  public.admin_sessions, public.admin_log to service_role;

-- Tells the server function that the tables are there and which version they are.
insert into public.site_settings (key, value) values ('schema', '1') on conflict (key) do nothing;

-- Makes Supabase notice the new tables right away instead of after a while.
notify pgrst, 'reload schema';
