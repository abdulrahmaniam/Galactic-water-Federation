/* GWF site config.
   Leave these blank until the Supabase project is ready. The host form then
   runs in preview mode: it shows a receipt but does not send or store data.

   When you have the project:
   1. Put the project URL in supabaseUrl (https://xxxx.supabase.co).
   2. Put the public anon key in supabaseAnonKey.
   3. Run supabase/schema.sql in the Supabase SQL editor.
   4. Never put the service_role key in this file. */

window.GWF_CONFIG = {
  supabaseUrl: "",
  supabaseAnonKey: "",
  table: "gwf_host_applications"
};
