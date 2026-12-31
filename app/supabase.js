const SUPABASE_URL = "https://eynhjfvcjjkhvtvanjjs.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV5bmhqZnZjampraHZ0dmFuampzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQzMDY2NzgsImV4cCI6MjA5OTg4MjY3OH0.1XxPNPNxThHhOFOwZd1r6VHDnPrvmy3M5io5fqONcIw";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY,
  {
    auth: {
      persistSession: true,
      storage: window.localStorage,
    },
  }
);