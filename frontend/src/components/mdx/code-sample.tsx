"use client";

import { useEffect, useRef, useState, type ComponentPropsWithoutRef } from "react";
import { useLocale } from "@/components/providers/locale-provider";

export function CodeSample(props: ComponentPropsWithoutRef<"pre"> & { "data-language"?: string }) {
  const { locale } = useLocale();
  const block = useRef<HTMLPreElement>(null);
  const [status, setStatus] = useState<"idle" | "copied" | "selected">("idle");
  const labels =
    locale === "es" ? { idle: "copiar", copied: "copiado", selected: "seleccionado · copia manualmente" } : locale === "en"
      ? { idle: "copy", copied: "copied", selected: "selected · copy manually" }
      : { idle: "copiar", copied: "copiado", selected: "selecionado · copie manualmente" };

  useEffect(() => {
    if (status === "idle") return;
    const timer = setTimeout(() => setStatus("idle"), 2200);
    return () => clearTimeout(timer);
  }, [status]);

  async function copy() {
    const pre = block.current;
    if (!pre) return;
    const lines = pre.querySelectorAll("[data-line]");
    const text = lines.length
      ? Array.from(lines, (line) => line.textContent).join("\n")
      : pre.textContent;
    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
    } catch {
      window.getSelection()?.selectAllChildren(pre);
      setStatus("selected");
    }
  }

  const language = props["data-language"];
  return (
    <>
      {language && language !== "text" && (
        <div className="code-tools">
          <span>{language}</span>
          <button type="button" onClick={copy} aria-live="polite">
            {labels[status]}
          </button>
        </div>
      )}
      <pre {...props} ref={block} tabIndex={0} />
    </>
  );
}
