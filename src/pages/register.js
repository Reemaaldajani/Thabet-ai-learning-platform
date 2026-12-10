import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";

import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Sparkles,
  User,
} from "lucide-react";

import { useState } from "react";

import { useLanguage } from "@/context/LanguageContext";
import LanguageSwitcher from "@/components/ui/LanguageSwitcher";
import { registerUser } from "@/services/authService";

export default function Register() {
  const router = useRouter();

  const { language, t } =
    useLanguage();

  const isArabic = language === "ar";

  const [formData, setFormData] =
    useState({
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    });

  const [showPassword, setShowPassword] =
    useState(false);

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [agreeTerms, setAgreeTerms] =
    useState(false);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    setError("");

    if (!formData.name.trim()) {
      setError(
        isArabic
          ? "يرجى إدخال الاسم."
          : "Please enter your name."
      );
      return;
    }

    if (!formData.email.trim()) {
      setError(
        isArabic
          ? "يرجى إدخال البريد الإلكتروني."
          : "Please enter your email."
      );
      return;
    }

    if (formData.password.length < 6) {
      setError(
        isArabic
          ? "يجب أن تحتوي كلمة المرور على 6 أحرف على الأقل."
          : "Password must be at least 6 characters."
      );
      return;
    }

    if (
      formData.password !==
      formData.confirmPassword
    ) {
      setError(
        isArabic
          ? "كلمتا المرور غير متطابقتين."
          : "Passwords do not match."
      );
      return;
    }

    if (!agreeTerms) {
      setError(
        isArabic
          ? "يرجى الموافقة على الشروط والأحكام."
          : "Please agree to the terms and conditions."
      );
      return;
    }

    try {
      setLoading(true);

      await registerUser({
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
        language,
      });

      router.replace("/dashboard");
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
          {t("register")} — {t("appName")}
        </title>
      </Head>

      <div className="min-h-screen bg-slate-50">
        <div className="grid min-h-screen lg:grid-cols-2">

          {/* FORM */}

          <div className="relative flex items-center justify-center px-5 py-10 lg:order-1">
            <div className="absolute right-5 top-5">
              <LanguageSwitcher />
            </div>

            <div className="w-full max-w-md">

              <Link
                href="/"
                className="mb-8 inline-flex items-center gap-2 text-sm font-bold text-slate-500 transition hover:text-indigo-600"
              >
                {isArabic ? (
                  <ArrowRight size={16} />
                ) : (
                  <ArrowLeft size={16} />
                )}

                {t("home")}
              </Link>

              <div className="mb-7">

                <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-xl shadow-indigo-500/20">
                  <Sparkles size={24} />
                </div>

                <h1 className="text-3xl font-extrabold tracking-tight text-slate-950">
                  {t("createYourAccount")}
                </h1>

                <p className="mt-2 text-sm leading-7 text-slate-500">
                  {t("registerSubtitle")}
                </p>
              </div>

              {error && (
                <div className="mb-5 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-semibold leading-6 text-red-600">
                  {error}
                </div>
              )}

              <form
                onSubmit={handleRegister}
                className="space-y-4"
              >

                {/* NAME */}

                <div>
                  <label className="mb-2 block text-sm font-bold text-slate-700">
                    {t("fullName")}
                  </label>

                  <div className="relative">

                    <User
                      size={19}
                      className={`absolute top-1/2 -translate-y-1/2 text-slate-400 ${
                        isArabic
                          ? "right-4"
                          : "left-4"
                      }`}
                    />

                    <input
                      name="name"
                      type="text"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder={
                        isArabic
                          ? "أحمد محمد"
                          : "Ahmed Mohamed"
                      }
                      className={`h-14 w-full rounded-2xl border border-slate-200 bg-white text-sm outline-none transition placeholder:text-slate-300 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 ${
                        isArabic
                          ? "pr-12 pl-4"
                          : "pl-12 pr-4"
                      }`}
                    />
                  </div>
                </div>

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
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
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
                  <label className="mb-2 block text-sm font-bold text-slate-700">
                    {t("password")}
                  </label>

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
                      name="password"
                      type={
                        showPassword
                          ? "text"
                          : "password"
                      }
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="••••••••"
                      className={`h-14 w-full rounded-2xl border border-slate-200 bg-white text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 ${
                        isArabic
                          ? "px-12"
                          : "px-12"
                      }`}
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

                {/* CONFIRM PASSWORD */}

                <div>
                  <label className="mb-2 block text-sm font-bold text-slate-700">
                    {t("confirmPassword")}
                  </label>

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
                      name="confirmPassword"
                      type={
                        showConfirmPassword
                          ? "text"
                          : "password"
                      }
                      value={
                        formData.confirmPassword
                      }
                      onChange={handleChange}
                      placeholder="••••••••"
                      className="h-14 w-full rounded-2xl border border-slate-200 bg-white px-12 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(
                          !showConfirmPassword
                        )
                      }
                      className={`absolute top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-indigo-600 ${
                        isArabic
                          ? "left-4"
                          : "right-4"
                      }`}
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>
                </div>

                {/* TERMS */}

                <label className="flex cursor-pointer items-start gap-3 pt-2 text-xs leading-6 text-slate-500">

                  <input
                    type="checkbox"
                    checked={agreeTerms}
                    onChange={(e) =>
                      setAgreeTerms(
                        e.target.checked
                      )
                    }
                    className="mt-1 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />

                  <span>
                    {t("agreeTerms")}
                  </span>
                </label>

                {/* BUTTON */}

                <button
                  type="submit"
                  disabled={loading}
                  className="flex h-14 w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 text-sm font-extrabold text-white shadow-xl shadow-indigo-500/20 transition hover:-translate-y-0.5 hover:shadow-2xl disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />

                      {isArabic
                        ? "جاري إنشاء الحساب..."
                        : "Creating account..."}
                    </>
                  ) : (
                    <>
                      {t(
                        "createAccountButton"
                      )}

                      {isArabic ? (
                        <ArrowLeft size={18} />
                      ) : (
                        <ArrowRight size={18} />
                      )}
                    </>
                  )}
                </button>
              </form>

              <div className="mt-7 text-center text-sm text-slate-500">
                {t("alreadyAccount")}{" "}

                <Link
                  href="/login"
                  className="font-extrabold text-indigo-600 hover:text-indigo-700"
                >
                  {t("signInHere")}
                </Link>
              </div>
            </div>
          </div>

          {/* VISUAL PANEL */}

          <div className="relative hidden overflow-hidden bg-gradient-to-br from-slate-950 via-indigo-950 to-violet-900 lg:order-2 lg:block">

            <div className="absolute -right-40 -top-40 h-[500px] w-[500px] rounded-full bg-indigo-500/20 blur-3xl" />

            <div className="absolute -bottom-40 -left-40 h-[500px] w-[500px] rounded-full bg-violet-500/20 blur-3xl" />

            <div className="relative flex h-full flex-col justify-center p-16 text-white">

              <div className="mb-8 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 backdrop-blur">
                <Sparkles size={27} />
              </div>

              <h2 className="max-w-lg text-5xl font-extrabold leading-tight">
                A smarter way to prepare for your exams.
              </h2>

              <p className="mt-6 max-w-lg text-lg leading-8 text-indigo-100">
                Thabet helps you turn your study materials into an organized and interactive learning experience.
              </p>

              <div className="mt-10 space-y-4">

                {[
                  "Generate AI summaries",
                  "Create intelligent flashcards",
                  "Practice with generated questions",
                  "Track your learning progress",
                ].map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-3 text-sm font-semibold text-slate-200"
                  >
                    <CheckCircle2
                      size={19}
                      className="text-emerald-400"
                    />

                    {item}
                  </div>
                ))}
              </div>

              <div className="mt-12 rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur">

                <div className="flex items-center gap-4">

                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/20 text-indigo-300">
                    <Sparkles size={20} />
                  </div>

                  <div>
                    <div className="font-extrabold">
                      {t("appName")} AI
                    </div>

                    <div className="mt-1 text-xs text-slate-400">
                      Your personal study assistant
                    </div>
                  </div>

                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </>
  );
}