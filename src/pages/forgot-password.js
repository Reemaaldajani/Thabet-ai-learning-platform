import Head from "next/head";
import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Mail, Sparkles } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import LanguageSwitcher from "@/components/ui/LanguageSwitcher";
import { resetPassword } from "@/services/authService";

export default function ForgotPassword() {
  const { language, t } = useLanguage();
  const isArabic = language === "ar";
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess(false);
    if (!email.trim()) {
      setError(isArabic ? "يرجى إدخال البريد الإلكتروني." : "Please enter your email address.");
      return;
    }
    setLoading(true);
    try {
      await resetPassword(email);
      setSuccess(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Head><title>{isArabic ? "إعادة تعيين كلمة المرور" : "Reset password"} — {t("appName")}</title></Head>
      <main dir={isArabic ? "rtl" : "ltr"} className="flex min-h-screen items-center justify-center bg-slate-50 px-5 py-12">
        <div className="absolute right-5 top-5"><LanguageSwitcher /></div>
        <section className="w-full max-w-md rounded-3xl border border-slate-100 bg-white p-8 shadow-xl shadow-slate-200/50">
          <Link href="/login" className="mb-8 inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-indigo-600">
            {isArabic ? <ArrowRight size={16} /> : <ArrowLeft size={16} />}{t("login")}
          </Link>
          <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white"><Sparkles size={24} /></div>
          <h1 className="text-2xl font-extrabold text-slate-950">{isArabic ? "إعادة تعيين كلمة المرور" : "Reset your password"}</h1>
          <p className="mt-2 text-sm leading-7 text-slate-500">{isArabic ? "أدخل بريدك الإلكتروني وسنرسل لك رابطًا لإعادة تعيين كلمة المرور." : "Enter your email and we'll send you a password reset link."}</p>
          {error && <p role="alert" className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
          {success && <p role="status" className="mt-5 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{isArabic ? "إذا كان الحساب موجودًا، فسيتم إرسال رابط إعادة التعيين إلى بريدك الإلكتروني." : "If an account exists for this email, a password reset link has been sent."}</p>}
          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <label className="block text-sm font-bold text-slate-700">{t("email")}
              <span className="relative mt-2 block"><Mail size={18} className={`absolute top-1/2 -translate-y-1/2 text-slate-400 ${isArabic ? "right-4" : "left-4"}`} /><input required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={`h-14 w-full rounded-2xl border border-slate-200 outline-none focus:border-indigo-500 ${isArabic ? "pr-12 pl-4" : "pl-12 pr-4"}`} placeholder="student@example.com" /></span>
            </label>
            <button disabled={loading} className="h-14 w-full rounded-2xl bg-indigo-600 font-bold text-white hover:bg-indigo-700 disabled:opacity-60">{loading ? (isArabic ? "جارٍ الإرسال..." : "Sending...") : (isArabic ? "إرسال رابط إعادة التعيين" : "Send reset link")}</button>
          </form>
        </section>
      </main>
    </>
  );
}
