/// <reference types="vite/client" />
interface ImportMetaEnv {
  /** Indirizzo della funzione Supabase. Senza, l'accesso resta chiuso. */
  readonly VITE_API_URL?: string;
  readonly VITE_DEMO?: string;
}
