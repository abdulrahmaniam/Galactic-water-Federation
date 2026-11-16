/* Galactic Water Federation. Runtime configuration.
   Edit this file, not the HTML.

   1. supabaseUrl: Supabase -> Project Settings -> API -> Project URL
      (https://<project-ref>.supabase.co, no trailing slash).

   2. supabaseAnonKey: Supabase -> Project Settings -> API -> anon / public key.
      This key is designed to be public. It is only safe because the table has
      Row Level Security enabled with an insert-only policy.
      NEVER put a service_role key in this file or anywhere in the browser.

   Leave both blank to run the form in preview mode: it still validates and
   shows a receipt, but nothing is transmitted.

   The Discord invite link is NOT set here. It lives in the HTML pages as
   https://discord.gg/WuGjeWka9S.

   The live Supabase project uses the gwf_host_applications table
   (see supabase/schema.sql for the table definition and insert policy). */
window.GWF_CONFIG = {
  supabaseUrl: "https://wsrdbrmjyqsruydnllrx.supabase.co",
  supabaseAnonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndzcmRicm1qeXFzcnV5ZG5sbHJ4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQyMzY3ODYsImV4cCI6MjEwOTgxMjc4Nn0.eYrRmbwjfKB-Lv2JCjJoaVavbAhFqvTzKL-Jk2EfJjA",
  tables: {
    applications: "gwf_host_applications"
  }
};
