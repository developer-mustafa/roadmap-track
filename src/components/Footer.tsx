"use client";

import Image from "next/image";
import { Heart, Github, ExternalLink, Map as MapIcon } from "lucide-react";
import profilePhoto from "@/assets/profile eng single.webp";
import { useLocale } from "@/lib/i18n/context";
import { getMessages, formatMessage } from "@/lib/i18n/messages";

export function Footer() {
  const { locale } = useLocale();
  const msg = getMessages(locale);
  const f = msg.footer;

  return (
    <footer className="relative border-t border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {/* top row */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          {/* brand */}
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center shadow-xs">
              <MapIcon className="w-4 h-4" />
            </div>
            <div className="leading-tight">
              <span className="text-sm font-extrabold tracking-tight text-slate-900 dark:text-white">
                {msg.brand.shortName}
              </span>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">
                {msg.brand.tagline}
              </p>
            </div>
          </div>

          {/* quick links */}
          <div className="flex items-center gap-4 text-xs font-medium text-slate-500 dark:text-slate-400">
            <a
              href="https://github.com/developer-mustafa/roadmap-track"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
            >
              <Github className="w-3.5 h-3.5" />
              {f.sourceCode}
              <ExternalLink className="w-3 h-3 opacity-50" />
            </a>
            <a
              href="#about-creator"
              className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
            >
              {f.aboutLink}
            </a>
          </div>
        </div>

        {/* divider */}
        <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
            {/* credit line with creator avatar */}
            <div className="inline-flex items-center gap-1.5 flex-wrap justify-center">
              <span>
                {formatMessage(f.credit, { year: String(new Date().getFullYear()) })}
              </span>
              <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 inline-block" />
              <a
                href="https://github.com/developer-mustafa"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-100 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
              >
                <span className="relative w-6 h-6 rounded-full overflow-hidden ring-2 ring-indigo-200 dark:ring-indigo-700 shrink-0">
                  <Image
                    src={profilePhoto}
                    alt={f.creatorName}
                    fill
                    className="object-cover object-top"
                    sizes="24px"
                  />
                </span>
                <span>{f.creatorName}</span>
              </a>
            </div>

            {/* tech stack */}
            <p className="text-[11px] text-slate-400 dark:text-slate-500 text-center sm:text-right">
              {f.builtWith}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
