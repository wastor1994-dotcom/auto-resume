import Link from "next/link";

export function AppNav() {
  return (
    <header className="border-b bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link href="/" className="text-lg font-bold text-brand-primary">
          Auto Resume
        </Link>
        <nav className="flex gap-4 text-sm font-medium text-gray-700">
          <Link href="/" className="hover:text-brand-primary">
            Upload Resume
          </Link>
          <Link href="/pool" className="hover:text-brand-primary">
            Candidate Pool
          </Link>
        </nav>
      </div>
    </header>
  );
}
