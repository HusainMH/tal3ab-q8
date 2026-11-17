"use client";

import { createBrowserClient } from "@supabase/ssr";
import { supabaseAnonKey, supabaseUrl } from "./config";

/** Supabase for code that runs in the player's browser. */
export function createClient() {
  return createBrowserClient(supabaseUrl, supabaseAnonKey);
}
