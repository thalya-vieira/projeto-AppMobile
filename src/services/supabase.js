import { createClient } from "@supabase/supabase-js";

import AsyncStorage from
  "@react-native-async-storage/async-storage";

// CONFIGURACAO DO SUPABASE
const supabaseUrl =
  process.env.EXPO_PUBLIC_SUPABASE_URL;

const supabaseKey =
  process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

// CLIENTE DO SUPABASE
export const supabase = createClient(
  supabaseUrl,
  supabaseKey,
  {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  }
);
