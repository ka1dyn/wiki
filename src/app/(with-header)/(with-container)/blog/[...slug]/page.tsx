import type { Metadata } from "next";
import { MDXRemote } from "next-mdx-remote-client/rsc";
import BreadCrumbUpdater from "@/components/BreadCrumbUpdater";
import { mdCustomOption, mdCustomStyle } from "./markdownOptions";
import { dateFormat, getTocData, replaceSrc } from "@/lib/utils";
import Link from "next/link";
import Category from "@/components/Category";
import PageToc from "@/components/PageToc";
import PostBreadcrumb from "@/components/PostBreadcrumb";
import PostEndNav from "@/components/PostEndNav";
import React from "react";
import SideToc from "@/components/SideToc";
import { imageDims } from "@/lib/imageDims";
import {
  folderSegments,
  getDailyPosts,
  getPosts,
  getSeriesNavs,
  readMinutes,
} from "@/lib/posts";

export async function generateStaticParams() {
  const posts = getPosts();
  const { dailySortedSlugs } = getDailyPosts();
  const slugs = [...Object.keys(posts), ...dailySortedSlugs];

  return slugs.map((slug) => {
    const slugPieces = slug
      .replace(".md", "")
      .split("/")
      .filter((el) => Boolean(el));

    return {
      slug: slugPieces,
    };
  });
}

export const dynamicParams = false;

const resolvePost = async (params: Promise<{ slug: string[] }>) => {
  const { slug } = await params;
  const posts = getPosts();
  const { dailyPosts } = getDailyPosts();
  const path = `/${slug.map((s) => decodeURIComponent(s)).join("/")}`;
  const isDaily = !(path in posts);
  const post = isDaily ? dailyPosts[path] : posts[path];
  return { path, isDaily, post };
};

/** Obsidian 주석(%% ... %%)은 공개 페이지에서 뺀다 */
const stripObsidianComments = (md: string) => md.replace(/%%[\s\S]*?%%/g, "");

const summarize = (md: string) =>
  stripObsidianComments(md)
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/[#>*_`\-[\]()]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}): Promise<Metadata> {
  const { post } = await resolvePost(params);
  const { title, description } = post.front;
  const desc = description || summarize(post.content);

  return {
    title,
    description: desc,
    openGraph: { type: "article", title, description: desc },
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { path, isDaily, post } = await resolvePost(params);
  const { front } = post;
  const content = stripObsidianComments(post.content);
  const { title, date, category } = front;

  const tocData = getTocData(content);
  const minutes = readMinutes(content);
  const series = isDaily ? [] : getSeriesNavs(path);

  const mdxComponents = {
    img: (props: React.ImgHTMLAttributes<HTMLImageElement>) => {
      const { src, alt } = props;
      const publicSrc = replaceSrc(String(src ?? ""));
      const dims = imageDims(publicSrc);

      return (
        <img
          src={publicSrc}
          alt={alt ?? ""}
          width={dims?.width}
          height={dims?.height}
          loading="lazy"
          decoding="async"
          className="h-auto max-w-full"
        />
      );
    },
    ...mdCustomStyle,
  };

  return (
    <div className="relative w-full flex flex-col items-center">
      <BreadCrumbUpdater path={path} />

      <article className="relative w-[calc(100%+1.5rem)] -mx-3 sm:mx-0 sm:w-full max-w-[90ch] text-foreground flex flex-col gap-4 sm:gap-6">
        {/* 사이드 목차: 본문 카드 오른쪽 바깥에 붙인다 (카드 폭 기준이라 겹치지 않는다).
            자리가 모자라면 SideToc이 스스로 숨는다. */}
        <div className="absolute top-0 left-full ml-8 h-full w-40 min-[1360px]:ml-10 min-[1360px]:w-48 2xl:w-56 min-[1800px]:w-64 hidden xl:block">
          <SideToc tocData={tocData} />
        </div>

        <header className="w-full flex flex-col px-5 py-7 sm:px-12 sm:py-10 bg-card rounded-[10px] shadow-[var(--paper-shadow)]">
          <PostBreadcrumb folders={folderSegments(path)} isDaily={isDaily} />
          <h1 className="mt-4 text-[30px] sm:text-[38px] font-bold leading-[1.3] tracking-[-0.02em]">
            {title}
          </h1>
          <div className="mt-[18px] flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
            {!isDaily && category && <Category name={category} />}
            <span>{dateFormat(new Date(date))}</span>
            <span className="size-[3px] rounded-full bg-accent" aria-hidden />
            <span className="tabular-nums">{minutes}분</span>
            {series.map((sr) => (
              <span key={sr.name} className="inline-flex items-center gap-4">
                <span className="size-[3px] rounded-full bg-accent" aria-hidden />
                <Link
                  href={`/blog/published?series=${encodeURIComponent(sr.name)}`}
                  className="underline underline-offset-[3px] hover:text-foreground"
                >
                  {sr.name} 시리즈
                </Link>
              </span>
            ))}
          </div>

          <PageToc items={tocData} />
        </header>

        <div className="w-full px-5 py-7 sm:px-12 sm:py-10 bg-card rounded-[10px] shadow-[var(--paper-shadow)] text-base sm:text-[17px]">
          <MDXRemote
            source={content}
            components={mdxComponents}
            options={mdCustomOption}
          />
        </div>

        {/*
          글 끝 내비게이션 + 스크롤 스파이 하단 여유.
          마지막 헤딩이 착지 지점(TOC_SCROLL_OFFSET)까지 올라올 수 있도록
          이 영역이 최소 30vh를 확보한다 (예전 빈 스페이서 자리).
        */}
        <div id="series-nav" className="min-h-[30vh] pt-4 scroll-mt-24">
          {!isDaily && <PostEndNav slug={path} />}
        </div>
      </article>
    </div>
  );
}
