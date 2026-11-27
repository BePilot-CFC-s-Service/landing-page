import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const publicKey =
    import.meta.env.VITE_SUPABASE_KEY ||
    import.meta.env.VITE_SUPABASE_ANON_KEY;

// Fallback seguro caso variáveis de ambiente não estejam definidas localmente
const SupabaseClient =
    url && publicKey
        ? createClient(url, publicKey)
        : {
              from: () => ({
                  insert: async () => ({ data: null, error: null }),
                  upsert: async () => ({ data: null, error: null }),
                  select: async () => ({ data: [], error: null }),
              }),
          };

export default SupabaseClient;
