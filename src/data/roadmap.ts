export type TopicLevel = "Beginner" | "Intermediate" | "Advanced";
export type TopicStatus = "not-started" | "in-progress" | "completed";

export interface RoadmapTopic {
  id: string;
  title: string;
  level: TopicLevel;
  hours: number;
  summary: string;
  project: string;
  skills: string[];
}

export interface RoadmapPhase {
  id: string;
  step: number;
  title: string;
  badge: string;
  color: string;
  description: string;
  topics: RoadmapTopic[];
}

export interface TopicResource {
  title: string;
  url: string;
}

export interface TopicAttachment {
  key: string;
  name: string;
  size: number;
  contentType: string;
  uploadedAt: string;
}

export interface TopicProgress {
  status: TopicStatus;
  checkedSkills: number[];
  notes: string;
  minutesLogged: number;
  resources: TopicResource[];
  projectUrl?: string;
  attachments?: TopicAttachment[];
}

export interface JournalEntry {
  id: string;
  topicId: string;
  topicTitle: string;
  minutes: number;
  confidence: number;
  summary: string;
  date: string;
}

export interface RoadmapState {
  phases: RoadmapPhase[];
  progress: Record<string, TopicProgress>;
  journal: JournalEntry[];
  collapsedPhases: string[];
  theme: "light" | "dark";
}

export const DEFAULT_PHASES: RoadmapPhase[] = [
  {
    id: "phase-1",
    step: 1,
    title: "Web Foundations & HTML5",
    badge: "HTML",
    color: "#f97316",
    description:
      "Understand how browsers and servers talk, and structure semantic, accessible web pages.",
    topics: [
      {
        id: "html-web",
        title: "How the Web Works",
        level: "Beginner",
        hours: 3,
        summary:
          "HTTP/HTTPS request-response cycle, DNS resolution, hosting, and Chrome DevTools inspection.",
        project:
          "Inspect network requests and DOM trees on 3 real websites using DevTools.",
        skills: [
          "DNS, IP & Domain Names",
          "HTTP Methods & Status Codes",
          "Browser Rendering Pipeline",
          "DevTools Elements & Network Tabs",
        ],
      },
      {
        id: "html-semantic",
        title: "Semantic HTML5 & Document Structure",
        level: "Beginner",
        hours: 5,
        summary:
          "Use meaningful tags to structure articles, navigation, headers, tables, and media cleanly.",
        project:
          "Build a multi-section personal resume page using only semantic HTML5.",
        skills: [
          "Document boilerplate & meta tags",
          "Landmarks (header, nav, main, article, footer)",
          "Lists, tables, images & links",
          "Audio, video & figure elements",
        ],
      },
      {
        id: "html-forms",
        title: "Forms, Inputs & Native Validation",
        level: "Beginner",
        hours: 4,
        summary:
          "Collect user input with accessible labels, fieldsets, input types, and built-in constraints.",
        project:
          "Create a course registration form with native HTML5 validation.",
        skills: [
          "Form attributes (action, method)",
          "Input types (email, date, range, file)",
          "Labels, fieldsets & legends",
          "Required, pattern, min/max validation",
        ],
      },
      {
        id: "html-a11y",
        title: "Accessibility (a11y) & SEO Basics",
        level: "Beginner",
        hours: 4,
        summary:
          "Make websites usable for screen readers and keyboard users while improving search discoverability.",
        project:
          "Audit your resume page with Lighthouse and achieve 95+ Accessibility & SEO.",
        skills: [
          "Alt text & heading hierarchy",
          "Keyboard focus & tabindex",
          "ARIA roles & aria-label",
          "Open Graph & meta descriptions",
        ],
      },
    ],
  },
  {
    id: "phase-2",
    step: 2,
    title: "Modern CSS & Responsive Design",
    badge: "CSS",
    color: "#0ea5e9",
    description:
      "Style interfaces with modern layout systems, responsive breakpoints, animations, and Tailwind CSS.",
    topics: [
      {
        id: "css-core",
        title: "Box Model, Selectors & Specificity",
        level: "Beginner",
        hours: 5,
        summary:
          "Master how margin, border, padding, cascade rules, and stacking contexts work.",
        project:
          "Style a typography-focused blog post with clean spacing and hierarchy.",
        skills: [
          "Box-sizing: border-box",
          "Combinators & pseudo-classes",
          "Specificity & cascade layers",
          "Positioning (relative, absolute, sticky, fixed)",
        ],
      },
      {
        id: "css-layout",
        title: "Flexbox & CSS Grid Layouts",
        level: "Beginner",
        hours: 7,
        summary:
          "Build 1D component alignments with Flexbox and 2D page architectures with CSS Grid.",
        project:
          "Build a Bento-grid portfolio layout that adapts cleanly across screen sizes.",
        skills: [
          "Flex direction, wrap, justify & align",
          "Grid template columns, fr units & minmax",
          "Auto-fit / auto-fill responsive grids",
          "Gap & grid-area placement",
        ],
      },
      {
        id: "css-responsive",
        title: "Responsive Design & Fluid Units",
        level: "Beginner",
        hours: 5,
        summary:
          "Design mobile-first interfaces using rem, clamp(), viewport units, and container queries.",
        project:
          "Convert a desktop pricing table into a fluid mobile-first layout.",
        skills: [
          "Mobile-first media queries",
          "Relative units (rem, em, %, dvh)",
          "Fluid typography with clamp()",
          "Responsive images (srcset, object-fit)",
        ],
      },
      {
        id: "css-motion",
        title: "CSS Variables, Transitions & Animations",
        level: "Intermediate",
        hours: 4,
        summary:
          "Theme apps with custom properties and craft smooth micro-interactions.",
        project:
          "Create a light/dark theme switcher with smooth card hover transitions.",
        skills: [
          "Custom properties (--var)",
          "Transitions & easing curves",
          "@keyframes animations",
          "prefers-reduced-motion support",
        ],
      },
      {
        id: "css-tailwind",
        title: "Tailwind CSS v4 Setup, Utility-First & CSS-First Core",
        level: "Intermediate",
        hours: 5,
        summary:
          "Install Tailwind CSS v4 with @import \"tailwindcss\" and build consistent UIs rapidly with utility classes.",
        project:
          "Rebuild a SaaS landing hero & feature grid entirely with Tailwind CSS v4.",
        skills: [
          "Zero-config v4 setup (@tailwindcss/postcss & Vite)",
          "CSS-first entry (@import \"tailwindcss\";)",
          "Spacing, typography, shadows & color scale",
          "Arbitrary values ([...]) & dynamic numeric spacing",
        ],
      },
      {
        id: "css-tailwind-layout",
        title: "Tailwind Responsive, Grid, Flexbox & Container Queries",
        level: "Intermediate",
        hours: 5,
        summary:
          "Architect fluid layouts using Tailwind breakpoints, CSS Grid subgrid, and built-in @container queries.",
        project:
          "Build a responsive dashboard shell with collapsible sidebar and @container-aware cards.",
        skills: [
          "Responsive breakpoints (sm, md, lg, xl, 2xl)",
          "Flexbox & Grid utilities (grid-cols-*, subgrid)",
          "Built-in Container Queries (@container, @sm, @md)",
          "Logical properties (ps, pe, ms, me) & size-*",
        ],
      },
      {
        id: "css-tailwind-variants",
        title: "Tailwind States, Dark Mode, Group/Peer & has-* Variants",
        level: "Intermediate",
        hours: 5,
        summary:
          "Craft interactive UI states without custom JS using composable state, parent, sibling, and dark variants.",
        project:
          "Create an interactive pricing & checkout form styled purely with peer, group, and has-* variants.",
        skills: [
          "Interactive states (hover, focus-visible, active, disabled)",
          "Parent & sibling styling (group/*, peer/*)",
          "Modern relational variants (has-[:checked], not-*)",
          "Dark mode & @custom-variant dark theming",
        ],
      },
      {
        id: "css-tailwind-v4",
        title: "Latest Tailwind v4: @theme, @utility, OKLCH & 3D",
        level: "Advanced",
        hours: 6,
        summary:
          "Master Tailwind CSS v4's Oxide engine, CSS @theme tokens, custom @utility rules, OKLCH colors, and 3D transforms.",
        project:
          "Design a custom brand design system using @theme tokens, OKLCH palettes, and 3D card flip effects.",
        skills: [
          "@theme directive & CSS variable design tokens",
          "Custom utilities & variants (@utility, @custom-variant)",
          "OKLCH wide-gamut colors & color-mix opacity",
          "Native 3D transforms (perspective-*, rotate-x-*, translate-z-*)",
          "@starting-style entry animations & field-sizing",
        ],
      },
      {
        id: "css-tailwind-components",
        title: "Tailwind Design Systems, cn(), CVA & UI Kits",
        level: "Advanced",
        hours: 6,
        summary:
          "Scale Tailwind in production React/Next.js apps with class merging, variant APIs, and accessible primitives.",
        project:
          "Publish a reusable Button, Badge, Modal & Form component kit powered by cn() and CVA.",
        skills: [
          "Conflict-free class merging (clsx + tailwind-merge cn())",
          "Component variants with Class Variance Authority (CVA)",
          "Official plugins (@tailwindcss/typography & forms)",
          "Extracting clean React components vs @apply discipline",
        ],
      },
    ],
  },
  {
    id: "phase-3",
    step: 3,
    title: "JavaScript & TypeScript Mastery",
    badge: "JS / TS",
    color: "#eab308",
    description:
      "Add interactivity, handle asynchronous APIs, and write type-safe modern JavaScript.",
    topics: [
      {
        id: "js-basics",
        title: "Variables, Functions, Scope & Closures",
        level: "Beginner",
        hours: 8,
        summary:
          "Core language mechanics: let/const, lexical scope, closures, hoisting, and this.",
        project:
          "Build a browser-based budget calculator using closures and clean functions.",
        skills: [
          "let, const & primitive vs reference types",
          "Arrow functions & default params",
          "Lexical scope & closures",
          "Control flow & loops",
        ],
      },
      {
        id: "js-es6",
        title: "Arrays, Objects & ES6+ Patterns",
        level: "Beginner",
        hours: 7,
        summary:
          "Transform data cleanly with map, filter, reduce, destructuring, spread, and ES modules.",
        project:
          "Write a data pipeline that filters, groups, and summarizes student grades.",
        skills: [
          "map, filter, reduce & find",
          "Destructuring & spread/rest syntax",
          "Optional chaining (?.) & nullish (??)",
          "ES Modules (import / export)",
        ],
      },
      {
        id: "js-dom",
        title: "DOM Manipulation & Events",
        level: "Beginner",
        hours: 7,
        summary:
          "Query elements, update the DOM dynamically, delegate events, and manage forms.",
        project:
          "Build an interactive task manager with search, filters, and localStorage.",
        skills: [
          "querySelector & DOM traversal",
          "Event listeners & event delegation",
          "Creating & updating nodes safely",
          "Form submission & custom validation",
        ],
      },
      {
        id: "js-async",
        title: "Async JS, Promises & Fetch API",
        level: "Intermediate",
        hours: 8,
        summary:
          "Understand the event loop, write clean async/await code, and consume REST APIs.",
        project:
          "Build a live weather or GitHub profile explorer using the Fetch API.",
        skills: [
          "Event loop & microtask queue",
          "Promises (then, catch, Promise.all)",
          "async / await & try/catch error handling",
          "Fetch API, JSON parsing & AbortController",
        ],
      },
      {
        id: "js-ts",
        title: "TypeScript Essentials",
        level: "Intermediate",
        hours: 10,
        summary:
          "Catch bugs before runtime with static types, interfaces, unions, and generics.",
        project:
          "Refactor your task manager app into strict TypeScript with typed state.",
        skills: [
          "Primitive, array & object types",
          "Interfaces vs Type aliases",
          "Union, literal & utility types (Partial, Pick)",
          "Generics & type narrowing",
        ],
      },
    ],
  },
  {
    id: "phase-4",
    step: 4,
    title: "Git, CLI & Developer Tooling",
    badge: "Tools",
    color: "#64748b",
    description:
      "Version control, package managers, and automated code formatting used on real teams.",
    topics: [
      {
        id: "tools-git",
        title: "Git & GitHub Collaboration",
        level: "Beginner",
        hours: 6,
        summary:
          "Track history, work on feature branches, resolve merge conflicts, and open clean PRs.",
        project:
          "Create a GitHub repo, branch a feature, resolve a simulated conflict, and merge a PR.",
        skills: [
          "init, add, commit, status & log",
          "Branching, merging & rebasing basics",
          "Pull Requests & code review workflow",
          ".gitignore & SSH keys",
        ],
      },
      {
        id: "tools-npm",
        title: "Node.js, npm/pnpm & Vite",
        level: "Beginner",
        hours: 3,
        summary:
          "Manage dependencies, run scripts, and bundle modern front-end projects fast.",
        project: "Scaffold a TypeScript + Tailwind starter project using Vite.",
        skills: [
          "package.json & lockfiles",
          "Semantic versioning (^ and ~)",
          "Running scripts & npx",
          "Environment variables (.env)",
        ],
      },
      {
        id: "tools-lint",
        title: "ESLint, Prettier & Debugging",
        level: "Beginner",
        hours: 3,
        summary:
          "Enforce consistent style and inspect runtime bugs with breakpoints.",
        project:
          "Configure ESLint + Prettier with format-on-save in your editor.",
        skills: [
          "ESLint rules & flat config",
          "Prettier formatting",
          "VS Code & browser breakpoints",
          "Source maps & stack traces",
        ],
      },
      {
        id: "tools-cli",
        title: "Terminal, Bash/Zsh & Shell Scripting",
        level: "Beginner",
        hours: 4,
        summary:
          "Navigate Unix/WSL terminals, automate repetitive tasks, and debug servers with CLI tools.",
        project:
          "Write a shell script that sets up a project, checks health endpoints with curl, and logs output.",
        skills: [
          "Filesystem navigation, grep, sed & pipes",
          "SSH keys, permissions (chmod) & dotfiles",
          "Process & port inspection (lsof, ps, kill)",
          "HTTP testing with curl & jq",
        ],
      },
    ],
  },
  {
    id: "phase-5",
    step: 5,
    title: "React Core & Ecosystem",
    badge: "React",
    color: "#06b6d4",
    description:
      "Build composable, state-driven user interfaces with React hooks and modern state libraries.",
    topics: [
      {
        id: "react-components",
        title: "Components, JSX, Props & Lists",
        level: "Intermediate",
        hours: 7,
        summary:
          "Think in components, pass typed props, render lists with keys, and handle conditional UI.",
        project:
          "Build a filterable product catalog with reusable Card and Badge components.",
        skills: [
          "Functional components & JSX rules",
          "Props, children & composition",
          "Conditional rendering patterns",
          "Rendering lists with stable keys",
        ],
      },
      {
        id: "react-hooks",
        title: "State & Core Hooks (useState, useEffect, useRef)",
        level: "Intermediate",
        hours: 10,
        summary:
          "Manage local state immutably, synchronize side effects, and reference DOM nodes.",
        project:
          "Build a Pomodoro study timer with sound alerts and session history.",
        skills: [
          "useState & functional updates",
          "Lifting state up",
          "useEffect dependencies & cleanup",
          "useRef for DOM & mutable values",
        ],
      },
      {
        id: "react-advanced",
        title: "Context API, Custom Hooks & Performance",
        level: "Intermediate",
        hours: 8,
        summary:
          "Extract reusable logic into custom hooks and avoid unnecessary re-renders.",
        project:
          "Create a custom useLocalStorage hook and ThemeContext provider.",
        skills: [
          "Writing reusable custom hooks",
          "Context API + useReducer",
          "useMemo, useCallback & React.memo",
          "React DevTools Profiler",
        ],
      },
      {
        id: "react-forms",
        title: "Forms & Validation (React Hook Form + Zod)",
        level: "Intermediate",
        hours: 6,
        summary:
          "Handle complex multi-step forms with schema-based TypeScript validation.",
        project: "Build a multi-step onboarding wizard with Zod validation.",
        skills: [
          "Controlled vs uncontrolled inputs",
          "React Hook Form register & errors",
          "Zod schema validation",
          "Accessible error messaging",
        ],
      },
      {
        id: "react-state",
        title: "Server State & Global State (TanStack Query, Zustand)",
        level: "Intermediate",
        hours: 9,
        summary:
          "Cache API data with automatic revalidation and manage clean client global state.",
        project:
          "Build a paginated movie search app with cached queries and favorites.",
        skills: [
          "TanStack Query (useQuery, useMutation)",
          "Cache invalidation & optimistic updates",
          "Zustand store & selectors",
          "Loading, error & skeleton states",
        ],
      },
    ],
  },
  {
    id: "phase-6",
    step: 6,
    title: "Next.js (App Router & Full-Stack)",
    badge: "Next.js",
    color: "#6366f1",
    description:
      "Master React Server Components, App Router, Server Actions, Auth, and production optimization.",
    topics: [
      {
        id: "next-routing",
        title: "App Router, Layouts & Dynamic Routes",
        level: "Intermediate",
        hours: 7,
        summary:
          "Organize apps with nested layouts, route groups, dynamic segments, and loading/error boundaries.",
        project:
          "Build a multi-page documentation site with nested sidebar layouts.",
        skills: [
          "page.tsx, layout.tsx & template.tsx",
          "Dynamic routes ([slug]) & catch-all",
          "loading.tsx, error.tsx & not-found.tsx",
          "next/link & useRouter navigation",
        ],
      },
      {
        id: "next-rsc",
        title: "Server Components (RSC) vs Client Components",
        level: "Intermediate",
        hours: 7,
        summary:
          'Know when to render on the server vs adding "use client" for interactivity.',
        project:
          "Refactor a dashboard to fetch data in Server Components and pass props to interactive islands.",
        skills: [
          "Default Server Components benefits",
          '"use client" boundary placement',
          "Composition pattern (children prop)",
          "Streaming with React Suspense",
        ],
      },
      {
        id: "next-data",
        title: "Data Fetching, Caching & Revalidation",
        level: "Advanced",
        hours: 7,
        summary:
          "Control static vs dynamic rendering, ISR, and on-demand cache revalidation.",
        project:
          "Build a blog with static generation and on-demand revalidation on publish.",
        skills: [
          "Static vs Dynamic rendering",
          "revalidatePath & revalidateTag",
          "generateStaticParams",
          "Parallel data fetching with Promise.all",
        ],
      },
      {
        id: "next-actions",
        title: "Server Actions & Route Handlers",
        level: "Advanced",
        hours: 8,
        summary:
          "Mutate data securely from forms with Server Actions and expose REST endpoints when needed.",
        project:
          "Build a full-stack feedback board with Server Actions and optimistic UI.",
        skills: [
          '"use server" Server Actions',
          "useActionState & form validation",
          "Route Handlers (route.ts GET/POST)",
          "Handling cookies & headers",
        ],
      },
      {
        id: "next-auth",
        title: "Authentication & Middleware",
        level: "Advanced",
        hours: 5,
        summary:
          "Protect routes, manage sessions/JWTs, and run edge middleware cleanly.",
        project:
          "Add GitHub/Google sign-in and protected dashboard routes to your Next.js app.",
        skills: [
          "Auth.js / NextAuth or Clerk setup",
          "Session & JWT verification",
          "middleware.ts route protection",
          "Role-based access checks",
        ],
      },
      {
        id: "next-opt",
        title: "SEO Metadata, next/image & next/font",
        level: "Intermediate",
        hours: 4,
        summary:
          "Optimize Core Web Vitals, dynamic Open Graph images, and sitemaps.",
        project:
          "Add dynamic generateMetadata and sitemap.ts to your Next.js project.",
        skills: [
          "Static & generateMetadata API",
          "next/image sizing & priority",
          "next/font zero-layout-shift fonts",
          "robots.ts & sitemap.ts",
        ],
      },
    ],
  },
  {
    id: "phase-7",
    step: 7,
    title: "Backend, Databases & Security",
    badge: "Full-Stack",
    color: "#10b981",
    description:
      "Design relational schemas, query databases safely with ORMs, and secure full-stack apps.",
    topics: [
      {
        id: "be-apis",
        title: "REST API Design & Status Codes",
        level: "Intermediate",
        hours: 6,
        summary:
          "Design predictable endpoints, pagination, filtering, and structured error responses.",
        project: "Design and document a REST API for an e-learning platform.",
        skills: [
          "RESTful resource naming",
          "Pagination, sorting & filtering",
          "Request validation with Zod",
          "Rate limiting basics",
        ],
      },
      {
        id: "be-db",
        title: "PostgreSQL & Relational Data Modeling",
        level: "Intermediate",
        hours: 10,
        summary:
          "Model one-to-many and many-to-many relationships, indexes, and SQL joins.",
        project:
          "Design a normalized schema for users, courses, lessons, and progress.",
        skills: [
          "Tables, primary & foreign keys",
          "SELECT, JOIN, GROUP BY & indexes",
          "1:N and M:N relationships",
          "Transactions & ACID basics",
        ],
      },
      {
        id: "be-orm",
        title: "Prisma / Drizzle ORM & Migrations",
        level: "Intermediate",
        hours: 8,
        summary:
          "Query PostgreSQL with end-to-end TypeScript safety inside Next.js.",
        project:
          "Connect your Next.js Roadmap app to PostgreSQL using Prisma or Drizzle.",
        skills: [
          "Schema definition & relations",
          "Running migrations & seeding",
          "Type-safe CRUD queries",
          "Connection pooling in serverless",
        ],
      },
      {
        id: "be-sec",
        title: "Web Security Essentials",
        level: "Advanced",
        hours: 6,
        summary:
          "Defend against XSS, CSRF, SQL injection, and leaked secrets.",
        project:
          "Run a security checklist audit on your full-stack Next.js app.",
        skills: [
          "Preventing XSS & SQL injection",
          "CORS & CSRF protection",
          "Password hashing (bcrypt/argon2)",
          "Server-only secrets & env validation",
        ],
      },
      {
        id: "be-node-api",
        title: "Node.js, Express / Hono & API Architecture",
        level: "Intermediate",
        hours: 9,
        summary:
          "Structure scalable backend services with middleware, validation, and clean error boundaries.",
        project:
          "Build a modular REST microservice with Hono/Express, Zod validation, and cursor pagination.",
        skills: [
          "Middleware pipelines & request lifecycle",
          "Schema validation with Zod",
          "Centralized error handling & HTTP problem JSON",
          "Cursor vs offset pagination & filtering",
        ],
      },
      {
        id: "be-redis-queues",
        title: "Redis, Caching & Background Queues",
        level: "Intermediate",
        hours: 8,
        summary:
          "Speed up reads with Redis caching, protect APIs with rate limits, and offload slow work to queues.",
        project:
          "Add Redis rate limiting and a background email/webhook queue worker with retries.",
        skills: [
          "Cache-aside pattern, TTL & invalidation",
          "Sliding-window rate limiting",
          "Job queues (BullMQ / Upstash) & retries",
          "Idempotency keys & dead-letter queues",
        ],
      },
      {
        id: "be-realtime",
        title: "Realtime WebSockets & Server-Sent Events (SSE)",
        level: "Intermediate",
        hours: 7,
        summary:
          "Deliver live updates, notifications, and streaming responses without polling.",
        project:
          "Implement live class presence and streaming updates using SSE or WebSockets.",
        skills: [
          "WebSockets vs Server-Sent Events (SSE)",
          "Pub/Sub channels & room broadcasting",
          "Reconnection backoff & heartbeat pings",
          "Auth & authorization on live connections",
        ],
      },
      {
        id: "be-storage",
        title: "Cloud Object Storage (S3 / R2) & Media Pipelines",
        level: "Intermediate",
        hours: 6,
        summary:
          "Store user uploads securely using private buckets and presigned URLs.",
        project:
          "Build a presigned direct-to-S3 file uploader with MIME/size validation.",
        skills: [
          "Private vs public S3-compatible buckets",
          "Presigned PUT upload & GET download URLs",
          "File type, size & filename sanitization",
          "CDN caching & image optimization",
        ],
      },
    ],
  },
  {
    id: "phase-8",
    step: 8,
    title: "Testing, CI/CD & Production",
    badge: "Ship It",
    color: "#8b5cf6",
    description:
      "Ship reliable apps with automated tests, CI pipelines, and real-world monitoring.",
    topics: [
      {
        id: "ship-unit",
        title: "Unit & Component Testing (Vitest + RTL)",
        level: "Intermediate",
        hours: 8,
        summary:
          "Test pure logic and React UI behavior the way users interact with it.",
        project:
          "Write unit tests for progress calculations and component tests for filters.",
        skills: [
          "Vitest test runner & assertions",
          "React Testing Library queries",
          "User-event simulation",
          "Mocking API calls",
        ],
      },
      {
        id: "ship-e2e",
        title: "End-to-End Testing (Playwright)",
        level: "Advanced",
        hours: 7,
        summary: "Automate critical user journeys across real browsers.",
        project:
          "Write Playwright tests for marking a topic complete and exporting data.",
        skills: [
          "Locators & web-first assertions",
          "Testing forms & navigation flows",
          "Fixtures & auth state reuse",
          "Running headless in CI",
        ],
      },
      {
        id: "ship-deploy",
        title: "Vercel, GitHub Actions & Core Web Vitals",
        level: "Intermediate",
        hours: 7,
        summary:
          "Automate linting/testing on PRs, deploy preview environments, and monitor speed.",
        project:
          "Deploy your Next.js Roadmap app to Vercel with a GitHub Actions CI workflow.",
        skills: [
          "Vercel preview & production deploys",
          "GitHub Actions lint/typecheck/test CI",
          "Core Web Vitals (LCP, INP, CLS)",
          "Error tracking & analytics",
        ],
      },
      {
        id: "ship-docker",
        title: "Docker, Compose & Containerization",
        level: "Intermediate",
        hours: 8,
        summary:
          "Package apps reproducibly with multi-stage Dockerfiles and multi-service Compose stacks.",
        project:
          "Containerize a Next.js + PostgreSQL + Redis stack using Docker Compose.",
        skills: [
          "Multi-stage Dockerfile & image slimming",
          "Docker Compose (app, Postgres, Redis)",
          "Volumes, networks & .dockerignore",
          "Healthchecks & non-root container users",
        ],
      },
      {
        id: "ship-monitoring",
        title: "Observability, OpenTelemetry & Error Monitoring",
        level: "Advanced",
        hours: 6,
        summary:
          "Diagnose production failures quickly with traces, structured logs, and error alerts.",
        project:
          "Instrument API routes with OpenTelemetry spans, Sentry error capture, and /api/health checks.",
        skills: [
          "Structured JSON logging & correlation IDs",
          "Sentry error tracking & source maps",
          "OpenTelemetry traces & latency spans",
          "Uptime probes & alerting thresholds",
        ],
      },
    ],
  },
  {
    id: "phase-9",
    step: 9,
    title: "System Design, AI & Cloud Architecture",
    badge: "Architect",
    color: "#ec4899",
    description:
      "Design scalable distributed systems, integrate production AI/LLM workflows, and ship a complete SaaS.",
    topics: [
      {
        id: "arch-system-design",
        title: "System Design & Scalability Fundamentals",
        level: "Advanced",
        hours: 10,
        summary:
          "Architect high-traffic systems using load balancing, indexing, replication, and edge caching.",
        project:
          "Write an architecture design doc for a 100k-user SaaS with read replicas and CDN caching.",
        skills: [
          "Load balancing & horizontal scaling",
          "Database indexing, N+1 & read replicas",
          "CDN edge caching & stale-while-revalidate",
          "CAP theorem, consistency & failure modes",
        ],
      },
      {
        id: "arch-ai-llm",
        title: "AI Engineering, LLM APIs & RAG",
        level: "Advanced",
        hours: 10,
        summary:
          "Build reliable AI features with streaming, structured outputs, tool calling, and vector search.",
        project:
          "Build a streaming AI assistant with tool calling and pgvector semantic document search.",
        skills: [
          "Vercel AI SDK / OpenAI / Gemini streaming",
          "Structured JSON outputs with Zod schemas",
          "Function/tool calling & agent loops",
          "Embeddings, chunking & pgvector RAG",
        ],
      },
      {
        id: "arch-capstone",
        title: "Capstone: Production Multi-Tenant SaaS",
        level: "Advanced",
        hours: 16,
        summary:
          "Combine frontend, backend, auth, billing, queues, and CI/CD into a live portfolio product.",
        project:
          "Launch a multi-tenant SaaS with RBAC, Stripe webhooks, background jobs, and automated tests.",
        skills: [
          "Multi-tenant RBAC & organization scoping",
          "Stripe checkout & signed webhook handling",
          "Automated CI/CD + smoke tests on deploy",
          "Custom domain, SSL & production runbook",
        ],
      },
    ],
  },
];

/**
 * Merges any newly added default phases/topics into an existing phases array
 * without overwriting teacher/admin customizations.
 */
export function mergeWithDefaultPhases(existing: RoadmapPhase[]): {
  phases: RoadmapPhase[];
  changed: boolean;
} {
  let changed = false;
  const phases = existing.map((p) => ({
    ...p,
    topics: [...(p.topics ?? [])],
  }));

  for (const defPhase of DEFAULT_PHASES) {
    const existingPhase = phases.find((p) => p.id === defPhase.id);
    if (!existingPhase) {
      phases.push(structuredClone(defPhase));
      changed = true;
      continue;
    }

    for (const defTopic of defPhase.topics) {
      const hasTopic = existingPhase.topics.some((t) => t.id === defTopic.id);
      if (!hasTopic) {
        existingPhase.topics.push(structuredClone(defTopic));
        changed = true;
      }
    }
  }

  return { phases, changed };
}

export function createInitialState(): RoadmapState {
  const phases = structuredClone(DEFAULT_PHASES);
  const progress: Record<string, TopicProgress> = {};
  for (const p of phases) {
    for (const t of p.topics) {
      progress[t.id] = {
        status: "not-started",
        checkedSkills: [],
        notes: "",
        minutesLogged: 0,
        resources: [],
      };
    }
  }
  return {
    phases,
    progress,
    journal: [],
    collapsedPhases: [],
    theme: "light",
  };
}
