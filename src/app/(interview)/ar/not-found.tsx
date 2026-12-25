import Link from "next/link";
import { basePath, getDictionary } from "@/interview/i18n";

export default function InterviewNotFound() {
  const t = getDictionary();
  return (
    <div className="mx-auto max-w-3xl px-4 pt-16 sm:px-6">
      <p className="font-mono text-sm text-muted">404</p>
      <h1 className="mt-2 text-3xl font-bold">{t.notFound.title}</h1>
      <p className="mt-3 text-lg text-muted">{t.notFound.body}</p>
      <Link href={`${basePath()}#map`} className="mt-8 inline-flex min-h-12 items-center rounded-full bg-accent px-6 font-semibold text-accent-ink">
        {t.notFound.action}
      </Link>
    </div>
  );
}
