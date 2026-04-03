import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

let cached: SupabaseClient | null = null;

export function getSupabaseBrowserClient() {
  if (cached) return cached;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      "環境変数が未設定です: NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY を `.env.local` に設定して、開発サーバーを再起動してください。"
    );
  }

  cached = createBrowserClient(supabaseUrl, supabaseAnonKey);
  return cached;
}

