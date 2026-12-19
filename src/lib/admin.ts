import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Giriş yapan kullanıcıyı ve yönetici olup olmadığını döndürür.
// Asıl güvenlik veritabanındaki RLS kurallarıdır; burası yalnızca arayüzü korur.
export async function getAdminContext() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/admin");

  const { data } = await supabase.rpc("is_admin");
  return { supabase, user, isAdmin: data === true };
}
