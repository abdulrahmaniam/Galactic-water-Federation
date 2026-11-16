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
   https://discord.gg/YOUR-INVITE-HERE — search the whole project for
   YOUR-INVITE-HERE and replace every occurrence with your real invite. */
window.GWF_CONFIG = {
  supabaseUrl: "",
  supabaseAnonKey: "",
  tables: {
    applications: "gwf_applications"
  }
};
