import rehypePrism from "rehype-prism-plus";
import rehypeSlug from "rehype-slug";
import remarkBreaks from "remark-breaks";
import remarkGfm from "remark-gfm";
import { DemoEmbed } from "./DemoEmbed";
import { DemoCard } from "./DemoCard";
import { rehypeDemo } from "./markdownDemo";
import type React from "react";
import { isExternalHref } from "@/lib/site";
import CodeBlock from "@/components/CodeBlock";

// 페이지 제목이 h1이므로 마크다운 헤딩은 한 단계씩 내려 렌더링한다 (# → h2, ## → h3, ### → h4).
// id는 rehype-slug가 붙인 값을 그대로 쓴다 (목차의 textToId와 같은 규칙).
export const mdCustomStyle = {
  h1: ({ ...props }) => (
    <h2
      className="text-[24px] sm:text-[26px] font-bold leading-snug mt-14 mb-5 first:mt-0 scroll-mt-24"
      {...props}
    />
  ),
  h2: ({ ...props }) => (
    <h3
      className="text-xl font-bold leading-snug mt-10 mb-4 first:mt-0 scroll-mt-24"
      {...props}
    />
  ),
  h3: ({ ...props }) => (
    <h4
      className="font-serif text-lg font-bold leading-snug mt-8 mb-3 scroll-mt-24"
      {...props}
    />
  ),
  p: ({ ...props }) => (
    <p className="mb-4 last:mb-0 leading-[1.8] text-foreground/90" {...props} />
  ),
  ul: ({ ...props }) => (
    <ul
      className="list-none space-y-2 mb-4 ml-6 [&>li]:pl-4 [&>li]:before:content-[''] [&>li]:before:absolute [&>li]:before:left-0 [&>li]:before:top-[0.7em] [&>li]:before:w-1.5 [&>li]:before:h-1.5 [&>li]:before:bg-primary/60 [&>li]:before:rounded-full"
      {...props}
    />
  ),
  ol: ({ ...props }) => (
    <ol className="list-decimal space-y-2 mb-4 ml-6 [&>li]:pl-2" {...props} />
  ),
  li: ({ ...props }) => <li className="relative leading-[1.75]" {...props} />,
  pre: (props: React.HTMLAttributes<HTMLPreElement>) => <CodeBlock {...props} />,
  blockquote: ({ ...props }) => (
    <blockquote
      className="my-6 border-l-2 border-primary/50 pl-4 py-0.5 text-muted-foreground [&_p]:text-muted-foreground"
      {...props}
    />
  ),
  strong: ({ ...props }) => (
    <strong className="font-semibold text-foreground" {...props} />
  ),
  // 외부 링크만 새 탭으로 열고 ↗ 표시를 붙인다. 사이트 안 링크·앵커는 같은 탭.
  a: ({ href, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement>) =>
    isExternalHref(href) ? (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="underline underline-offset-4 text-primary-text after:content-['↗'] after:ml-0.5 after:text-[0.8em]"
        {...props}
      />
    ) : (
      <a
        href={href}
        className="underline underline-offset-4 text-primary-text"
        {...props}
      />
    ),
  // GFM 표 — 넓은 표는 가로 스크롤로 감싸 본문이 안 깨지게
  table: ({ ...props }) => (
    <div className="my-6 overflow-x-auto">
      <table className="w-full border-collapse text-sm" {...props} />
    </div>
  ),
  thead: ({ ...props }) => <thead className="bg-accent/30" {...props} />,
  th: ({ ...props }) => (
    <th
      className="border border-sidebar-border px-3 py-2 text-left font-semibold text-foreground"
      {...props}
    />
  ),
  td: ({ ...props }) => (
    <td
      className="border border-sidebar-border px-3 py-2 align-top text-foreground/90"
      {...props}
    />
  ),
  // ```demo 펜스 마커 → same-origin iframe (markdownDemo.tsx 참고)
  "demo-embed": DemoEmbed,
  // ```demo-card 펜스 마커 → 런타임/서버 데모 카드
  "demo-card": DemoCard,
};

export const mdCustomOption = {
  mdxOptions: {
    remarkPlugins: [remarkGfm, remarkBreaks],
    rehypePlugins: [
      // rehypeDemo는 rehypePrism보다 먼저 — language-demo 블록을 먼저 치환해
      // 미등록 언어 "demo"를 prism이 만나지 않게 한다.
      rehypeDemo,
      rehypeSlug,
      [rehypePrism, { showLineNumbers: true }],
    ] as any,
    format: "md" as const,
  },
};
