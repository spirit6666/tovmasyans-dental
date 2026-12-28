create table public.bookings (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  name        text not null check (char_length(name) between 1 and 120),
  phone       text not null check (char_length(phone) between 5 and 30),
  service     text not null check (service in
              ('preventive','restorative','cosmetic','implants','orthodontics','emergency')),
  visit_date  date not null,
  visit_time  time not null,
  notes       text check (char_length(notes) <= 1000)
);

alter table public.bookings enable row level security;

revoke all on public.bookings from anon, authenticated;
grant insert (name, phone, service, visit_date, visit_time, notes)
  on public.bookings to anon;

create policy "visitors can add bookings"
  on public.bookings for insert to anon
  with check (true);
