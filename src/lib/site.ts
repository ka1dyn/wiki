/** 사이트 전역 상수: 메타데이터, sitemap, OG 이미지가 같은 값을 쓴다 */
export const SITE_URL = "https://blog.ka1dyn.com";
export const SITE_NAME = "Kaidyn Wiki";
export const SITE_DESCRIPTION =
  "Obsidian에 쓴 메모가 그대로 배포되는 프론트엔드 개발자 ka1dyn의 위키입니다.";

const SITE_HOST = new URL(SITE_URL).host;

/** 다른 사이트로 나가는 링크인지 (http(s)이고 이 사이트 호스트가 아님) */
export const isExternalHref = (href?: string) => {
  if (!href || !/^https?:\/\//i.test(href)) return false;
  try {
    return new URL(href).host !== SITE_HOST;
  } catch {
    return false;
  }
};

/** /Projects/글 → /blog/Projects/글 (한글·공백을 인코딩한 URL 경로) */
export const postPath = (slug: string) =>
  `/blog${slug.split("/").map(encodeURIComponent).join("/")}`;

/** 모든 페이지가 함께 쓰는 공유 이미지 (public/og-default.png, 빌드 때 생성하지 않는다) */
export const SITE_OG_IMAGE = {
  url: "/og-default.png",
  width: 1200,
  height: 630,
  alt: SITE_NAME,
};

/** 목록 페이지 메타데이터. openGraph는 부모 값을 통째로 덮으므로 필요한 값을 모두 채운다 */
export const listPageMeta = (title: string, description: string, path: string) => ({
  title,
  description,
  alternates: { canonical: path },
  openGraph: {
    type: "website" as const,
    siteName: SITE_NAME,
    locale: "ko_KR",
    url: path,
    title: `${title} · ${SITE_NAME}`,
    description,
    images: [SITE_OG_IMAGE],
  },
});
