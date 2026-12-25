import { useTranslations } from "next-intl";
import { Link } from "@/interview/i18n/navigation";
import { buttonPrimary } from "@/interview/components/ui/styles";

export default function InterviewNotFound() {
  const t = useTranslations("notFound");
  return (
    <div className="mx-auto max-w-3xl px-4 pt-16 sm:px-6">
      <p className="font-mono text-sm text-muted">404</p>
      <h1 className="mt-2 text-3xl font-bold">{t("title")}</h1>
      <p className="mt-3 text-lg text-muted">{t("body")}</p>
      <Link href="/#map" className={`${buttonPrimary} mt-8`}>
        {t("action")}
      </Link>
    </div>
  );
}
