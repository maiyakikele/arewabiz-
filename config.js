// ArewaBiz public Supabase configuration.
// The publishable key is designed for frontend use. NEVER put a service_role/secret key here.
window.AREWABIZ_SUPABASE_URL = "https://xzvkofljeodjjdbkycrv.supabase.co";
window.AREWABIZ_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_kBtiz0LBFi0XejBSyY8FxQ_xjQG4e2K";
window.arewabizSupabase = window.supabase.createClient(
  window.AREWABIZ_SUPABASE_URL,
  window.AREWABIZ_SUPABASE_PUBLISHABLE_KEY
);
