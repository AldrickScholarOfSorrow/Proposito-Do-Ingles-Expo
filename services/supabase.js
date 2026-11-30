import AsyncStorage from '@react-native-async-storage/async-storage'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://qnxcbcerbhyfksfizbzu.supabase.co'
const supabaseAnonKey = 'sb_publishable_LAre1Y44TddEOYpXpaagjg__8JWPPTp'

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
  },
})
