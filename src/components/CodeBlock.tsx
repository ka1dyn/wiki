"use client";

import { Check, Copy } from "lucide-react";
import React, { useRef, useState } from "react";

const LANG_LABEL: Record<string, string> = {
  sh: "shell",
  bash: "shell",
  shell: "shell",
  zsh: "shell",
  js: "javascript",
  ts: "typescript",
  markup: "html",
};

const langOf = (className?: string) =>
  className?.match(/language-([\w-]+)/)?.[1];

/** 코드 블록: 파일명(또는 언어) 바와 복사 버튼 */
export default function CodeBlock(
  props: React.HTMLAttributes<HTMLPreElement> & { "data-file"?: string },
) {
  const { children, className, "data-file": file, ...rest } = props;
  const ref = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);

  const childClass = React.isValidElement<{ className?: string }>(children)
    ? children.props.className
    : undefined;
  const lang = langOf(className) ?? langOf(childClass);
  const label = file ?? (lang ? (LANG_LABEL[lang] ?? lang) : "code");

  const copy = async () => {
    const text = ref.current?.textContent ?? "";
    try {
      await navigator.clipboard.writeText(text.replace(/\n$/, ""));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // 클립보드 권한이 없으면 아무것도 하지 않는다
    }
  };

  return (
    <figure className="my-6 overflow-hidden rounded-[10px] bg-[#24211b] not-prose">
      <figcaption className="flex items-center justify-between gap-3 bg-[#2c2821] py-2 pl-[18px] pr-2.5 font-sans text-[12.5px] text-[#b8ad9c]">
        <span className="truncate">{label}</span>
        <button
          type="button"
          onClick={copy}
          aria-label={copied ? "복사됨" : "코드 복사"}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 transition-colors hover:bg-[#f5f1e8]/7 hover:text-[#f5f1e8] focus-visible:outline-[#d9c4a0]"
        >
          {copied ? (
            <Check className="size-3.5" aria-hidden />
          ) : (
            <Copy className="size-3.5" aria-hidden />
          )}
          <span aria-live="polite">{copied ? "복사됨" : "복사"}</span>
        </button>
      </figcaption>
      <pre ref={ref} className={className} {...rest}>
        {children}
      </pre>
    </figure>
  );
}
