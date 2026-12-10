import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Создаем и экспортируем клиент для работы с БД
export const supabase = createClient(supabaseUrl, supabaseAnonKey)