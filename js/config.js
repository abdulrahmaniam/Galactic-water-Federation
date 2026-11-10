/* GWF site config.
   Leave these blank until the Supabase project is ready. The host form then
   runs in preview mode: it shows a receipt but does not send or store data.

   When you have the project:
   1. Put the project URL in supabaseUrl (https://xxxx.supabase.co).
   2. Put the public anon key in supabaseAnonKey.
   3. Run supabase/schema.sql in the Supabase SQL editor.
   4. Never put the service_role key in this file. */

window.GWF_CONFIG = {
  supabaseUrl: "https://wsrdbrmjyqsruydnllrx.supabase.co/",
  supabaseAnonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndzcmRicm1qeXFzcnV5ZG5sbHJ4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQyMzY3ODYsImV4cCI6MjEwOTgxMjc4Nn0.eYrRmbwjfKB-Lv2JCjJoaVavbAhFqvTzKL-Jk2EfJjA",
  table: "gwf_host_applications"
};
