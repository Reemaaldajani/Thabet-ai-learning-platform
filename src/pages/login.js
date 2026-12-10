import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";

import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Sparkles,
} from "lucide-react";

import { useState } from "react";

import { useLanguage } from "@/context/LanguageContext";
import LanguageSwitcher from "@/components/ui/LanguageSwitcher";
import { loginUser } from "@/services/authService";

export default function Login() {
  const router = useRouter();

  const { language, t } =
    useLanguage();

  const isArabic = language === "ar";

  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [rememberMe, setRememberMe] =
    useState(false);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");

    if (!email.trim()) {
      setError(
        isArabic
          ? "يرجى إدخال البريد الإلكتروني."
          : "Please enter your email."
      );

      return;
    }

    if (!password) {
      setError(
        isArabic
          ? "يرجى إدخال كلمة المرور."
          : "Please enter your password."
      );

      return;
    }

    try {
      setLoading(true);

      await loginUser(
        email.trim(),
        password,
        rememberMe
      );

      const nextPath = typeof router.query.next === "string" && router.query.next.startsWith("/") && !router.query.next.startsWith("//")
        ? router.query.next
        : "/dashboard";
      router.replace(nextPath);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>
          {t("login")} — {t("appName")}
        </title>
      </Head>

      <div className="min-h-screen bg-slate-50">

        <div className="grid min-h-screen lg:grid-cols-2">

          {/* VISUAL */}

          <div className="relative hidden overflow-hidden bg-gradient-to-br from-indigo-700 via-violet-700 to-indigo-950 lg:block">

            <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-white/10 blur-3xl" />

            <div className="absolute -bottom-40 -left-20 h-[500px] w-[500px] rounded-full bg-fuchsia-500/20 blur-3xl" />

            <div className="relative flex h-full flex-col justify-between p-12 text-white">

              <Link
                href="/"
                className="flex items-center gap-3"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 backdrop-blur">
                  <Sparkles size={21} />
                </div>

                <span className="text-xl font-extrabold">
                  {t("appName")}
                </span>
              </Link>

              <div className="max-w-lg">

                <div className="mb-5 inline-flex rounded-full bg-white/10 px-4 py-2 text-xs font-bold backdrop-blur">
                  AI-powered learning
                </div>

                <h1 className="text-5xl font-extrabold leading-tight">
                  Study less randomly.
                  <br />
                  Learn more intelligently.
                </h1>

                <p className="mt-6 text-lg leading-8 text-indigo-100">
                  Transform your educational materials into summaries, flashcards, and practice questions with Thabet.
                </p>

                <div className="mt-8 flex flex-wrap gap-3">
                  {[
                    "AI Summaries",
                    "Flashcards",
                    "Smart Quizzes",
                  ].map((item) => (
                    <div
                      key={item}
                      className="rounded-xl bg-white/10 px-4 py-2 text-xs font-semibold backdrop-blur"
                    >
                      {item}
                    </div>
                  ))}
                </div>

              </div>

              <div className="text-sm text-indigo-200">
                {t("footerText")}
              </div>

            </div>
          </div>

          {/* FORM */}

          <div className="relative flex min-h-screen items-center justify-center px-5 py-10">

            <div className="absolute right-5 top-5">
              <LanguageSwitcher />
            </div>

            <div className="w-full max-w-md">

              <Link
                href="/"
                className="mb-10 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-indigo-600"
              >
                {isArabic ? (
                  <ArrowRight size={16} />
                ) : (
                  <ArrowLeft size={16} />
                )}

                {t("home")}
              </Link>

              <div className="mb-8">

                <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-xl shadow-indigo-500/20">
                  <LockKeyhole size={23} />
                </div>

                <h1 className="text-3xl font-extrabold tracking-tight text-slate-950">
                  {t("welcomeBack")}
                </h1>

                <p className="mt-2 text-sm leading-7 text-slate-500">
                  {t("loginSubtitle")}
                </p>
              </div>

              {error && (
                <div className="mb-5 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-semibold leading-6 text-red-600">
                  {error}
                </div>
              )}

              <form
                onSubmit={handleLogin}
                className="space-y-5"
              >

                {/* EMAIL */}

                <div>

                  <label className="mb-2 block text-sm font-bold text-slate-700">
                    {t("email")}
                  </label>

                  <div className="relative">

                    <Mail
                      size={19}
                      className={`absolute top-1/2 -translate-y-1/2 text-slate-400 ${
                        isArabic
                          ? "right-4"
                          : "left-4"
                      }`}
                    />

                    <input
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(
                          e.target.value
                        );
                        setError("");
                      }}
                      placeholder="student@example.com"
                      className={`h-14 w-full rounded-2xl border border-slate-200 bg-white text-sm outline-none transition placeholder:text-slate-300 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 ${
                        isArabic
                          ? "pr-12 pl-4"
                          : "pl-12 pr-4"
                      }`}
                    />

                  </div>
                </div>

                {/* PASSWORD */}

                <div>

                  <div className="mb-2 flex items-center justify-between">

                    <label className="text-sm font-bold text-slate-700">
                      {t("password")}
                    </label>

                    <Link
                      href="/forgot-password"
                      className="text-xs font-bold text-indigo-600 hover:text-indigo-700"
                    >
                      {t("forgotPassword")}
                    </Link>

                  </div>

                  <div className="relative">

                    <LockKeyhole
                      size={19}
                      className={`absolute top-1/2 -translate-y-1/2 text-slate-400 ${
                        isArabic
                          ? "right-4"
                          : "left-4"
                      }`}
                    />

                    <input
                      type={
                        showPassword
                          ? "text"
                          : "password"
                      }
                      value={password}
                      onChange={(e) => {
                        setPassword(
                          e.target.value
                        );
                        setError("");
                      }}
                      placeholder="••••••••"
                      className="h-14 w-full rounded-2xl border border-slate-200 bg-white px-12 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowPassword(
                          !showPassword
                        )
                      }
                      className={`absolute top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-indigo-600 ${
                        isArabic
                          ? "left-4"
                          : "right-4"
                      }`}
                    >
                      {showPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>

                  </div>
                </div>

                {/* REMEMBER */}

                <label className="flex cursor-pointer items-center gap-3 text-sm text-slate-500">

                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) =>
                      setRememberMe(
                        e.target.checked
                      )
                    }
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />

                  {t("rememberMe")}

                </label>

                {/* LOGIN BUTTON */}

                <button
                  type="submit"
                  disabled={loading}
                  className="flex h-14 w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 text-sm font-extrabold text-white shadow-xl shadow-indigo-500/20 transition hover:-translate-y-0.5 hover:shadow-2xl disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />

                      {isArabic
                        ? "جاري تسجيل الدخول..."
                        : "Signing in..."}
                    </>
                  ) : (
                    <>
                      {t("signIn")}

                      {isArabic ? (
                        <ArrowLeft size={18} />
                      ) : (
                        <ArrowRight size={18} />
                      )}
                    </>
                  )}
                </button>

              </form>

              <div className="mt-8 text-center text-sm text-slate-500">

                {t("noAccount")}{" "}

                <Link
                  href="/register"
                  className="font-extrabold text-indigo-600 hover:text-indigo-700"
                >
                  {t("createAccount")}
                </Link>

              </div>

            </div>
          </div>

        </div>
      </div>
    </>
  );
}