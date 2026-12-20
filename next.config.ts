import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 시리즈 목록은 글 목록의 시리즈 탭으로 합쳐졌다
  async redirects() {
    return [
      { source: "/blog/series", destination: "/blog/published", permanent: true },
    ];
  },
};

export default nextConfig;
