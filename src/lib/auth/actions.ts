"use server";
import { AuthError } from "next-auth";
import { createUser, emailExists } from "./users";
import { signIn, signOut } from "./auth";

export type AuthState = { errors?: Record<string, string>; ok?: boolean };

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export async function registerAction(_prev: AuthState, fd: FormData): Promise<AuthState> {
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const password = String(fd.get("password") ?? "");
  const name = String(fd.get("name") ?? "").trim();
  const consent = fd.get("consent") != null;

  const errors: Record<string, string> = {};
  if (!EMAIL_RE.test(email)) errors.email = "E-mel tidak sah.";
  if (password.length < 8) errors.password = "Kata laluan mesti 8 aksara atau lebih.";
  if (!consent) errors.consent = "Sila setuju dengan notis privasi (PDPA).";
  if (Object.keys(errors).length) return { errors };

  if (await emailExists(email)) return { errors: { email: "E-mel sudah didaftarkan." } };
  await createUser({ email, password, name });

  // signIn redirects (throws) on success.
  await signIn("credentials", { email, password, redirectTo: "/profil" });
  return { ok: true };
}

export async function loginAction(_prev: AuthState, fd: FormData): Promise<AuthState> {
  try {
    await signIn("credentials", {
      email: String(fd.get("email") ?? "").trim().toLowerCase(),
      password: String(fd.get("password") ?? ""),
      redirectTo: "/profil",
    });
    return { ok: true };
  } catch (e) {
    if (e instanceof AuthError) return { errors: { form: "E-mel atau kata laluan salah." } };
    throw e; // redirect signal — must propagate
  }
}

export async function logoutAction(): Promise<void> {
  await signOut({ redirectTo: "/" });
}

export async function googleSignInAction(): Promise<void> {
  await signIn("google", { redirectTo: "/profil" });
}
