import Head from "next/head";
import { useEffect } from "react";
import { useRouter } from "next/router";

import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";

export default function DashboardLayout({
  children,
  title = "Dashboard",
}) {
  const router = useRouter();
  const { language, t } =
    useLanguage();

  const { user, loading } =
    useAuth();

  const isArabic = language === "ar";

  useEffect(() => {
    if (!loading && !user) {
      const nextPath = typeof router.asPath === "string" ? router.asPath : "/dashboard";
      router.replace(`/login?next=${encodeURIComponent(nextPath)}`);
    }
  }, [loading, user, router]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">

        <div className="flex flex-col items-center gap-4">

          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-xl shadow-indigo-500/20">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-white/30 border-t-white" />
          </div>

          <p className="text-sm font-semibold text-slate-400">
            Loading Thabet...
          </p>

        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-sm font-semibold text-slate-500">Redirecting to sign in...</p>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>
          {title} — {t("appName")}
        </title>
      </Head>

      <div
        className={`min-h-screen bg-slate-50 ${
          isArabic
            ? "lg:pr-[270px]"
            : "lg:pl-[270px]"
        }`}
      >

        <Sidebar />

        <div className="min-h-screen">

          <Navbar />

          <main className="p-5 lg:p-8">
            {children}
          </main>

        </div>
      </div>
    </>
  );
}