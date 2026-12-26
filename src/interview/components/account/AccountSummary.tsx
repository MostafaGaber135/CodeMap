"use client";

import { useTranslations } from "next-intl";
import { hasAccounts, useAccount } from "../../account/account";
import { Link } from "../../i18n/navigation";
import { linkSecondary } from "../ui/styles";
import { SignInButton } from "./SignInButton";
import { SyncLine } from "./SyncLine";

/** The account in a menu: the offer to sign in, or who is signed in and whether all is saved. */
export function AccountSummary({ className = "" }: { className?: string }) {
  const t = useTranslations("account");
  const { user, notice } = useAccount();
  if (!hasAccounts) return null;
  return (
    <div className={className}>
      {user ? (
        <>
          <p className="text-sm text-muted">
            {t("signedInAs")}{" "}
            <bdi dir="ltr" className="font-semibold wrap-anywhere text-ink">
              {user.email}
            </bdi>
          </p>
          <div className="mt-1.5">
            <SyncLine />
          </div>
          <Link href="/progress#account" className={`${linkSecondary} mt-1`}>
            {t("manage")}
          </Link>
        </>
      ) : (
        <>
          <p className="font-semibold">{t("title")}</p>
          <p className="text-sm text-muted">{t("intro")}</p>
          <div className="mt-3">
            <SignInButton />
          </div>
          {/* On a phone, the open menu lies over the message at the top of the page. */}
          {notice === "unreachable" ? <p className="mt-3 text-sm text-unknown">{t(`notice.${notice}`)}</p> : null}
        </>
      )}
    </div>
  );
}
