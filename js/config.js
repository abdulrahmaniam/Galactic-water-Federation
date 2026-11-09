/* Galactic Water Federation. Runtime configuration.
   Edit this file, not the HTML.

   1. supabaseUrl: Project Settings -> API -> Project URL
      (https://<project-ref>.supabase.co, no trailing slash).

   2. supabaseAnonKey: Project Settings -> API -> anon / public key.
      This key is designed to be public. It is only safe because both
      tables have Row Level Security enabled with insert-only policies.
      NEVER put a service_role key in this file or anywhere in the browser.

   Leave both blank to run the forms in preview mode: submissions still
   produce a receipt, but nothing is transmitted. */
window.GWF_CONFIG = {
  supabaseUrl: "",
  supabaseAnonKey: "",
  tables: {
    applications: "gwf_applications",
    endowments: "gwf_endowments"
  }
};
