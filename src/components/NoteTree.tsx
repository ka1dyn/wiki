"use client";

import { cn } from "@/lib/utils";
import { ChevronRight, FileText, Folder } from "lucide-react";
import Link from "next/link";
import { useCallback, useMemo, useRef, useState } from "react";

/* -------------------------------------------------------------------------- */
/* 열림 상태                                                                   */
/* -------------------------------------------------------------------------- */

const collectFolders = (nodes: VaultNode[], out: string[] = []) => {
  nodes.forEach((n) => {
    if (n.kind === "folder") {
      out.push(n.path);
      collectFolders(n.children, out);
    }
  });
  return out;
};

const collectPublishedFolders = (nodes: VaultNode[], out: string[] = []) => {
  nodes.forEach((n) => {
    if (n.kind === "folder" && n.published > 0) {
      out.push(n.path);
      collectPublishedFolders(n.children, out);
    }
  });
  return out;
};

/**
 * 트리의 열린 폴더 집합과, 전체 ↔ 출판 전환을 함께 관리한다.
 * 출판 보기로 바꾸면 출판글이 있는 폴더를 모두 펼치고, 전체로 돌아오면 이전 상태를 되돌린다.
 */
export function useTreeState(tree: VaultNode[], initialOpen: string[] = []) {
  const [open, setOpen] = useState<Set<string>>(() => new Set(initialOpen));
  const saved = useRef<Set<string> | null>(null);
  const allFolders = useMemo(() => collectFolders(tree), [tree]);
  const publishedFolders = useMemo(() => collectPublishedFolders(tree), [tree]);

  const toggle = useCallback((path: string) => {
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
  }, []);

  const openPaths = useCallback((paths: string[]) => {
    setOpen((prev) => {
      if (paths.every((p) => prev.has(p))) return prev;
      const next = new Set(prev);
      paths.forEach((p) => next.add(p));
      return next;
    });
  }, []);

  const expandAll = useCallback(() => setOpen(new Set(allFolders)), [allFolders]);
  const collapseAll = useCallback(() => setOpen(new Set()), []);

  // 업데이터 함수는 나중에(렌더 시점에) 실행되므로, ref 읽기·쓰기는 업데이터 밖에서 한다.
  // (안에서 하면 leave의 `saved.current = null`이 먼저 실행돼 복원할 상태가 사라진다)
  const openRef = useRef(open);
  openRef.current = open;

  const enterPublishedView = useCallback(() => {
    saved.current ??= openRef.current; // 이미 출판 보기면 처음 저장한 상태를 유지
    setOpen(new Set(publishedFolders));
  }, [publishedFolders]);

  const leavePublishedView = useCallback(() => {
    const restore = saved.current;
    saved.current = null;
    if (restore) setOpen(restore);
  }, []);

  return {
    open,
    toggle,
    openPaths,
    expandAll,
    collapseAll,
    enterPublishedView,
    leavePublishedView,
  };
}

/* -------------------------------------------------------------------------- */
/* 트리                                                                        */
/* -------------------------------------------------------------------------- */

type Variant = "light" | "dark";

const tone = {
  light: {
    row: "text-foreground hover:bg-background focus-visible:bg-background",
    note: "text-foreground/75 hover:text-foreground",
    notePub: "text-foreground",
    current: "bg-primary/12 text-foreground font-semibold",
    icon: "text-muted-foreground",
    count: "text-muted-foreground",
    dot: "bg-primary",
  },
  dark: {
    row: "text-on-dark-muted hover:bg-on-dark/6 hover:text-on-dark focus-visible:bg-on-dark/6 focus-visible:text-on-dark",
    note: "text-on-dark-subtle hover:text-on-dark",
    notePub: "text-on-dark",
    current: "bg-on-dark/10 text-on-dark",
    icon: "text-on-dark-subtle",
    count: "text-on-dark-subtle",
    dot: "bg-on-dark-accent",
  },
} as const;

interface NoteTreeProps {
  nodes: VaultNode[];
  open: Set<string>;
  onToggle: (path: string) => void;
  /** 출판 보기: 출판글이 없는 폴더와 메모는 접혀 사라진다 */
  publishedOnly: boolean;
  variant?: Variant;
  currentSlug?: string;
  onNoteClick?: (note: VaultNote) => void;
  /** 메모에 포인터를 올리거나 포커스했을 때 (히어로 미리보기용) */
  onNoteActive?: (note: VaultNote) => void;
  depth?: number;
}

export default function NoteTree({
  nodes,
  open,
  onToggle,
  publishedOnly,
  variant = "light",
  currentSlug,
  onNoteClick,
  onNoteActive,
  depth = 0,
}: NoteTreeProps) {
  const t = tone[variant];
  const pad = { paddingLeft: `calc(0.625rem + ${depth} * 1.125rem)` };

  return (
    <ul className="flex flex-col">
      {nodes.map((node) => {
        const hidden =
          publishedOnly &&
          (node.kind === "note" ? !node.isPublish : node.published === 0);

        return (
          <li
            key={node.kind === "note" ? node.slug : node.path}
            inert={hidden}
            className={cn(
              "grid transition-[grid-template-rows,opacity,visibility] duration-[380ms] ease-expo",
              hidden ? "grid-rows-[0fr] opacity-0 invisible" : "grid-rows-[1fr] opacity-100",
            )}
          >
            <div className="min-h-0 overflow-hidden">
              {node.kind === "folder" ? (
                <FolderItem
                  node={node}
                  isOpen={open.has(node.path)}
                  pad={pad}
                  t={t}
                  publishedOnly={publishedOnly}
                  onToggle={onToggle}
                >
                  <NoteTree
                    nodes={node.children}
                    open={open}
                    onToggle={onToggle}
                    publishedOnly={publishedOnly}
                    variant={variant}
                    currentSlug={currentSlug}
                    onNoteClick={onNoteClick}
                    onNoteActive={onNoteActive}
                    depth={depth + 1}
                  />
                </FolderItem>
              ) : (
                <Link
                  href={`/blog${node.slug}`}
                  aria-current={node.slug === currentSlug ? "page" : undefined}
                  onClick={() => onNoteClick?.(node)}
                  onPointerEnter={() => onNoteActive?.(node)}
                  onFocus={() => onNoteActive?.(node)}
                  style={pad}
                  className={cn(
                    "flex items-center gap-2 py-1.5 pr-2.5 rounded-md text-sm leading-snug transition-colors outline-offset-[-2px]",
                    t.row,
                    node.isPublish ? t.notePub : t.note,
                    node.slug === currentSlug && t.current,
                  )}
                >
                  <FileText className={cn("size-3.5 shrink-0", t.icon)} aria-hidden />
                  <span className="flex-1 min-w-0 truncate">{node.title}</span>
                  {node.isPublish && (
                    <>
                      <span className={cn("size-1.5 shrink-0 rounded-full", t.dot)} aria-hidden />
                      <span className="sr-only">(출판된 글)</span>
                    </>
                  )}
                </Link>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function FolderItem({
  node,
  isOpen,
  pad,
  t,
  publishedOnly,
  onToggle,
  children,
}: {
  node: VaultFolder;
  isOpen: boolean;
  pad: React.CSSProperties;
  t: (typeof tone)[Variant];
  publishedOnly: boolean;
  onToggle: (path: string) => void;
  children: React.ReactNode;
}) {
  const count = publishedOnly ? node.published : node.total;

  return (
    <>
      <button
        type="button"
        aria-expanded={isOpen}
        data-folder-path={node.path}
        onClick={() => onToggle(node.path)}
        style={pad}
        className={cn(
          "w-full flex items-center gap-2 py-1.5 pr-2.5 rounded-md text-left text-sm leading-snug transition-colors outline-offset-[-2px]",
          t.row,
        )}
      >
        <ChevronRight
          className={cn(
            "size-3.5 shrink-0 transition-transform duration-300 ease-expo",
            t.icon,
            isOpen && "rotate-90",
          )}
          aria-hidden
        />
        <Folder className={cn("size-3.5 shrink-0", t.icon)} aria-hidden />
        <span className="flex-1 min-w-0 truncate">{node.name}</span>
        <span className={cn("text-xs tabular-nums", t.count)}>
          {count}
          <span className="sr-only">개</span>
        </span>
      </button>
      <div
        inert={!isOpen}
        className={cn(
          "grid transition-[grid-template-rows,visibility] duration-[340ms] ease-expo",
          isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr] invisible",
        )}
      >
        <div className="min-h-0 overflow-hidden">{children}</div>
      </div>
    </>
  );
}
