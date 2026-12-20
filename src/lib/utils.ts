import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** "/Projects/Ka1dyn Wiki/글" → ["/Projects", "/Projects/Ka1dyn Wiki"] */
export const ancestorsOf = (slug: string, includeSelf = false) => {
  const parts = slug.split("/").filter(Boolean);
  const upto = includeSelf ? parts.length : parts.length - 1;
  return Array.from({ length: upto }, (_, i) => "/" + parts.slice(0, i + 1).join("/"));
};

/** 글 상단 메타 줄의 시리즈 링크가 가리키는 앵커 (#series-<이름>) */
export const seriesAnchor = (name: string) => `series-${encodeURIComponent(name)}`;

export function dateFormat(date: Date) {
  return date.toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export const getTocData = (source: string) => {
  let isCodeBlock = false;

  // Check code block
  const headings = source.split("\n").filter((str) => {
    const trimmedStr = str.trim();

    if (trimmedStr.startsWith("```")) {
      isCodeBlock = !isCodeBlock;
      return false;
    }

    return !isCodeBlock && str.match(/^#+/);
  });

  const orderCntArr = [0, 0, 0, 0];

  return headings.map((str) => {
    const match = str.match(/^#+/) as RegExpMatchArray;

    const depth = match[0].length || 0;
    orderCntArr[depth] += 1;
    const headingText = str.replace(/^#+/, "").trim();

    let orderTxt = "";
    if (depth === 1) {
      orderCntArr[2] = 0;
      orderCntArr[3] = 0;
      orderTxt = `${orderCntArr[1]}. `;
    } else if (depth === 2) {
      orderCntArr[3] = 0;
      orderTxt = `${orderCntArr[1]}.${orderCntArr[2]}. `;
    } else if (depth === 3) {
      orderTxt = `${orderCntArr[1]}.${orderCntArr[2]}.${orderCntArr[3]}. `;
    }

    return { orderTxt: orderTxt, depth: depth, text: headingText };
  });
};

export const generateTree = (posts: PostData) => {
  const tree: TreeObj = {
    name: "root",
    count: 0,
    children: {},
    isLeaf: false,
  };

  let slugs = Object.keys(posts);

  slugs.forEach((slug) => {
    const segments = slug.split("/").filter((segment) => Boolean(segment));

    let curObj = tree;
    curObj.count += 1;

    segments.forEach((segment, idx) => {
      if (!curObj.children[segment]) {
        curObj.children[segment] = {
          name: segment,
          count: 0,
          children: {},
          isLeaf: false,
        };
      }

      if (idx === segments.length - 1) {
        curObj.children[segment].isLeaf = true;
        curObj.children[segment].path = slug;
        curObj.children[segment].createdDate = posts[slug].front.date;
        curObj.children[segment].isPublish = posts[slug].front.isPublish;
      }

      curObj.children[segment].count += 1;
      curObj = curObj.children[segment];
    });
  });

  return tree;
};

export const replaceSrc = (src: string) => {
  let publicSrc = src;
  if (src.startsWith("images/")) {
    publicSrc = `/content-${src}`;
  } else if (src.includes("images/")) {
    const fileName = src.split("images/").pop();
    publicSrc = `/content-images/${fileName}`;
  } else {
    publicSrc = `/content-images/${src}`;
  }

  return publicSrc;
};

// 헤딩 스크롤 기준 오프셋: sticky 헤더(h-16 = 64px) + 여유 20px.
// 클릭 시 헤딩이 헤더 바로 아래에 오고, TOC 하이라이트도 같은 지점에서 활성화된다.
export const TOC_SCROLL_OFFSET = 84;

// 헤딩이 헤더 아래(TOC_SCROLL_OFFSET 지점)에 오도록 하는 문서 기준 스크롤 위치.
// 정수로 반올림해 subpixel 오차를 제거한다 — 클릭 착지(scrollTo)와 하이라이트
// breakpoint가 이 하나의 공식을 공유하므로, 별도 허용 오차(epsilon) 없이 일치한다.
export const getHeadingScrollTop = (el: Element): number =>
  Math.round(el.getBoundingClientRect().top + window.scrollY) -
  TOC_SCROLL_OFFSET;

// 헤딩으로 부드럽게 스크롤한다. 데모 iframe이 로드되며 레이아웃이 밀려 목표가
// 움직여도(비동기 높이) 안정될 때까지 재조준한다 — 첫 클릭도 정확히 안착.
// 진행 중인 재조준 세션. 새 목차 클릭이 오면 이전 세션을 끊는다.
let cancelHeadingScroll: (() => void) | null = null;

/** 동작 줄이기 설정이면 JS 스크롤도 즉시 이동한다 (CSS 규칙은 JS 스크롤을 못 막는다) */
export const scrollBehavior = (): ScrollBehavior =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "auto"
    : "smooth";

export const smoothScrollToHeading = (el: Element): void => {
  cancelHeadingScroll?.();

  // 글 끝의 짧은 섹션은 페이지 바닥 때문에 착지 지점까지 못 올라온다. 도달 가능한 위치로 자른다.
  const reachable = () =>
    Math.min(
      getHeadingScrollTop(el),
      document.documentElement.scrollHeight - window.innerHeight,
    );
  let target = reachable();
  const go = () => window.scrollTo({ top: target, behavior: scrollBehavior() });

  go(); // 즉시 출발
  if (typeof ResizeObserver === "undefined") return;

  // 스크롤 도중 위쪽 이미지·데모가 로드되면 목표가 밀린다.
  // 목표가 실제로 바뀌었을 때만 다시 조준한다 (매번 재시작하면 스크롤이 끊긴다).
  const ro = new ResizeObserver(() => {
    const next = reachable();
    if (Math.abs(next - target) < 2) return;
    target = next;
    go();
  });

  // 스크롤이 멈췄을 때 도착했으면 종료, 아니면 한 번 더 조준
  const onEnd = () => {
    target = reachable();
    if (Math.abs(window.scrollY - target) < 2) stop();
    else go();
  };

  const timer = setTimeout(() => stop(), 3000); // 안전장치
  const stop = () => {
    ro.disconnect();
    clearTimeout(timer);
    window.removeEventListener("scrollend", onEnd);
    USER_SCROLL_EVENTS.forEach((type) => window.removeEventListener(type, stop));
    if (cancelHeadingScroll === stop) cancelHeadingScroll = null;
  };
  cancelHeadingScroll = stop;

  ro.observe(document.body);
  window.addEventListener("scrollend", onEnd);
  // 사용자가 직접 스크롤하기 시작하면(휠·터치·키보드·스크롤바) 즉시 손을 뗀다
  USER_SCROLL_EVENTS.forEach((type) =>
    window.addEventListener(type, stop, { passive: true }),
  );
};

const USER_SCROLL_EVENTS = ["wheel", "touchstart", "keydown", "mousedown"] as const;

export const textToId = (text: string) => {
  return (
    text
      .toString() // 1. 문자열로 변환
      .toLowerCase() // 2. 소문자로 변환
      .trim() // 3. 앞뒤 공백 제거
      .replace(/\s+/g, "-") // 4. 공백을 -로 교체
      .replace(/[^\w\-가-힣]+/g, "") // 5. 알파벳, 숫자, 대시, 한글 외 특수문자 제거
      // .replace(/\-\-+/g, "-") // 6. 연속된 대시(--)를 하나로 축소 -> deprecated
      .replace(/^-+/, "") // 7. 시작 부분 대시 제거
      .replace(/-+$/, "")
  ); // 8. 끝 부분 대시 제거
};
