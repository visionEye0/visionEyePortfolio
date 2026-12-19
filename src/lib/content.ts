import type { TechId } from "./tech";

export const profile = {
  name: "Pranav Krishna",
  role: "Full-Stack Engineer",
  location: "Wayanad, Kerala",
  email: "pranavsayshii@gmail.com",
  github: "https://github.com/visionEye0",
  githubUser: "visionEye0",
  linkedin: "https://linkedin.com/in/happy-coder",
  resume: "/Pranav-Krishna-Resume.pdf",
  yearsExperience: "4+",
};

export type Stop = {
  id: string;
  company: string;
  kind: string;
  role: string;
  city: string;
  start: string;
  end: string;
  /** label on the career line */
  year: string;
  color: string;
  current?: boolean;
  summary: string;
  highlights: string[];
  tech: TechId[];
};

/** The career line, oldest first. */
export const stops: Stop[] = [
  {
    id: "bca",
    company: "Bangalore University",
    kind: "Koshys Group of Institutions",
    role: "Bachelor of Computer Applications",
    city: "Bangalore",
    start: "",
    end: "Sep 2021",
    year: "2021",
    color: "#8A8A84",
    summary: "Where the line starts: computer science fundamentals.",
    highlights: ["Graduated September 2021"],
    tech: [],
  },
  {
    id: "dckap",
    company: "DCKAP",
    kind: "E-commerce",
    role: "Frontend Developer → Penetration Tester",
    city: "Chennai",
    start: "Mar 2022",
    end: "Sep 2023",
    year: "2022",
    color: "#2563EB",
    summary: "Built headless storefronts for US clients, then moved into security after finding a critical bug.",
    highlights: [
      "Built headless Next.js / React storefronts for US-based clients and ran weekly technical syncs",
      "Found a critical stored XSS in the flagship product Zircly that allowed admin session hijacking, and was promoted to Penetration Tester",
      "Found and patched an HTML injection flaw in the Integrator product",
    ],
    tech: ["next", "react", "javascript", "owasp", "pentest"],
  },
  {
    id: "jardyan",
    company: "Jardyan",
    kind: "Journal publishing",
    role: "Lead Full-Stack Engineer",
    city: "Hojai, Assam",
    start: "Jan 2024",
    end: "Aug 2025",
    year: "2024",
    color: "#0E9F6E",
    summary: "Led engineering for a journal platform built from scratch.",
    highlights: [
      "Built the end-to-end platform: custom WYSIWYG editor, payment gateway and admin dashboard for content and ads",
      "Added a Python AI chatbot for user support and content discovery",
      "Designed the MySQL schema, and ran CI/CD on a self-hosted GitHub Actions runner on the Linux VPS",
    ],
    tech: ["python", "mysql", "actions", "linux"],
  },
  {
    id: "potafo",
    company: "Potafo",
    kind: "Food & grocery delivery",
    role: "Full-Stack Developer",
    city: "Calicut, Kerala",
    start: "Nov 2025",
    end: "Nov 2026",
    year: "2025–26",
    color: "#F2600C",
    summary: "Modernising a delivery platform and the team's engineering workflow.",
    highlights: [
      "Split a monolithic Django delivery service into React and FastAPI microservices",
      "Built a real-time order analytics and vendor heatmap system with FastAPI and MapLibre GL",
      "Moved mapping from Google and Ola Maps to OpenStreetMap, cutting licensing fees by 60%",
      "Set up AI workflows for TDD, code review and PR generation",
    ],
    tech: ["fastapi", "react", "django", "python", "maplibre", "osm"],
  },
  {
    id: "actionlabs",
    company: "ActionLabs",
    kind: "Software",
    role: "Senior Software Engineer",
    city: "Wayanad, Kerala",
    start: "Dec 2026",
    end: "Present",
    year: "2026",
    color: "#7C3AED",
    current: true,
    summary: "Just joined as a Senior Software Engineer. Hands-on work begins on 19 December.",
    highlights: ["Joined on 17 December 2026 as a Senior Software Engineer"],
    tech: [],
  },
];

export type Project = {
  id: string;
  name: string;
  tagline: string;
  year: string;
  summary: string;
  role?: string;
  highlights: string[];
  tech: TechId[];
  image: string;
  links: { label: string; href: string }[];
  accent: string;
};

export const projects: Project[] = [
  {
    id: "foodvita",
    name: "FoodVita",
    tagline: "AI calorie & wellness tracker",
    year: "2026",
    summary:
      "A local-first mobile app that scans meals and nutrition labels with AI, tracks workouts, water, weight and fasting, and syncs offline writes to a FastAPI backend.",
    role: "Core contributor · 70+ merged PRs across mobile, backend and web",
    highlights: [
      "Google Play subscriptions with RevenueCat, gating premium nutrition features",
      "In-app account deletion with a 30-day grace period for Play policy compliance",
      "Product analytics forwarded to PostHog",
      "Companion mascot whose moods run on a state machine",
      "Website waitlist wired to the deployed API",
      "Play internal-testing release flow, and a fix for hanging CI test runs",
    ],
    tech: ["reactNative", "expo", "typescript", "fastapi", "postgres", "redis", "sqlite", "revenuecat", "posthog"],
    image: "/projects/foodvita.png",
    links: [{ label: "foodvita.app", href: "https://foodvita.app" }],
    accent: "#84CC16",
  },
  {
    id: "ashan",
    name: "Ashan AI",
    tagline: "AI for everyone, in their language",
    year: "2024",
    summary:
      "A cross-platform AI assistant that gives real-time help in 10+ Indian regional languages, powered by Gemini 2.5 Flash-Lite.",
    highlights: [
      "Multimodal text and audio interaction built for low-literacy users",
      "Native-dialect UI and bot responses across 10+ regional languages",
      "React Native app backed by a Python Flask API",
    ],
    tech: ["reactNative", "python", "flask", "gemini"],
    image: "/projects/ashan.png",
    links: [{ label: "ashan.info", href: "https://ashan.info" }],
    accent: "#2563EB",
  },
  {
    id: "delulu",
    name: "Delulu-Dex",
    tagline: "A decentralized exchange from scratch",
    year: "2023",
    summary:
      "A full-stack decentralized exchange: Solidity contracts with OpenZeppelin, implementing constant-product (x·y=k) automated market making.",
    highlights: [
      "Constant-product AMM pricing written from first principles",
      "Contracts built on audited OpenZeppelin primitives",
      "React front end with wallet connection",
    ],
    tech: ["solidity", "openzeppelin", "ethereum", "react"],
    image: "/projects/delulu.png",
    links: [
      { label: "Live demo", href: "https://delulu-dex.vercel.app/" },
      { label: "GitHub", href: "https://github.com/visionEye0/Delulu-Dex" },
    ],
    accent: "#D946EF",
  },
];
