"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { deleteAccount, everythingIsSaved, hasAccounts, signOut, useAccount } from "../../account/account";
import { Link } from "../../i18n/navigation";
import { ConfirmDialog } from "../ui/ConfirmDialog";
import { buttonDanger, buttonPrimary, buttonSecondary, linkQuiet } from "../ui/styles";
import { SignInButton } from "./SignInButton";
import { SyncLine } from "./SyncLine";

/** The account on "My progress": sign in, or see it, leave it and delete it. */
export function AccountSection() {
  const t = useTranslations("account");
  const { user } = useAccount();
  if (!hasAccounts) return null;
  return (
    <section aria-labelledby="account-title" className="mt-12 rounded-2xl border border-line bg-surface p-5 sm:p-6">
      <h2 id="account-title" className="text-xl font-bold">
        {user ? t("signedInTitle") : t("title")}
      </h2>
      {user ? <SignedIn email={user.email} /> : <SignedOut />}
    </section>
  );
}

function SignedOut() {
  const t = useTranslations("account");
  return (
    <>
      <p className="mt-2 text-muted">{t("intro")}</p>
      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
        <SignInButton />
        <Link href="/privacy#account" className={`${linkQuiet} text-sm font-medium`}>
          {t("privacy")}
        </Link>
      </div>
    </>
  );
}

function SignedIn({ email }: { email: string }) {
  const t = useTranslations("account");
  const { busy } = useAccount();
  const signOutDialog = useRef<HTMLDialogElement>(null);
  const deleteDialog = useRef<HTMLDialogElement>(null);
  const [allSaved, setAllSaved] = useState(true);
  const isDeleting = busy === "deleting";

  function askSignOut() {
    setAllSaved(everythingIsSaved());
    signOutDialog.current?.showModal();
  }

  return (
    <>
      <p className="mt-2 text-muted">
        {t("signedInAs")}{" "}
        <bdi dir="ltr" className="font-semibold wrap-anywhere text-ink">
          {email}
        </bdi>
      </p>
      <div className="mt-2">
        <SyncLine />
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
        <button type="button" onClick={askSignOut} disabled={isDeleting} className={buttonSecondary}>
          {t("signOut")}
        </button>
        <button type="button" onClick={() => deleteDialog.current?.showModal()} disabled={isDeleting} className={`${linkQuiet} text-sm font-medium`}>
          {isDeleting ? t("deleting") : t("delete")}
        </button>
      </div>

      <ConfirmDialog
        ref={signOutDialog}
        title={t("signOutTitle")}
        body={
          <>
            {allSaved ? null : <p className="mb-3 font-medium text-unknown">{t("signOutUnsaved")}</p>}
            <p>{t("signOutBody")}</p>
          </>
        }
        cancel={t("signOutCancel")}
      >
        <button type="button" onClick={() => signOut(false)} className={buttonPrimary}>
          {t("signOutKeep")}
        </button>
        <button type="button" onClick={() => signOut(true)} className={buttonDanger}>
          {t("signOutRemove")}
        </button>
      </ConfirmDialog>

      <ConfirmDialog
        ref={deleteDialog}
        title={t("deleteTitle")}
        body={
          <>
            <p>{t("deleteBody")}</p>
            <p className="mt-3">{t("deleteOthers")}</p>
          </>
        }
        cancel={t("deleteCancel")}
      >
        <button type="button" onClick={deleteAccount} className={buttonDanger}>
          {t("deleteConfirm")}
        </button>
      </ConfirmDialog>
    </>
  );
}
