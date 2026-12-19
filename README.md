# Danışman Atölyesi Portal

Rehber öğretmenler için üyelikli dijital materyal sitesi (Next.js + Supabase + Vercel).

## Kurulum sırası

1. `supabase/schema.sql` dosyasını Supabase → SQL Editor'da çalıştırın.
2. Dosyanın 5. bölümündeki satırla ilk yöneticiyi (kendi e-postanızı) ekleyin.
3. Vercel'de şu ortam değişkenlerini girin:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

`service_role` anahtarını asla depoya veya istemci koduna koymayın.
 
