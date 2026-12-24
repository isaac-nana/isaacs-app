import { createClient } from "@supabase/supabase-js";
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://cgbigvmqqijawwiexigr.supabase.co",
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "sb_publishable_JJftmRHseHm1FmDeob6t1Q_g_gL-js-"
);
