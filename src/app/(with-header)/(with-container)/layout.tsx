export default function Layout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div
      id="content-container"
      className="w-full max-w-6xl min-w-0 mt-12 sm:mt-20 px-5 sm:px-8"
    >
      {children}
    </div>
  );
}
