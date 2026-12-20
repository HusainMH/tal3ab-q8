// Reads the Supabase keys. If they're missing, the site still runs
// (so you can see the design) and shows a friendly "not connected" notice.
export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

// Private pages only force a login once SMS login works (AUTH_REQUIRED=true).
// Until then everyone can click around every screen.
export const isLoginRequired = isSupabaseConfigured && process.env.AUTH_REQUIRED === "true";
