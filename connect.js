import { createClient } from '@supabase/supabase-js'
import "dotenv/config";

const SUPABASE_URL = 'https://wfzqarmajdjgcersodrw.supabase.co'
const SUPABASE_KEY = process.env.SUPABASE_KEY

const DB = createClient(SUPABASE_URL, SUPABASE_KEY)

// Optional: basic connection check
async function checkConnection() {
  try {
    const { data, error } = await DB.from('tags').select('count', { count: 'exact', head: true })
    if (error) throw error
    console.log('✅ Connected to Supabase Database')
  } catch (err) {
    console.error('❌ Failed to connect Supabase:', err.message)
  }
}

checkConnection()

export { DB }
