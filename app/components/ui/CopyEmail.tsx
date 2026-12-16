"use client";

import { useState } from "react";
import { site } from "../../data/site";
import { CheckIcon, CopyIcon } from "../icons/GrisIcons";

/**
 * L'adresse e-mail en petit, suivie d'un bouton rond qui la copie (Contact, page L'essentiel).
 * Presse-papiers refusé (navigateur ancien, page hors HTTPS) : on ouvre la messagerie à la place.
 */
export default function CopyEmail({ className = "" }: { className?: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      window.location.href = `mailto:${site.email}`;
    }
  };

  return (
    <div className={`flex items-center gap-1.5 text-sm text-ink-soft ${className}`}>
      <span className="break-all">{site.email}</span>
      <button
        type="button"
        onClick={copy}
        className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-ink transition hover:bg-ink/[0.08]"
        aria-label={copied ? "Adresse copiée" : "Copier l'adresse"}
        title={copied ? "Adresse copiée" : "Copier l'adresse"}
      >
        {copied ? <CheckIcon size={15} /> : <CopyIcon size={15} />}
      </button>
      <span className="sr-only" aria-live="polite">
        {copied ? "Adresse copiée" : ""}
      </span>
    </div>
  );
}
