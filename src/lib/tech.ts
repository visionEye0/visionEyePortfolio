import {
  siDjango,
  siDocker,
  siDrizzle,
  siEthereum,
  siExpo,
  siExpress,
  siFastapi,
  siFlask,
  siGit,
  siGithubactions,
  siGooglegemini,
  siJavascript,
  siLangchain,
  siLinux,
  siMaplibre,
  siMilvus,
  siMysql,
  siNextdotjs,
  siNginx,
  siNodedotjs,
  siOpenstreetmap,
  siOpenzeppelin,
  siOwasp,
  siPosthog,
  siPostgresql,
  siPython,
  siReact,
  siReactquery,
  siRedis,
  siRedux,
  siRevenuecat,
  siSolidity,
  siSqlite,
  siTailwindcss,
  siTypescript,
  type SimpleIcon,
} from "simple-icons";

export type Tech = {
  name: string;
  /** brand mark from simple-icons; techs without one render as a monogram */
  icon?: SimpleIcon;
  monogram?: string;
  color: string;
  group: "Frontend" | "Mobile" | "Backend" | "AI" | "Data" | "DevOps" | "Security" | "Web3";
};

const t = (name: string, group: Tech["group"], icon?: SimpleIcon, extra: Partial<Tech> = {}): Tech => ({
  name,
  group,
  icon,
  color: icon ? `#${icon.hex}` : "#141414",
  ...extra,
});

export const TECH = {
  react: t("React", "Frontend", siReact),
  next: t("Next.js", "Frontend", siNextdotjs),
  typescript: t("TypeScript", "Frontend", siTypescript),
  javascript: t("JavaScript", "Frontend", siJavascript),
  tailwind: t("Tailwind CSS", "Frontend", siTailwindcss),
  redux: t("Redux Toolkit", "Frontend", siRedux),
  zustand: t("Zustand", "Frontend", undefined, { monogram: "Zu", color: "#443E38" }),
  tanstack: t("TanStack Query", "Frontend", siReactquery),
  reactNative: t("React Native", "Mobile", siReact),
  expo: t("Expo", "Mobile", siExpo),
  python: t("Python", "Backend", siPython),
  fastapi: t("FastAPI", "Backend", siFastapi),
  django: t("Django", "Backend", siDjango),
  flask: t("Flask", "Backend", siFlask),
  node: t("Node.js", "Backend", siNodedotjs),
  express: t("Express", "Backend", siExpress),
  openai: t("OpenAI API", "AI", undefined, { monogram: "AI", color: "#10A37F" }),
  gemini: t("Gemini", "AI", siGooglegemini),
  langchain: t("LangChain", "AI", siLangchain),
  llamaindex: t("LlamaIndex", "AI", undefined, { monogram: "Li", color: "#7C3AED" }),
  rag: t("RAG", "AI", undefined, { monogram: "RAG", color: "#0F766E" }),
  pinecone: t("Pinecone", "AI", undefined, { monogram: "Pc", color: "#1C17FF" }),
  milvus: t("Milvus", "AI", siMilvus),
  postgres: t("PostgreSQL", "Data", siPostgresql),
  mysql: t("MySQL", "Data", siMysql),
  redis: t("Redis", "Data", siRedis),
  sqlite: t("SQLite", "Data", siSqlite),
  drizzle: t("Drizzle ORM", "Data", siDrizzle, { color: "#7A9A00" }),
  maplibre: t("MapLibre GL", "Data", siMaplibre),
  osm: t("OpenStreetMap", "Data", siOpenstreetmap),
  docker: t("Docker", "DevOps", siDocker),
  actions: t("GitHub Actions", "DevOps", siGithubactions),
  nginx: t("Nginx", "DevOps", siNginx),
  linux: t("Linux / VPS", "DevOps", siLinux, { color: "#141414" }),
  git: t("Git", "DevOps", siGit),
  posthog: t("PostHog", "DevOps", siPosthog),
  revenuecat: t("RevenueCat", "Mobile", siRevenuecat),
  owasp: t("OWASP Top 10", "Security", siOwasp),
  pentest: t("Penetration Testing", "Security", undefined, { monogram: "XSS", color: "#DC2626" }),
  solidity: t("Solidity", "Web3", siSolidity),
  openzeppelin: t("OpenZeppelin", "Web3", siOpenzeppelin),
  ethereum: t("Ethereum", "Web3", siEthereum),
} satisfies Record<string, Tech>;

export type TechId = keyof typeof TECH;

/** Everything on the résumé, in the order the stack explorer shows it. */
export const STACK_GROUPS: { group: Tech["group"]; ids: TechId[] }[] = [
  { group: "Frontend", ids: ["react", "next", "typescript", "javascript", "tailwind", "redux", "zustand", "tanstack"] },
  { group: "Mobile", ids: ["reactNative", "expo", "revenuecat"] },
  { group: "Backend", ids: ["python", "fastapi", "django", "flask", "node", "express"] },
  { group: "AI", ids: ["openai", "gemini", "langchain", "llamaindex", "rag", "pinecone", "milvus"] },
  { group: "Data", ids: ["postgres", "mysql", "redis", "sqlite", "drizzle", "maplibre", "osm"] },
  { group: "DevOps", ids: ["docker", "actions", "nginx", "linux", "git", "posthog"] },
  { group: "Security", ids: ["pentest", "owasp"] },
  { group: "Web3", ids: ["solidity", "openzeppelin", "ethereum"] },
];
