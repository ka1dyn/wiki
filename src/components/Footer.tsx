import Link from "next/link";
import { Github, Mail } from "lucide-react";

export default function Footer() {
  return (
    <footer className="w-full bg-background-dark text-on-dark-muted px-5 sm:px-10 lg:px-14 py-11">
      <div className="mx-auto max-w-[1088px] flex flex-col md:flex-row justify-between items-start md:items-end gap-8">
        <div>
          <p className="font-serif text-[22px] font-bold text-on-dark">Kaidyn Wiki</p>
          <p className="mt-2 text-sm">
            Obsidian에서 쓰고, Next.js로 빌드해 Vercel에 자동 배포합니다.
          </p>
        </div>

        <div className="flex flex-col items-start md:items-end gap-2.5">
          <div className="flex gap-5 text-sm">
            <Link
              href="https://github.com/ka1dyn"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-on-dark"
            >
              <Github className="size-4" aria-hidden />
              GitHub
            </Link>
            <Link
              href="mailto:dm.kaidyn@gmail.com"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-on-dark"
            >
              <Mail className="size-4" aria-hidden />
              메일
            </Link>
          </div>
          <small className="text-[13px] text-on-dark-subtle">
            © {new Date().getFullYear()} ka1dyn
          </small>
        </div>
      </div>
    </footer>
  );
}
