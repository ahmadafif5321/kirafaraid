"use client";
import { deleteAccountAction } from "@/lib/account/accountActions";
import { useLang, t } from "@/lib/i18n";

export default function DeleteAccountButton() {
  const { lang } = useLang();
  return (
    <form
      action={deleteAccountAction}
      onSubmit={(e) => {
        if (!confirm(t(lang, "Padam akaun & SEMUA data anda? Tindakan ini tidak boleh dibatalkan.", "Delete your account & ALL data? This cannot be undone."))) {
          e.preventDefault();
        }
      }}
    >
      <button type="submit" className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700">
        {t(lang, "Padam Akaun & Semua Data", "Delete Account & All Data")}
      </button>
    </form>
  );
}
