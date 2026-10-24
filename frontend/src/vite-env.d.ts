/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Adresse de l'API, préfixe /api/v1 compris (ex. « https://api.saocheck.org/api/v1 »). Par défaut : « /api/v1 ». */
  readonly VITE_API_BASE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
