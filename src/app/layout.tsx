import type { Metadata } from "next";
import { Noto_Serif_KR } from "next/font/google";
import "./globals.css";
import Overlay from "@/components/Overlay";
import NavClient from "@/components/NavClient";
import Footer from "@/components/Footer";
import { getVaultStats, getVaultTree } from "@/lib/posts";

// 제목용 세리프. Google Fonts가 한글을 유니코드 범위별로 잘게 나눠 두므로
// 페이지에 실제로 쓰인 글자가 속한 조각만 내려받는다.
const notoSerifKR = Noto_Serif_KR({
  weight: ["400", "700"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-noto-serif-kr",
});

const SITE_DESCRIPTION =
  "Obsidian에 쓴 노트가 그대로 배포되는 프론트엔드 개발자 ka1dyn의 위키입니다.";

export const metadata: Metadata = {
  metadataBase: new URL("https://blog.ka1dyn.com"),
  title: {
    default: "Kaidyn Wiki",
    template: "%s · Kaidyn Wiki",
  },
  description: SITE_DESCRIPTION,
  openGraph: {
    type: "website",
    siteName: "Kaidyn Wiki",
    locale: "ko_KR",
    title: "Kaidyn Wiki",
    description: SITE_DESCRIPTION,
  },
  twitter: { card: "summary" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const tree = getVaultTree();
  const stats = getVaultStats();

  return (
    <html lang="ko" className={notoSerifKR.variable}>
      <body className="antialiased bg-background text-foreground font-sans">
        <div className="root flex w-full min-h-screen">
          {/* Suspense 없이 루트와 함께 하이드레이션한다. 경계를 두면 먼저 하이드레이션된
              링크로 이동한 뒤 이 영역이 새 pathname으로 하이드레이션되어 불일치가 난다. */}
          <NavClient
            tree={tree}
            total={stats.total}
            published={stats.published}
          />

          <Overlay />

          <div className="flex-1 flex flex-col min-w-0">
            <main className="flex-1 mb-40">{children}</main>
            <Footer />
          </div>
        </div>
      </body>
    </html>
  );
}
