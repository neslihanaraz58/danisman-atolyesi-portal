-- =====================================================================
-- Danışman Atölyesi Portal - veritabanı, güvenlik (RLS) ve storage
-- Supabase > SQL Editor'a tamamını yapıştırıp bir kez çalıştırın.
-- Tekrar çalıştırılabilir (idempotent) olacak şekilde yazıldı.
-- =====================================================================

-- ---------- 1) TABLOLAR ----------------------------------------------

-- Yöneticiler (e-posta ile). Yetki kontrolü veritabanında yapılır.
create table if not exists public.admins (
  email text primary key check (email = lower(email)),
  created_at timestamptz not null default now()
);

-- Katalog: herkesin görebileceği vitrin bilgisi (başlık, kapak, Shopier linki).
-- DİKKAT: embed_url burada DEĞİL, material_content tablosunda tutulur.
create table if not exists public.materials (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text,
  category text,
  visibility text not null default 'private' check (visibility in ('public', 'private')),
  is_published boolean not null default false,
  cover_path text,                 -- material-covers bucket içindeki dosya yolu
  shopier_url text,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- İçerik: embed adresi ve/veya özel dosya yolu. Yalnızca yetkili kullanıcı okuyabilir.
create table if not exists public.material_content (
  material_id uuid primary key references public.materials(id) on delete cascade,
  embed_url text,                  -- YouTube/Vimeo/oynatıcı adresi
  file_path text,                  -- material-files (özel) bucket içindeki dosya yolu
  created_at timestamptz not null default now()
);

-- Satın alma / izin tanımları: e-posta + ürün eşleşmesi.
create table if not exists public.user_access (
  id uuid primary key default gen_random_uuid(),
  email text not null check (email = lower(email)),
  material_id uuid not null references public.materials(id) on delete cascade,
  expires_at timestamptz,          -- boşsa süresiz
  note text,                       -- örn. Shopier sipariş no
  created_at timestamptz not null default now(),
  unique (email, material_id)
);
create index if not exists user_access_email_idx on public.user_access (email);

-- Sezonluk abonelik: süre boyunca tüm özel arşive erişim.
create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  email text not null check (email = lower(email)),
  starts_at timestamptz not null default now(),
  expires_at timestamptz not null,
  note text,
  created_at timestamptz not null default now()
);
create index if not exists subscriptions_email_idx on public.subscriptions (email);

-- updated_at otomatik güncelleme
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists materials_set_updated_at on public.materials;
create trigger materials_set_updated_at
  before update on public.materials
  for each row execute function public.set_updated_at();

-- ---------- 2) YARDIMCI FONKSİYONLAR ---------------------------------
-- E-posta, Supabase'in imzaladığı oturum belgesinden (JWT) okunur.
-- Magic link ile doğrulanmış e-postadır, istemci tarafından değiştirilemez.

create or replace function public.current_email()
returns text language sql stable as $$
  select lower(coalesce(auth.jwt() ->> 'email', ''));
$$;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins a where a.email = public.current_email());
$$;

create or replace function public.has_access(mid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select
    exists (
      select 1 from public.user_access ua
      where ua.material_id = mid
        and ua.email = public.current_email()
        and (ua.expires_at is null or ua.expires_at > now())
    )
    or exists (
      select 1 from public.subscriptions s
      where s.email = public.current_email()
        and s.starts_at <= now()
        and s.expires_at > now()
    );
$$;

-- ---------- 2b) TABLO İZİNLERİ (GRANT) -------------------------------
-- Yeni Supabase projelerinde tablolar API'ye otomatik açılmaz.
-- Hangi satırı kimin görebileceğini aşağıdaki RLS kuralları belirler.

grant usage on schema public to anon, authenticated;

grant select on public.materials        to anon, authenticated;
grant select on public.material_content to anon, authenticated;

grant select, insert, update, delete on public.materials        to authenticated;
grant select, insert, update, delete on public.material_content to authenticated;
grant select, insert, update, delete on public.user_access      to authenticated;
grant select, insert, update, delete on public.subscriptions    to authenticated;
grant select on public.admins to authenticated;

grant execute on function public.current_email() to anon, authenticated;
grant execute on function public.is_admin()      to anon, authenticated;
grant execute on function public.has_access(uuid) to anon, authenticated;

-- ---------- 3) RLS (SATIR DÜZEYİNDE GÜVENLİK) ------------------------

alter table public.admins           enable row level security;
alter table public.materials        enable row level security;
alter table public.material_content enable row level security;
alter table public.user_access      enable row level security;
alter table public.subscriptions    enable row level security;

-- admins: yalnızca yöneticiler görür. Yeni yönetici eklemeyi SQL Editor'dan yapın.
drop policy if exists admins_select on public.admins;
create policy admins_select on public.admins
  for select using (public.is_admin());

-- materials: yayındaki kayıtlar herkese (vitrin); yönetici hepsini görür ve yönetir.
drop policy if exists materials_select on public.materials;
create policy materials_select on public.materials
  for select using (is_published or public.is_admin());

drop policy if exists materials_admin_write on public.materials;
create policy materials_admin_write on public.materials
  for all using (public.is_admin()) with check (public.is_admin());

-- material_content: public + yayında olan herkese; private olan yalnızca yetkiliye.
drop policy if exists content_select on public.material_content;
create policy content_select on public.material_content
  for select using (
    public.is_admin()
    or exists (
      select 1 from public.materials m
      where m.id = material_content.material_id
        and m.is_published
        and (m.visibility = 'public' or public.has_access(m.id))
    )
  );

drop policy if exists content_admin_write on public.material_content;
create policy content_admin_write on public.material_content
  for all using (public.is_admin()) with check (public.is_admin());

-- user_access: kullanıcı yalnızca kendi kayıtlarını görür; yazma yalnızca yönetici.
drop policy if exists access_select on public.user_access;
create policy access_select on public.user_access
  for select using (email = public.current_email() or public.is_admin());

drop policy if exists access_admin_write on public.user_access;
create policy access_admin_write on public.user_access
  for all using (public.is_admin()) with check (public.is_admin());

-- subscriptions: aynı mantık.
drop policy if exists subs_select on public.subscriptions;
create policy subs_select on public.subscriptions
  for select using (email = public.current_email() or public.is_admin());

drop policy if exists subs_admin_write on public.subscriptions;
create policy subs_admin_write on public.subscriptions
  for all using (public.is_admin()) with check (public.is_admin());

-- ---------- 4) STORAGE -----------------------------------------------
-- material-covers: herkese açık (kapak görselleri vitrinde görünür).
-- material-files : özel; yalnızca yetkili kullanıcı okuyabilir.

insert into storage.buckets (id, name, public)
values ('material-covers', 'material-covers', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('material-files', 'material-files', false)
on conflict (id) do nothing;

-- Kapaklar: yazma/silme yalnızca yönetici (okuma bucket public olduğu için serbest).
drop policy if exists covers_admin_write on storage.objects;
create policy covers_admin_write on storage.objects
  for all to authenticated
  using (bucket_id = 'material-covers' and public.is_admin())
  with check (bucket_id = 'material-covers' and public.is_admin());

-- Özel dosyalar: yönetici veya (yayında + public/yetkili) kullanıcı okuyabilir.
drop policy if exists files_select on storage.objects;
create policy files_select on storage.objects
  for select to anon, authenticated
  using (
    bucket_id = 'material-files'
    and (
      public.is_admin()
      or exists (
        select 1
        from public.material_content c
        join public.materials m on m.id = c.material_id
        where c.file_path = storage.objects.name
          and m.is_published
          and (m.visibility = 'public' or public.has_access(m.id))
      )
    )
  );

drop policy if exists files_admin_write on storage.objects;
create policy files_admin_write on storage.objects
  for all to authenticated
  using (bucket_id = 'material-files' and public.is_admin())
  with check (bucket_id = 'material-files' and public.is_admin());

-- ---------- 5) İLK YÖNETİCİ ------------------------------------------
-- Aşağıdaki satırı kendi e-postanızla düzenleyip (başındaki -- işaretlerini
-- kaldırarak) çalıştırın. E-posta küçük harfle yazılmalıdır.
--
-- insert into public.admins (email) values ('sizin-eposta@ornek.com');

-- ---------- 6) ÖRNEK KAYITLAR (isteğe bağlı, test için) ---------------
-- insert into public.materials (slug, title, description, category, visibility, is_published, shopier_url)
-- values ('demo-oyun', 'Demo Oyun', '3 soruluk deneme', 'oyun', 'public', true, null);
--
-- Satın alma tanımı örneği (e-posta küçük harfle):
-- insert into public.user_access (email, material_id, note)
-- select 'ogretmen@ornek.com', id, 'Shopier #12345' from public.materials where slug = 'aile-kazanmak';
