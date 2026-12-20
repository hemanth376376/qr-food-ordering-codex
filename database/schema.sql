create table if not exists charge_dine_state (
  id text primary key,
  revision integer not null,
  payload jsonb not null
);
