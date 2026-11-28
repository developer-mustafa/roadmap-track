"use client";

import Image from "next/image";
import {
  Code2,
  GraduationCap,
  ShieldCheck,
  Globe,
  Github,
  FolderGit2,
  ExternalLink,
} from "lucide-react";
import profilePhoto from "@/assets/profile eng single.webp";
import { useLocale } from "@/lib/i18n/context";
import { getMessages } from "@/lib/i18n/messages";

export function AboutCreator() {
  const { locale } = useLocale();
  const msg = getMessages(locale);
  const a = msg.about;

  const highlights = [
    { icon: Code2, label: a.highlightSwe, color: "from-indigo-500 to-violet-500" },
    { icon: ShieldCheck, label: a.highlightCyber, color: "from-emerald-500 to-teal-500" },
    { icon: GraduationCap, label: a.highlightEdu, color: "from-amber-500 to-orange-500" },
    { icon: Globe, label: a.highlightWeb, color: "from-sky-500 to-blue-500" },
  ];

  const links = [
    { icon: Github, href: "https://github.com/developer-mustafa", label: "GitHub" },
    {
      icon: FolderGit2,
      href: "https://github.com/developer-mustafa/roadmap-track",
      label: msg.footer.sourceCode,
    },
  ];

  return (
    <section
      id="about-creator"
      className="relative isolate overflow-hidden border-t border-slate-200 dark:border-slate-800 py-14 sm:py-18"
    >
      {/* subtle gradient bg */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/80 via-white to-violet-50/80 dark:from-slate-900 dark:via-slate-950 dark:to-indigo-950/30 -z-10" />

      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        {/* section heading */}
        <div className="text-center mb-10">
          <span className="inline-block text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400 mb-2">
            {a.kicker}
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {a.heading}
          </h2>
        </div>

        <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-14">
          {/* profile photo */}
          <div className="shrink-0">
            <div className="relative w-44 h-44 sm:w-52 sm:h-52 rounded-full ring-4 ring-indigo-200 dark:ring-indigo-800/80 shadow-xl overflow-hidden bg-slate-200 dark:bg-slate-800">
              <Image
                src={profilePhoto}
                alt={a.name}
                fill
                className="object-cover object-top"
                sizes="(max-width: 640px) 176px, 208px"
                priority={false}
              />
            </div>
          </div>

          {/* text content */}
          <div className="flex-1 text-center lg:text-left space-y-5">
            <div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                {a.name}
              </h3>
              <p className="text-sm text-indigo-600 dark:text-indigo-400 font-semibold mt-0.5">
                {a.title}
              </p>
            </div>

            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
              {a.bio}
            </p>

            {/* highlight chips */}
            <div className="flex flex-wrap justify-center lg:justify-start gap-2">
              {highlights.map((h) => (
                <span
                  key={h.label}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold shadow-sm"
                >
                  <span
                    className={`w-5 h-5 rounded-full bg-gradient-to-br ${h.color} flex items-center justify-center`}
                  >
                    <h.icon className="w-3 h-3 text-white" />
                  </span>
                  {h.label}
                </span>
              ))}
            </div>

            {/* Automata Pro callout */}
            <div className="rounded-xl bg-white/80 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-4 max-w-lg mx-auto lg:mx-0">
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
                {a.flagshipLabel}
              </p>
              <p className="text-sm text-slate-700 dark:text-slate-200 font-semibold">
                {a.flagshipName}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {a.flagshipDesc}
              </p>
            </div>

            {/* social links */}
            <div className="flex justify-center lg:justify-start gap-3 pt-1">
              {links.map((l) => (
                <a
                  key={l.label}
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 transition-colors"
                >
                  <l.icon className="w-4 h-4" />
                  {l.label}
                  <ExternalLink className="w-3 h-3 opacity-50" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
