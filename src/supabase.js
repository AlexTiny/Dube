import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

/*
 * Folosit doar în zona de administrare (încărcată separat).
 * Nu mai aruncăm eroare la import: fără date de conectare, Admin
 * afișează un mesaj, iar site-ul public rămâne funcțional.
 */
export const supabaseConfigError =
  !supabaseUrl || !supabaseKey ? 'Lipsesc datele de conectare Supabase din .env' : ''

export const supabase = supabaseConfigError ? null : createClient(supabaseUrl, supabaseKey)
