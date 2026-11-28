"use client";

import { useState } from "react";
import { signOut } from "next-auth/react";
import { useLocale } from "@/lib/i18n/context";

interface SignOutButtonProps {
  label?: string;
  className?: string;
}

export function SignOutButton({
  label,
  className = "text-slate-300 hover:text-white font-semibold transition-colors whitespace-nowrap disabled:opacity-60",
}: SignOutButtonProps) {
  const { msg } = useLocale();
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    setSigningOut(true);
    await signOut({ callbackUrl: "/login" });
  };

  return (
    <button
      type="button"
      disabled={signingOut}
      onClick={handleSignOut}
      className={className}
    >
      {signingOut ? msg.topBar.signingOut : label ?? msg.topBar.signOut}
    </button>
  );
}
