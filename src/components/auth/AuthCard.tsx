"use client";
import { useActionState } from "react";
import Link from "next/link";
import { registerAction, loginAction, googleSignInAction, type AuthState } from "@/lib/auth/actions";
import { useLang, t } from "@/lib/i18n";

const inputCls =
  "w-full min-h-[44px] rounded-[var(--kf-radius-sm)] border border-[color-mix(in_srgb,var(--kf-olive)_28%,transparent)] bg-white px-4 py-2.5 text-sm text-[var(--kf-charcoal)] transition-colors focus:outline-none focus:border-[var(--kf-emerald)] focus:ring-2 focus:ring-[color-mix(in_srgb,var(--kf-emerald)_35%,transparent)]";

export default function AuthCard({ mode, googleEnabled, seed }: { mode: "login" | "register"; googleEnabled: boolean; seed?: string }) {
  const { lang } = useLang();
  const isReg = mode === "register";
  const [state, action, pending] = useActionState<AuthState, FormData>(
    isReg ? registerAction : loginAction,
    {},
  );
  const err = (k: string) => state.errors?.[k];

  return (
    <div className="kf-card">
      <h1 className="mb-1 text-xl font-bold text-[var(--kf-emerald-deep)]">
        {isReg ? t(lang, "Daftar Akaun", "Create account") : t(lang, "Log Masuk", "Sign in")}
      </h1>
      <p className="mb-5 text-sm text-[var(--kf-olive)]">
        {isReg
          ? t(lang, "Simpan kes & jana dokumen pusaka anda.", "Save cases & generate your estate documents.")
          : t(lang, "Selamat kembali.", "Welcome back.")}
      </p>

      {err("form") && (
        <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{err("form")}</p>
      )}

      <form action={action} className="space-y-3">
        {isReg && seed && <input type="hidden" name="seed" value={seed} />}
        {isReg && (
          <div>
            <label className="mb-1 block text-sm font-medium text-[var(--kf-charcoal)]">{t(lang, "Nama", "Name")}</label>
            <input name="name" className={inputCls} autoComplete="name" />
          </div>
        )}
        <div>
          <label className="mb-1 block text-sm font-medium text-[var(--kf-charcoal)]">{t(lang, "E-mel", "Email")}</label>
          <input name="email" type="email" required className={inputCls} autoComplete="email" />
          {err("email") && <p className="mt-1 text-xs text-red-600">{err("email")}</p>}
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-[var(--kf-charcoal)]">{t(lang, "Kata laluan", "Password")}</label>
          <input name="password" type="password" required className={inputCls} autoComplete={isReg ? "new-password" : "current-password"} />
          {err("password") && <p className="mt-1 text-xs text-red-600">{err("password")}</p>}
        </div>

        {isReg && (
          <div>
            <label className="flex items-start gap-2 text-xs text-[var(--kf-olive)]">
              <input type="checkbox" name="consent" className="mt-0.5 accent-[var(--kf-emerald)]" />
              <span>
                {t(
                  lang,
                  "Saya bersetuju data peribadi saya disimpan dengan selamat (disulitkan) mengikut Akta Perlindungan Data Peribadi (PDPA) untuk menjana dokumen pusaka.",
                  "I consent to my personal data being stored securely (encrypted) under the PDPA to generate estate documents.",
                )}
              </span>
            </label>
            {err("consent") && <p className="mt-1 text-xs text-red-600">{err("consent")}</p>}
          </div>
        )}

        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-[var(--kf-radius-sm)] bg-[var(--kf-emerald)] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--kf-emerald-deep)] disabled:opacity-60"
        >
          {pending ? t(lang, "Sila tunggu…", "Please wait…") : isReg ? t(lang, "Daftar", "Sign up") : t(lang, "Log Masuk", "Sign in")}
        </button>
      </form>

      {googleEnabled && (
        <form action={googleSignInAction} className="mt-3">
          <button
            type="submit"
            className="w-full rounded-[var(--kf-radius-sm)] border border-[color-mix(in_srgb,var(--kf-olive)_28%,transparent)] py-2.5 text-sm font-medium text-[var(--kf-charcoal)] transition-colors hover:bg-[var(--kf-sand)]"
          >
            {t(lang, "Teruskan dengan Google", "Continue with Google")}
          </button>
        </form>
      )}

      <p className="mt-5 text-center text-sm text-[var(--kf-olive)]">
        {isReg ? (
          <>
            {t(lang, "Sudah ada akaun? ", "Already have an account? ")}
            <Link href="/masuk" className="font-medium text-[var(--kf-emerald)] hover:underline">{t(lang, "Log masuk", "Sign in")}</Link>
          </>
        ) : (
          <>
            {t(lang, "Belum ada akaun? ", "No account yet? ")}
            <Link href="/daftar" className="font-medium text-[var(--kf-emerald)] hover:underline">{t(lang, "Daftar", "Sign up")}</Link>
          </>
        )}
      </p>
    </div>
  );
}
