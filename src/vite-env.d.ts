/// <reference types="vite/client" />
interface ImportMetaEnv {
  readonly VITE_APIFY_API_TOKEN?: string;
  readonly VITE_APIFY_BASE_URL?: string;
}
interface ImportMeta { readonly env: ImportMetaEnv; }
