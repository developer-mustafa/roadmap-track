import type { RoadmapPhase, RoadmapTopic } from "@/data/roadmap";
import type { Locale } from "./types";

interface PhaseTranslation {
  title: string;
  badge: string;
  description: string;
}

interface TopicTranslation {
  title: string;
  summary: string;
  project: string;
  skills: string[];
}

const PHASE_BN: Record<string, PhaseTranslation> = {
  "phase-1": {
    title: "ওয়েব ফাউন্ডেশন ও HTML5",
    badge: "HTML",
    description:
      "ব্রাউজার ও সার্ভার কীভাবে কাজ করে তা বুঝুন এবং সেমান্টিক ও অ্যাক্সেসিবল ওয়েব পেজ তৈরি করুন।",
  },
  "phase-2": {
    title: "আধুনিক CSS ও রেসপনসিভ ডিজাইন",
    badge: "CSS",
    description:
      "আধুনিক লেআউট সিস্টেম, রেসপনসিভ ব্রেকপয়েন্ট, অ্যানিমেশন ও Tailwind CSS দিয়ে সুন্দর UI তৈরি করুন।",
  },
  "phase-3": {
    title: "JavaScript ও TypeScript দক্ষতা",
    badge: "JS / TS",
    description:
      "ওয়েবসাইটে ইন্টারঅ্যাক্টিভিটি যোগ করুন, অ্যাসিঙ্ক্রোনাস API ব্যবহার করুন এবং টাইপ-সেফ আধুনিক JavaScript লিখুন।",
  },
  "phase-4": {
    title: "Git, CLI ও ডেভেলপার টুলিং",
    badge: "টুলস",
    description:
      "প্রফেশনাল টিমে ব্যবহৃত ভার্সন কন্ট্রোল, প্যাকেজ ম্যানেজার এবং অটোমেটেড কোড ফরম্যাটিং শিখুন।",
  },
  "phase-5": {
    title: "React কোর ও ইকোসিস্টেম",
    badge: "React",
    description:
      "React Hooks এবং আধুনিক স্টেট লাইব্রেরি দিয়ে কম্পোজেবল ও স্টেট-ড্রিভেন ইউজার ইন্টারফেস তৈরি করুন।",
  },
  "phase-6": {
    title: "Next.js (App Router ও ফুল-স্ট্যাক)",
    badge: "Next.js",
    description:
      "React Server Components, App Router, Server Actions, Auth এবং প্রোডাকশন অপ্টিমাইজেশন আয়ত্ত করুন।",
  },
  "phase-7": {
    title: "ব্যাকএন্ড, ডেটাবেজ ও নিরাপত্তা",
    badge: "ফুল-স্ট্যাক",
    description:
      "রিলেশনাল স্কিমা ডিজাইন করুন, ORM দিয়ে নিরাপদভাবে ডেটাবেজ কোয়েরি করুন এবং অ্যাপ সুরক্ষিত রাখুন।",
  },
  "phase-8": {
    title: "টেস্টিং, CI/CD ও প্রোডাকশন",
    badge: "শিপিং",
    description:
      "অটোমেটেড টেস্ট, CI পাইপলাইন এবং রিয়েল-ওয়ার্ল্ড মনিটরিংসহ নির্ভরযোগ্য অ্যাপ লাইভ করুন।",
  },
  "phase-9": {
    title: "সিস্টেম ডিজাইন, AI ও ক্লাউড আর্কিটেকচার",
    badge: "আর্কিটেক্ট",
    description:
      "স্কেলেবল ডিস্ট্রিবিউটেড সিস্টেম ডিজাইন করুন, প্রোডাকশন AI/LLM ওয়ার্কফ্লো যুক্ত করুন এবং পূর্ণাঙ্গ SaaS লাইভ করুন।",
  },
};

const TOPIC_BN: Record<string, TopicTranslation> = {
  "html-web": {
    title: "ওয়েব কীভাবে কাজ করে",
    summary:
      "HTTP/HTTPS রিকোয়েস্ট-রেসপন্স সাইকেল, DNS রেজোলিউশন, হোস্টিং ও Chrome DevTools পরিদর্শন।",
    project: "DevTools দিয়ে ৩টি রিয়েল ওয়েবসাইটের নেটওয়ার্ক রিকোয়েস্ট ও DOM ট্রি পর্যবেক্ষণ করুন।",
    skills: [
      "DNS, IP ও ডোমেইন নাম",
      "HTTP মেথড ও স্ট্যাটাস কোড",
      "ব্রাউজার রেন্ডারিং পাইপলাইন",
      "DevTools Elements ও Network ট্যাব",
    ],
  },
  "html-semantic": {
    title: "সেমান্টিক HTML5 ও ডকুমেন্ট স্ট্রাকচার",
    summary:
      "আর্টিকেল, ন্যাভিগেশন, হেডার, টেবিল ও মিডিয়া পরিষ্কারভাবে সাজাতে অর্থবহ ট্যাগ ব্যবহার করুন।",
    project: "শুধুমাত্র সেমান্টিক HTML5 ব্যবহার করে একটি মাল্টি-সেকশন পার্সোনাল রিজিউমি পেজ তৈরি করুন।",
    skills: [
      "ডকুমেন্ট বয়লারপ্লেট ও meta ট্যাগ",
      "ল্যান্ডমার্ক ট্যাগ (header, nav, main, article, footer)",
      "লিস্ট, টেবিল, ছবি ও লিংক",
      "অডিও, ভিডিও ও figure এলিমেন্ট",
    ],
  },
  "html-forms": {
    title: "ফর্ম, ইনপুট ও নেটিভ ভ্যালিডেশন",
    summary:
      "অ্যাক্সেসিবল লেবেল, ফিল্ডসেট, ইনপুট টাইপ ও বিল্ট-ইন ভ্যালিডেশনের মাধ্যমে ব্যবহারকারীর তথ্য সংগ্রহ করুন।",
    project: "নেটিভ HTML5 ভ্যালিডেশনসহ একটি কোর্স রেজিস্ট্রেশন ফর্ম তৈরি করুন।",
    skills: [
      "ফর্ম অ্যাট্রিবিউট (action, method)",
      "ইনপুট টাইপ (email, date, range, file)",
      "Label, fieldset ও legend",
      "required, pattern, min/max ভ্যালিডেশন",
    ],
  },
  "html-a11y": {
    title: "অ্যাক্সেসিবিলিটি (a11y) ও SEO মৌলিক বিষয়",
    summary:
      "স্ক্রিন রিডার ও কীবোর্ড ব্যবহারকারীদের জন্য ওয়েবসাইট সহজলভ্য করুন এবং সার্চ র‍্যাংকিং বাড়ান।",
    project: "Lighthouse দিয়ে আপনার রিজিউমি পেজ অডিট করে Accessibility ও SEO-তে ৯৫+ স্কোর অর্জন করুন।",
    skills: [
      "Alt টেক্সট ও হেডিং হায়ারার্কি",
      "কীবোর্ড ফোকাস ও tabindex",
      "ARIA roles ও aria-label",
      "Open Graph ও meta description",
    ],
  },
  "css-core": {
    title: "বক্স মডেল, সিলেক্টর ও স্পেসিফিসিটি",
    summary:
      "margin, border, padding, ক্যাসকেড নিয়ম ও স্ট্যাকিং কনটেক্সট কীভাবে কাজ করে তা আয়ত্ত করুন।",
    project: "সঠিক স্পেসিং ও টাইপোগ্রাফি হায়ারার্কিসহ একটি ব্লগ পোস্ট স্টাইল করুন।",
    skills: [
      "box-sizing: border-box",
      "কম্বিনেটর ও pseudo-classes",
      "স্পেসিফিসিটি ও cascade layers",
      "পজিশনিং (relative, absolute, sticky, fixed)",
    ],
  },
  "css-layout": {
    title: "Flexbox ও CSS Grid লেআউট",
    summary:
      "Flexbox দিয়ে ১-ডাইমেনশনাল অ্যালাইনমেন্ট ও CSS Grid দিয়ে ২-ডাইমেনশনাল পেজ লেআউট তৈরি করুন।",
    project: "সব স্ক্রিনে মানানসই একটি Bento-grid পোর্টফোলিও লেআউট তৈরি করুন।",
    skills: [
      "flex-direction, wrap, justify ও align",
      "grid-template-columns, fr ও minmax",
      "auto-fit / auto-fill রেসপনসিভ গ্রিড",
      "gap ও grid-area প্লেসমেন্ট",
    ],
  },
  "css-responsive": {
    title: "রেসপনসিভ ডিজাইন ও ফ্লুইড ইউনিট",
    summary:
      "rem, clamp(), ভিউপোর্ট ইউনিট ও কন্টেইনার কোয়েরি ব্যবহার করে মোবাইল-ফার্স্ট ডিজাইন তৈরি করুন।",
    project: "একটি ডেস্কটপ প্রাইসিং টেবিলকে ফ্লুইড মোবাইল-ফার্স্ট লেআউটে রূপান্তর করুন।",
    skills: [
      "মোবাইল-ফার্স্ট মিডিয়া কোয়েরি",
      "রিলেটিভ ইউনিট (rem, em, %, dvh)",
      "clamp() দিয়ে ফ্লুইড টাইপোগ্রাফি",
      "রেসপনসিভ ইমেজ (srcset, object-fit)",
    ],
  },
  "css-motion": {
    title: "CSS ভেরিয়েবল, ট্রানজিশন ও অ্যানিমেশন",
    summary: "কাস্টম প্রপার্টি দিয়ে থিম তৈরি করুন এবং মসৃণ মাইক্রো-ইন্টারঅ্যাকশন ডিজাইন করুন।",
    project: "মসৃণ কার্ড হোভার ট্রানজিশনসহ একটি লাইট/ডার্ক থিম সুইচার তৈরি করুন।",
    skills: [
      "কাস্টম প্রপার্টি (--var)",
      "Transitions ও easing কার্ভ",
      "@keyframes অ্যানিমেশন",
      "prefers-reduced-motion সাপোর্ট",
    ],
  },
  "css-tailwind": {
    title: "Tailwind CSS v4 সেটআপ, ইউটিলিটি-ফার্স্ট ও CSS-ফার্স্ট কোর",
    summary:
      "@import \"tailwindcss\" দিয়ে Tailwind CSS v4 সেটআপ করুন এবং ইউটিলিটি ক্লাস দিয়ে দ্রুত সামঞ্জস্যপূর্ণ UI তৈরি করুন।",
    project: "সম্পূর্ণ Tailwind CSS v4 দিয়ে একটি SaaS ল্যান্ডিং হিরো ও ফিচার গ্রিড তৈরি করুন।",
    skills: [
      "জিরো-কনফিগ v4 সেটআপ (@tailwindcss/postcss ও Vite)",
      "CSS-ফার্স্ট এন্ট্রি (@import \"tailwindcss\";)",
      "স্পেসিং, টাইপোগ্রাফি, শ্যাডো ও কালার স্কেল",
      "Arbitrary ভ্যালু ([...]) ও ডাইনামিক নিউমেরিক স্পেসিং",
    ],
  },
  "css-tailwind-layout": {
    title: "Tailwind রেসপনসিভ, Grid, Flexbox ও কন্টেইনার কোয়েরি",
    summary:
      "Tailwind ব্রেকপয়েন্ট, CSS Grid subgrid এবং বিল্ট-ইন @container কোয়েরি দিয়ে ফ্লুইড লেআউট তৈরি করুন।",
    project: "কলাপসিবল সাইডবার ও @container-সক্ষম কার্ডসহ একটি রেসপনসিভ ড্যাশবোর্ড শেল তৈরি করুন।",
    skills: [
      "রেসপনসিভ ব্রেকপয়েন্ট (sm, md, lg, xl, 2xl)",
      "Flexbox ও Grid ইউটিলিটি (grid-cols-*, subgrid)",
      "বিল্ট-ইন কন্টেইনার কোয়েরি (@container, @sm, @md)",
      "লজিক্যাল প্রপার্টি (ps, pe, ms, me) ও size-*",
    ],
  },
  "css-tailwind-variants": {
    title: "Tailwind স্টেট, ডার্ক মোড, Group/Peer ও has-* ভ্যারিয়েন্ট",
    summary:
      "কাস্টম JS ছাড়াই state, parent, sibling এবং dark ভ্যারিয়েন্ট ব্যবহার করে ইন্টারঅ্যাক্টিভ UI তৈরি করুন।",
    project: "শুধুমাত্র peer, group ও has-* ভ্যারিয়েন্ট দিয়ে একটি ইন্টারঅ্যাক্টিভ প্রাইসিং ও চেকআউট ফর্ম স্টাইল করুন।",
    skills: [
      "ইন্টারঅ্যাক্টিভ স্টেট (hover, focus-visible, active, disabled)",
      "প্যারেন্ট ও সিবলিং স্টাইলিং (group/*, peer/*)",
      "আধুনিক রিলেশনাল ভ্যারিয়েন্ট (has-[:checked], not-*)",
      "ডার্ক মোড ও @custom-variant dark থিমিং",
    ],
  },
  "css-tailwind-v4": {
    title: "সর্বশেষ Tailwind v4: @theme, @utility, OKLCH ও 3D",
    summary:
      "Tailwind CSS v4-এর Oxide ইঞ্জিন, CSS @theme টোকেন, কাস্টম @utility, OKLCH কালার ও 3D ট্রান্সফর্ম আয়ত্ত করুন।",
    project: "@theme টোকেন, OKLCH প্যালেট ও 3D কার্ড ফ্লিপ ইফেক্ট দিয়ে একটি কাস্টম ব্র্যান্ড ডিজাইন সিস্টেম তৈরি করুন।",
    skills: [
      "@theme ডাইরেক্টিভ ও CSS ভেরিয়েবল ডিজাইন টোকেন",
      "কাস্টম ইউটিলিটি ও ভ্যারিয়েন্ট (@utility, @custom-variant)",
      "OKLCH ওয়াইড-গ্যামাট কালার ও color-mix অপাসিটি",
      "নেটিভ 3D ট্রান্সফর্ম (perspective-*, rotate-x-*, translate-z-*)",
      "@starting-style এন্ট্রি অ্যানিমেশন ও field-sizing",
    ],
  },
  "css-tailwind-components": {
    title: "Tailwind ডিজাইন সিস্টেম, cn(), CVA ও UI কিট",
    summary:
      "প্রোডাকশন React/Next.js অ্যাপে ক্লাস মার্জিং, ভ্যারিয়েন্ট API এবং অ্যাক্সেসিবল প্রিমিটিভসহ Tailwind স্কেল করুন।",
    project: "cn() ও CVA ব্যবহার করে পুনর্ব্যবহারযোগ্য Button, Badge, Modal ও Form কম্পোনেন্ট কিট তৈরি করুন।",
    skills: [
      "কনফ্লিক্ট-মুক্ত ক্লাস মার্জিং (clsx + tailwind-merge cn())",
      "Class Variance Authority (CVA) দিয়ে কম্পোনেন্ট ভ্যারিয়েন্ট",
      "অফিশিয়াল প্লাগইন (@tailwindcss/typography ও forms)",
      "পরিচ্ছন্ন React কম্পোনেন্ট তৈরি বনাম @apply শৃঙ্খলা",
    ],
  },
  "js-basics": {
    title: "ভেরিয়েবল, ফাংশন, স্কোপ ও ক্লোজার",
    summary: "মূল ভাষা মেকানিক্স: let/const, লেক্সিক্যাল স্কোপ, ক্লোজার, হোইস্টিং এবং this।",
    project: "ক্লোজার ও পরিচ্ছন্ন ফাংশন ব্যবহার করে একটি ব্রাউজার-ভিত্তিক বাজেট ক্যালকুলেটর তৈরি করুন।",
    skills: [
      "let, const ও প্রিমিটিভ বনাম রেফারেন্স টাইপ",
      "অ্যারো ফাংশন ও ডিফল্ট প্যারামিটার",
      "লেক্সিক্যাল স্কোপ ও ক্লোজার",
      "কন্ট্রোল ফ্লো ও লুপ",
    ],
  },
  "js-es6": {
    title: "অ্যারে, অবজেক্ট ও ES6+ প্যাটার্ন",
    summary:
      "map, filter, reduce, ডিস্ট্রাকচারিং, স্প্রেড ও ES মডিউল দিয়ে ডেটা সহজে প্রসেস করুন।",
    project: "শিক্ষার্থীদের নম্বর ফিল্টার, গ্রুপ ও সামারি করার একটি ডেটা পাইপলাইন তৈরি করুন।",
    skills: [
      "map, filter, reduce ও find",
      "ডিস্ট্রাকচারিং ও spread/rest সিনট্যাক্স",
      "Optional chaining (?.) ও nullish (??)",
      "ES মডিউল (import / export)",
    ],
  },
  "js-dom": {
    title: "DOM ম্যানিপুলেশন ও ইভেন্টস",
    summary:
      "এলিমেন্ট সিলেক্ট করা, ডাইনামিকভাবে DOM আপডেট করা, ইভেন্ট ডেলিগেশন ও ফর্ম নিয়ন্ত্রণ শিখুন।",
    project: "সার্চ, ফিল্টার ও localStorage সুবিধাসহ একটি ইন্টারঅ্যাক্টিভ টাস্ক ম্যানেজার তৈরি করুন।",
    skills: [
      "querySelector ও DOM ট্রাভার্সাল",
      "ইভেন্ট লিসেনার ও ইভেন্ট ডেলিগেশন",
      "নিরাপদভাবে DOM নোড তৈরি ও আপডেট",
      "ফর্ম সাবমিশন ও কাস্টম ভ্যালিডেশন",
    ],
  },
  "js-async": {
    title: "অ্যাসিঙ্ক JS, Promises ও Fetch API",
    summary:
      "ইভেন্ট লুপ বুঝুন, পরিচ্ছন্ন async/await কোড লিখুন এবং REST API ব্যবহার করুন।",
    project: "Fetch API ব্যবহার করে একটি লাইভ আবহাওয়া বা GitHub প্রোফাইল এক্সপ্লোরার তৈরি করুন।",
    skills: [
      "ইভেন্ট লুপ ও মাইক্রোটাস্ক কিউ",
      "Promises (then, catch, Promise.all)",
      "async / await ও try/catch এরর হ্যান্ডলিং",
      "Fetch API, JSON পার্সিং ও AbortController",
    ],
  },
  "js-ts": {
    title: "TypeScript অত্যাবশ্যকীয় বিষয়",
    summary:
      "স্ট্যাটিক টাইপ, ইন্টারফেস, ইউনিয়ন ও জেনেরিক্স ব্যবহার করে রানটাইমের আগেই বাগ ধরুন।",
    project: "আপনার টাস্ক ম্যানেজার অ্যাপটিকে স্ট্রিক্ট TypeScript ও টাইপড স্টেটে রূপান্তর করুন।",
    skills: [
      "প্রিমিটিভ, অ্যারে ও অবজেক্ট টাইপ",
      "Interface বনাম Type alias",
      "Union, literal ও utility টাইপ (Partial, Pick)",
      "Generics ও type narrowing",
    ],
  },
  "tools-git": {
    title: "Git ও GitHub কোলাবোরেশন",
    summary:
      "কোড ইতিহাস সংরক্ষণ, ফিচার ব্রাঞ্চে কাজ, মার্জ কনফ্লিক্ট সমাধান এবং পরিচ্ছন্ন Pull Request তৈরি শিখুন।",
    project: "একটি GitHub রেপো তৈরি করুন, ফিচার ব্রাঞ্চ খুলুন, কনফ্লিক্ট সমাধান করে PR মার্জ করুন।",
    skills: [
      "init, add, commit, status ও log",
      "ব্রাঞ্চিং, মার্জিং ও রিবেসিং মৌলিক বিষয়",
      "Pull Request ও কোড রিভিউ ওয়ার্কফ্লো",
      ".gitignore ও SSH কী",
    ],
  },
  "tools-npm": {
    title: "Node.js, npm/pnpm ও Vite",
    summary:
      "ডিপেন্ডেন্সি পরিচালনা, স্ক্রিপ্ট রান এবং আধুনিক ফ্রন্ট-এন্ড প্রজেক্ট দ্রুত বান্ডেল করুন।",
    project: "Vite ব্যবহার করে একটি TypeScript + Tailwind স্টার্টার প্রজেক্ট তৈরি করুন।",
    skills: [
      "package.json ও lockfile",
      "সেমান্টিক ভার্সনিং (^ এবং ~)",
      "স্ক্রিপ্ট চালানো ও npx",
      "এনভায়রনমেন্ট ভেরিয়েবল (.env)",
    ],
  },
  "tools-lint": {
    title: "ESLint, Prettier ও ডিবাগিং",
    summary:
      "কোডের স্টাইল একই রকম রাখুন এবং ব্রেকপয়েন্ট ব্যবহার করে রানটাইম বাগ খুঁজে বের করুন।",
    project: "আপনার এডিটরে format-on-save সুবিধাসহ ESLint + Prettier কনফিগার করুন।",
    skills: [
      "ESLint রুলস ও ফ্ল্যাট কনফিগ",
      "Prettier কোড ফরম্যাটিং",
      "VS Code ও ব্রাউজার ব্রেকপয়েন্ট",
      "Source maps ও stack trace",
    ],
  },
  "react-components": {
    title: "কম্পোনেন্ট, JSX, Props ও লিস্ট",
    summary:
      "কম্পোনেন্ট-ভিত্তিক চিন্তা করুন, টাইপড props পাস করুন, key সহ লিস্ট এবং কন্ডিশনাল UI রেন্ডার করুন।",
    project: "পুনর্ব্যবহারযোগ্য Card ও Badge কম্পোনেন্ট দিয়ে একটি ফিল্টারযোগ্য প্রোডাক্ট ক্যাটালগ তৈরি করুন।",
    skills: [
      "ফাংশনাল কম্পোনেন্ট ও JSX নিয়ম",
      "Props, children ও কম্পোজিশন",
      "কন্ডিশনাল রেন্ডারিং প্যাটার্ন",
      "সঠিক key দিয়ে লিস্ট রেন্ডারিং",
    ],
  },
  "react-hooks": {
    title: "স্টেট ও কোর Hooks (useState, useEffect, useRef)",
    summary:
      "ইমিউটেবলভাবে লোকাল স্টেট পরিচালনা করুন, সাইড ইফেক্ট সিঙ্ক করুন এবং DOM নোড রেফারেন্স করুন।",
    project: "সাউন্ড অ্যালার্ট ও সেশন হিস্টোরিসহ একটি Pomodoro স্টাডি টাইমার তৈরি করুন।",
    skills: [
      "useState ও ফাংশনাল আপডেট",
      "Lifting state up প্যাটার্ন",
      "useEffect ডিপেন্ডেন্সি ও ক্লিনআপ",
      "DOM ও মিউটেবল মানের জন্য useRef",
    ],
  },
  "react-advanced": {
    title: "Context API, কাস্টম Hooks ও পারফরম্যান্স",
    summary:
      "পুনর্ব্যবহারযোগ্য লজিক কাস্টম হুকে আলাদা করুন এবং অপ্রয়োজনীয় রি-রেন্ডার কমান।",
    project: "একটি কাস্টম useLocalStorage হুক ও ThemeContext প্রোভাইডার তৈরি করুন।",
    skills: [
      "পুনর্ব্যবহারযোগ্য কাস্টম হুক লেখা",
      "Context API + useReducer",
      "useMemo, useCallback ও React.memo",
      "React DevTools Profiler",
    ],
  },
  "react-forms": {
    title: "ফর্ম ও ভ্যালিডেশন (React Hook Form + Zod)",
    summary: "স্কিমা-ভিত্তিক TypeScript ভ্যালিডেশন দিয়ে জটিল মাল্টি-স্টেপ ফর্ম তৈরি করুন।",
    project: "Zod ভ্যালিডেশনসহ একটি মাল্টি-স্টেপ অনবোর্ডিং উইজার্ড তৈরি করুন।",
    skills: [
      "Controlled বনাম uncontrolled ইনপুট",
      "React Hook Form register ও errors",
      "Zod স্কিমা ভ্যালিডেশন",
      "অ্যাক্সেসিবল এরর মেসেজিং",
    ],
  },
  "react-state": {
    title: "সার্ভার স্টেট ও গ্লোবাল স্টেট (TanStack Query, Zustand)",
    summary:
      "অটোমেটিক রিভ্যালিডেশনসহ API ডেটা ক্যাশ করুন এবং পরিচ্ছন্ন গ্লোবাল ক্লায়েন্ট স্টেট পরিচালনা করুন।",
    project: "ক্যাশড কোয়েরি ও ফেভারিট তালিকাসহ একটি পেজিনেটেড মুভি সার্চ অ্যাপ তৈরি করুন।",
    skills: [
      "TanStack Query (useQuery, useMutation)",
      "ক্যাশ ইনভ্যালিডেশন ও অপটিমিস্টিক আপডেট",
      "Zustand স্টোর ও সিলেক্টর",
      "লোডিং, এরর ও স্কেলিটন স্টেট",
    ],
  },
  "next-routing": {
    title: "App Router, লেআউট ও ডাইনামিক রাউটস",
    summary:
      "নেস্টেড লেআউট, রাউট গ্রুপ, ডাইনামিক সেগমেন্ট ও লোডিং/এরর বাউন্ডারি দিয়ে অ্যাপ সাজান।",
    project: "নেস্টেড সাইডবার লেআউটসহ একটি মাল্টি-পেজ ডকুমেন্টেশন সাইট তৈরি করুন।",
    skills: [
      "page.tsx, layout.tsx ও template.tsx",
      "ডাইনামিক রাউট ([slug]) ও catch-all",
      "loading.tsx, error.tsx ও not-found.tsx",
      "next/link ও useRouter ন্যাভিগেশন",
    ],
  },
  "next-rsc": {
    title: "Server Components (RSC) বনাম Client Components",
    summary:
      "কখন সার্ভারে রেন্ডার করতে হবে আর কখন ইন্টারঅ্যাক্টিভিটির জন্য \"use client\" ব্যবহার করতে হবে তা জানুন।",
    project: "সার্ভার কম্পোনেন্টে ডেটা ফেচ করে ইন্টারঅ্যাক্টিভ ক্লায়েন্ট কম্পোনেন্টে পাস করুন।",
    skills: [
      "ডিফল্ট Server Components এর সুবিধা",
      "\"use client\" বাউন্ডারি নির্ধারণ",
      "কম্পোজিশন প্যাটার্ন (children prop)",
      "React Suspense দিয়ে স্ট্রিমিং",
    ],
  },
  "next-data": {
    title: "ডেটা ফেচিং, ক্যাশিং ও রিভ্যালিডেশন",
    summary: "স্ট্যাটিক বনাম ডাইনামিক রেন্ডারিং, ISR এবং অন-ডিমান্ড ক্যাশ রিভ্যালিডেশন নিয়ন্ত্রণ করুন।",
    project: "স্ট্যাটিক জেনারেশন ও পাবলিশের সাথে সাথে অন-ডিমান্ড রিভ্যালিডেশনসহ একটি ব্লগ তৈরি করুন।",
    skills: [
      "স্ট্যাটিক বনাম ডাইনামিক রেন্ডারিং",
      "revalidatePath ও revalidateTag",
      "generateStaticParams",
      "Promise.all দিয়ে প্যারালাল ডেটা ফেচিং",
    ],
  },
  "next-actions": {
    title: "Server Actions ও Route Handlers",
    summary:
      "Server Actions দিয়ে ফর্ম থেকে নিরাপদভাবে ডেটা আপডেট করুন এবং প্রয়োজনে REST এন্ডপয়েন্ট তৈরি করুন।",
    project: "Server Actions ও অপটিমিস্টিক UI সহ একটি ফুল-স্ট্যাক ফিডব্যাক বোর্ড তৈরি করুন।",
    skills: [
      "\"use server\" Server Actions",
      "useActionState ও ফর্ম ভ্যালিডেশন",
      "Route Handlers (route.ts GET/POST)",
      "কুকি ও হেডার হ্যান্ডলিং",
    ],
  },
  "next-auth": {
    title: "অথেনটিকেশন ও Middleware",
    summary:
      "রাউট সুরক্ষিত করুন, সেশন/JWT পরিচালনা করুন এবং পরিচ্ছন্নভাবে Edge Middleware চালান।",
    project: "আপনার Next.js অ্যাপে GitHub/Google সাইন-ইন ও সুরক্ষিত ড্যাশবোর্ড যোগ করুন।",
    skills: [
      "Auth.js / NextAuth বা Clerk সেটআপ",
      "সেশন ও JWT যাচাই",
      "middleware.ts রাউট সুরক্ষা",
      "ভূমিকা-ভিত্তিক অ্যাক্সেস নিয়ন্ত্রণ (RBAC)",
    ],
  },
  "next-opt": {
    title: "SEO মেটাডেটা, next/image ও next/font",
    summary: "Core Web Vitals, ডাইনামিক Open Graph ইমেজ এবং সাইটম্যাপ অপ্টিমাইজ করুন।",
    project: "আপনার Next.js প্রজেক্টে ডাইনামিক generateMetadata ও sitemap.ts যোগ করুন।",
    skills: [
      "স্ট্যাটিক ও generateMetadata API",
      "next/image সাইজিং ও priority",
      "next/font দিয়ে লেআউট শিফটমুক্ত ফন্ট",
      "robots.ts ও sitemap.ts",
    ],
  },
  "be-apis": {
    title: "REST API ডিজাইন ও স্ট্যাটাস কোড",
    summary:
      "স্পষ্ট এন্ডপয়েন্ট, পেজিনেশন, ফিল্টারিং এবং সুশৃঙ্খল এরর রেসপন্স ডিজাইন করুন।",
    project: "একটি ই-লার্নিং প্ল্যাটফর্মের জন্য REST API ডিজাইন ও ডকুমেন্ট করুন।",
    skills: [
      "RESTful রিসোর্স নামকরণ",
      "পেজিনেশন, সর্টিং ও ফিল্টারিং",
      "Zod দিয়ে রিকোয়েস্ট ভ্যালিডেশন",
      "রেট লিমিটিং মৌলিক বিষয়",
    ],
  },
  "be-db": {
    title: "PostgreSQL ও রিলেশনাল ডেটা মডেলিং",
    summary: "ওয়ান-টু-মেনি ও মেনি-টু-মেনি রিলেশনশিপ, ইনডেক্স এবং SQL জয়েন ডিজাইন করুন।",
    project: "ব্যবহারকারী, কোর্স, লেসন ও অগ্রগতির জন্য একটি নরমালাইজড স্কিমা তৈরি করুন।",
    skills: [
      "টেবিল, প্রাইমারি ও ফরেন কী",
      "SELECT, JOIN, GROUP BY ও ইনডেক্স",
      "1:N এবং M:N রিলেশনশিপ",
      "ট্রানজ্যাকশন ও ACID মৌলিক বিষয়",
    ],
  },
  "be-orm": {
    title: "Prisma / Drizzle ORM ও মাইগ্রেশন",
    summary: "Next.js এর ভেতর সম্পূর্ণ TypeScript নিরাপত্তাসহ PostgreSQL কোয়েরি করুন।",
    project: "Prisma বা Drizzle ব্যবহার করে আপনার Next.js রোডম্যাপ অ্যাপকে PostgreSQL-এ যুক্ত করুন।",
    skills: [
      "স্কিমা ডেফিনিশন ও রিলেশন",
      "মাইগ্রেশন ও সিডিং চালানো",
      "টাইপ-সেফ CRUD কোয়েরি",
      "সার্ভারলেস পরিবেশে কানেকশন পুলিং",
    ],
  },
  "be-sec": {
    title: "ওয়েব সিকিউরিটি মৌলিক বিষয়",
    summary: "XSS, CSRF, SQL ইনজেকশন ও সিক্রেট ফাঁস হওয়া থেকে অ্যাপ সুরক্ষিত রাখুন।",
    project: "আপনার ফুল-স্ট্যাক Next.js অ্যাপে একটি সিকিউরিটি চেকলিস্ট অডিট সম্পন্ন করুন।",
    skills: [
      "XSS ও SQL ইনজেকশন প্রতিরোধ",
      "CORS ও CSRF সুরক্ষা",
      "পাসওয়ার্ড হ্যাশিং (bcrypt/argon2)",
      "সার্ভার-অনলি সিক্রেট ও env ভ্যালিডেশন",
    ],
  },
  "ship-unit": {
    title: "ইউনিট ও কম্পোনেন্ট টেস্টিং (Vitest + RTL)",
    summary:
      "ব্যবহারকারীর আচরণের সাথে মিল রেখে পিওর লজিক ও React UI বিহেভিয়ার টেস্ট করুন।",
    project: "প্রোগ্রেস ক্যালকুলেশনের ইউনিট টেস্ট ও ফিল্টারের কম্পোনেন্ট টেস্ট লিখুন।",
    skills: [
      "Vitest টেস্ট রানার ও অ্যাসার্শন",
      "React Testing Library কোয়েরি",
      "ইউজার-ইভেন্ট সিমুলেশন",
      "API কল মকিং",
    ],
  },
  "ship-e2e": {
    title: "এন্ড-টু-এন্ড টেস্টিং (Playwright)",
    summary: "বাস্তব ব্রাউজারে গুরুত্বপূর্ণ ব্যবহারকারীর ধাপগুলো অটোমেটিকভাবে টেস্ট করুন।",
    project: "টপিক সম্পন্ন মার্ক করা ও ডেটা এক্সপোর্ট করার জন্য Playwright টেস্ট লিখুন।",
    skills: [
      "লোকেটর ও ওয়েব-ফার্স্ট অ্যাসার্শন",
      "ফর্ম ও ন্যাভিগেশন ফ্লো টেস্টিং",
      "ফিক্সচার ও অথ স্টেট পুনর্ব্যবহার",
      "CI-তে হেডলেস টেস্ট চালানো",
    ],
  },
  "ship-deploy": {
    title: "Vercel, GitHub Actions ও Core Web Vitals",
    summary:
      "PR-এ লিন্টিং/টেস্টিং অটোমেট করুন, প্রিভিউ এনভায়রনমেন্ট ডিপ্লয় করুন এবং স্পিড মনিটর করুন।",
    project: "GitHub Actions CI ওয়ার্কফ্লোসহ আপনার Next.js রোডম্যাপ অ্যাপ Vercel-এ ডিপ্লয় করুন।",
    skills: [
      "Vercel প্রিভিউ ও প্রোডাকশন ডিপ্লয়",
      "GitHub Actions lint/typecheck/test CI",
      "Core Web Vitals (LCP, INP, CLS)",
      "এরর ট্র্যাকিং ও অ্যানালিটিক্স",
    ],
  },
  "tools-cli": {
    title: "টার্মিনাল, Bash/Zsh ও শেল স্ক্রিপ্টিং",
    summary:
      "Unix/WSL টার্মিনাল নেভিগেট করুন, পুনরাবৃত্ত কাজ অটোমেট করুন এবং CLI টুল দিয়ে সার্ভার ডিবাগ করুন।",
    project:
      "একটি শেল স্ক্রিপ্ট লিখুন যা প্রজেক্ট সেটআপ করে, curl দিয়ে হেলথ এন্ডপয়েন্ট চেক করে এবং আউটপুট লগ করে।",
    skills: [
      "ফাইলসিস্টেম নেভিগেশন, grep, sed ও পাইপ",
      "SSH কী, পারমিশন (chmod) ও ডটফাইল",
      "প্রসেস ও পোর্ট পর্যবেক্ষণ (lsof, ps, kill)",
      "curl ও jq দিয়ে HTTP টেস্টিং",
    ],
  },
  "be-node-api": {
    title: "Node.js, Express / Hono ও API আর্কিটেকচার",
    summary:
      "মিডলওয়্যার, ভ্যালিডেশন এবং পরিষ্কার এরর হ্যান্ডলিংসহ স্কেলেবল ব্যাকএন্ড সার্ভিস তৈরি করুন।",
    project:
      "Hono/Express, Zod ভ্যালিডেশন ও কার্সর পেজিনেশনসহ একটি মডিউলার REST মাইক্রোসার্ভিস তৈরি করুন।",
    skills: [
      "মিডলওয়্যার পাইপলাইন ও রিকোয়েস্ট লাইফসাইকেল",
      "Zod দিয়ে স্কিমা ভ্যালিডেশন",
      "কেন্দ্রীভূত এরর হ্যান্ডলিং ও HTTP প্রবলেম JSON",
      "কার্সর বনাম অফসেট পেজিনেশন ও ফিল্টারিং",
    ],
  },
  "be-redis-queues": {
    title: "Redis, ক্যাশিং ও ব্যাকগ্রাউন্ড কিউ",
    summary:
      "Redis ক্যাশিং দিয়ে রিড দ্রুত করুন, রেট লিমিটিংয়ে API সুরক্ষিত রাখুন এবং ভারী কাজ কিউতে পাঠান।",
    project:
      "Redis রেট লিমিটিং ও রিট্রাইসহ ব্যাকগ্রাউন্ড ইমেইল/ওয়েবহুক কিউ ওয়ার্কার যুক্ত করুন।",
    skills: [
      "Cache-aside প্যাটার্ন, TTL ও ইনভ্যালিডেশন",
      "স্লাইডিং-উইন্ডো রেট লিমিটিং",
      "জব কিউ (BullMQ / Upstash) ও রিট্রাই",
      "আইডেমপোটেন্সি কী ও ডেড-লেটার কিউ",
    ],
  },
  "be-realtime": {
    title: "রিয়েলটাইম WebSockets ও Server-Sent Events (SSE)",
    summary:
      "পোলিং ছাড়াই লাইভ আপডেট, নোটিফিকেশন এবং স্ট্রিমিং রেসপন্স পাঠান।",
    project:
      "SSE বা WebSockets ব্যবহার করে লাইভ ক্লাস প্রেজেন্স ও স্ট্রিমিং আপডেট তৈরি করুন।",
    skills: [
      "WebSockets বনাম Server-Sent Events (SSE)",
      "Pub/Sub চ্যানেল ও রুম ব্রডকাস্টিং",
      "রিকানেকশন ব্যাকঅফ ও হার্টবিট পিং",
      "লাইভ কানেকশনে অথেনটিকেশন ও অনুমোদন",
    ],
  },
  "be-storage": {
    title: "ক্লাউড অবজেক্ট স্টোরেজ (S3 / R2) ও মিডিয়া পাইপলাইন",
    summary:
      "প্রাইভেট বাকেট ও প্রিসাইনড URL ব্যবহার করে নিরাপদভাবে ইউজার আপলোড সংরক্ষণ করুন।",
    project:
      "MIME/সাইজ ভ্যালিডেশনসহ ডিরেক্ট-টু-S3 প্রিসাইনড ফাইল আপলোডার তৈরি করুন।",
    skills: [
      "প্রাইভেট বনাম পাবলিক S3-কম্প্যাটিবল বাকেট",
      "প্রিসাইনড PUT আপলোড ও GET ডাউনলোড URL",
      "ফাইল টাইপ, সাইজ ও নাম স্যানিটাইজেশন",
      "CDN ক্যাশিং ও ইমেজ অপ্টিমাইজেশন",
    ],
  },
  "ship-docker": {
    title: "Docker, Compose ও কন্টেইনারাইজেশন",
    summary:
      "মাল্টি-স্টেজ Dockerfile ও Compose স্ট্যাকের মাধ্যমে যেকোনো পরিবেশে একইভাবে অ্যাপ চালান।",
    project:
      "Docker Compose ব্যবহার করে Next.js + PostgreSQL + Redis স্ট্যাক কন্টেইনারাইজ করুন।",
    skills: [
      "মাল্টি-স্টেজ Dockerfile ও ইমেজ সাইজ কমানো",
      "Docker Compose (অ্যাপ, Postgres, Redis)",
      "ভলিউম, নেটওয়ার্ক ও .dockerignore",
      "হেলথচেক ও নন-রুট কন্টেইনার ইউজার",
    ],
  },
  "ship-monitoring": {
    title: "অবজার্ভেবিলিটি, OpenTelemetry ও এরর মনিটরিং",
    summary:
      "ট্রেস, স্ট্রাকচার্ড লগ ও এরর অ্যালার্টের মাধ্যমে প্রোডাকশন সমস্যা দ্রুত শনাক্ত করুন।",
    project:
      "OpenTelemetry স্প্যান, Sentry এরর ক্যাপচার ও /api/health চেক দিয়ে API রুট ইন্সট্রুমেন্ট করুন।",
    skills: [
      "স্ট্রাকচার্ড JSON লগিং ও কোরিলেশন ID",
      "Sentry এরর ট্র্যাকিং ও সোর্স ম্যাপ",
      "OpenTelemetry ট্রেস ও ল্যাটেন্সি স্প্যান",
      "আপটাইম প্রোব ও অ্যালার্টিং থ্রেশহোল্ড",
    ],
  },
  "arch-system-design": {
    title: "সিস্টেম ডিজাইন ও স্কেলেবিলিটি মূলনীতি",
    summary:
      "লোড ব্যালেন্সিং, ইনডেক্সিং, রেপ্লিকেশন ও এজ ক্যাশিং দিয়ে হাই-ট্রাফিক সিস্টেম আর্কিটেক্ট করুন।",
    project:
      "রিড রেপ্লিকা ও CDN ক্যাশিংসহ ১ লক্ষ ব্যবহারকারীর SaaS-এর আর্কিটেকচার ডিজাইন ডক লিখুন।",
    skills: [
      "লোড ব্যালেন্সিং ও হরাইজন্টাল স্কেলিং",
      "ডেটাবেজ ইনডেক্সিং, N+1 ও রিড রেপ্লিকা",
      "CDN এজ ক্যাশিং ও stale-while-revalidate",
      "CAP থিওরেম, কনসিস্টেন্সি ও ফেইলিউর মোড",
    ],
  },
  "arch-ai-llm": {
    title: "AI ইঞ্জিনিয়ারিং, LLM APIs ও RAG",
    summary:
      "স্ট্রিমিং, স্ট্রাকচার্ড আউটপুট, টুল কলিং এবং ভেক্টর সার্চ দিয়ে নির্ভরযোগ্য AI ফিচার তৈরি করুন।",
    project:
      "টুল কলিং ও pgvector সেমান্টিক ডকুমেন্ট সার্চসহ একটি স্ট্রিমিং AI অ্যাসিস্ট্যান্ট তৈরি করুন।",
    skills: [
      "Vercel AI SDK / OpenAI / Gemini স্ট্রিমিং",
      "Zod স্কিমাসহ স্ট্রাকচার্ড JSON আউটপুট",
      "ফাংশন/টুল কলিং ও এজেন্ট লুপ",
      "এমবেডিং, চাংকিং ও pgvector RAG",
    ],
  },
  "arch-capstone": {
    title: "ক্যাপস্টোন: প্রোডাকশন মাল্টি-টেন্যান্ট SaaS",
    summary:
      "ফ্রন্টএন্ড, ব্যাকএন্ড, অথ, বিলিং, কিউ এবং CI/CD একত্রিত করে একটি লাইভ পোর্টফোলিও প্রোডাক্ট লঞ্চ করুন।",
    project:
      "RBAC, Stripe ওয়েবহুক, ব্যাকগ্রাউন্ড জব ও অটোমেটেড টেস্টসহ একটি মাল্টি-টেন্যান্ট SaaS লঞ্চ করুন।",
    skills: [
      "মাল্টি-টেন্যান্ট RBAC ও অর্গানাইজেশন স্কোপিং",
      "Stripe চেকআউট ও সাইনড ওয়েবহুক হ্যান্ডলিং",
      "অটোমেটেড CI/CD + ডিপ্লয়ের পর স্মোক টেস্ট",
      "কাস্টম ডোমেইন, SSL ও প্রোডাকশন রানবুক",
    ],
  },
};

export function localizePhase(phase: RoadmapPhase, locale: Locale): RoadmapPhase {
  if (locale !== "bn") return phase;
  const tr = PHASE_BN[phase.id];
  if (!tr) return phase;
  return {
    ...phase,
    title: tr.title,
    badge: tr.badge,
    description: tr.description,
  };
}

export function localizeTopic(topic: RoadmapTopic, locale: Locale): RoadmapTopic {
  if (locale !== "bn") return topic;
  const tr = TOPIC_BN[topic.id];
  if (!tr) return topic;
  return {
    ...topic,
    title: tr.title,
    summary: tr.summary,
    project: tr.project,
    skills: tr.skills,
  };
}
