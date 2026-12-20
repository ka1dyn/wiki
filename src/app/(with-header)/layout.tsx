import Header from "@/components/Header";
import { getVaultStats } from "@/lib/posts";

export default function Layout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { total } = getVaultStats();

  return (
    <>
      <Header noteCount={total} />
      <div className="flex justify-center overflow-x-clip">{children}</div>
    </>
  );
}
