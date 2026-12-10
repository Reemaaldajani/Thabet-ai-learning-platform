import Head from "next/head";
import Link from "next/link";
import {
  ArrowRight,
  ArrowLeft,
  BookOpen,
  Brain,
  CheckCircle2,
  FileText,
  Layers3,
  Sparkles,
  Target,
  TrendingUp,
  Zap,
} from "lucide-react";

import { useLanguage } from "@/context/LanguageContext";
import LanguageSwitcher from "@/components/ui/LanguageSwitcher";

export default function Home() {
  const { language, t } = useLanguage();

  const isArabic = language === "ar";

  const Arrow = isArabic ? ArrowLeft : ArrowRight;

  const features = [
    {
      icon: Brain,
      title: t("smartLearning"),
      description: t("smartLearningText"),
    },
    {
      icon: FileText,
      title: t("aiSummaries"),
      description: t("aiSummariesText"),
    },
    {
      icon: Layers3,
      title: t("flashcards"),
      description: t("flashcardsText"),
    },
    {
      icon: Target,
      title: t("practiceQuestions"),
      description: t("practiceQuestionsText"),
    },
    {
      icon: TrendingUp,
      title: t("progressTracking"),
      description: t("progressTrackingText"),
    },
  ];

  return (
    <>
      <Head>
        <title>
          {t("appName")} — {t("appTagline")}
        </title>
      </Head>

      <div className="min-h-screen overflow-hidden bg-white">
        {/* Background decoration */}

        <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-indigo-200/30 blur-3xl" />
          <div className="absolute -left-32 top-[35%] h-96 w-96 rounded-full bg-violet-200/30 blur-3xl" />
          <div className="absolute bottom-0 right-[25%] h-80 w-80 rounded-full bg-blue-200/20 blur-3xl" />
        </div>

        {/* Navbar */}

        <header className="sticky top-0 z-50 border-b border-slate-100/80 bg-white/80 backdrop-blur-xl">
          <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 lg:px-8">
            {/* Logo */}

            <Link href="/" className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/20">
                <Sparkles size={21} />
              </div>

              <div>
                <div className="text-xl font-extrabold tracking-tight text-slate-900">
                  {t("appName")}
                </div>

                <div className="hidden text-[10px] font-medium text-slate-400 sm:block">
                  {t("appTagline")}
                </div>
              </div>
            </Link>

            {/* Desktop nav */}

            <nav className="hidden items-center gap-8 md:flex">
              <a
                href="#home"
                className="text-sm font-semibold text-slate-600 transition hover:text-indigo-600"
              >
                {t("home")}
              </a>

              <a
                href="#features"
                className="text-sm font-semibold text-slate-600 transition hover:text-indigo-600"
              >
                {t("features")}
              </a>

              <a
                href="#how-it-works"
                className="text-sm font-semibold text-slate-600 transition hover:text-indigo-600"
              >
                {t("howItWorks")}
              </a>
            </nav>

            {/* Actions */}

            <div className="flex items-center gap-2">
              <LanguageSwitcher />

              <Link
                href="/login"
                className="hidden rounded-xl px-4 py-2.5 text-sm font-bold text-slate-600 transition hover:bg-slate-50 md:block"
              >
                {t("login")}
              </Link>

              <Link
                href="/register"
                className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-slate-900/10 transition hover:-translate-y-0.5 hover:bg-indigo-600"
              >
                {t("register")}
              </Link>
            </div>
          </div>
        </header>

        {/* Hero */}

        <main id="home">
          <section className="relative mx-auto max-w-7xl px-5 pb-20 pt-16 lg:px-8 lg:pb-28 lg:pt-24">
            <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_.95fr]">
              {/* Text */}

              <div className={isArabic ? "lg:order-2" : ""}>
                <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-4 py-2 text-sm font-bold text-indigo-600">
                  <Sparkles size={16} />
                  {t("heroBadge")}
                </div>

                <h1 className="max-w-3xl text-5xl font-extrabold leading-[1.15] tracking-tight text-slate-950 sm:text-6xl lg:text-7xl">
                  {t("heroTitle")}{" "}
                  <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-500 bg-clip-text text-transparent">
                    {t("heroHighlight")}
                  </span>
                </h1>

                <p className="mt-7 max-w-2xl text-lg leading-9 text-slate-500">
                  {t("heroDescription")}
                </p>

                <div className="mt-9 flex flex-wrap gap-4">
                  <Link
                    href="/register"
                    className="group flex items-center gap-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-4 text-sm font-extrabold text-white shadow-xl shadow-indigo-500/25 transition hover:-translate-y-1 hover:shadow-2xl hover:shadow-indigo-500/30"
                  >
                    {t("startLearning")}

                    <Arrow
                      size={18}
                      className="transition group-hover:translate-x-1"
                    />
                  </Link>

                  <a
                    href="#features"
                    className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-6 py-4 text-sm font-bold text-slate-700 shadow-sm transition hover:-translate-y-1 hover:border-indigo-200 hover:text-indigo-600"
                  >
                    {t("exploreFeatures")}
                  </a>
                </div>

                <div className="mt-9 flex flex-wrap items-center gap-6 text-sm text-slate-500">
                  <div className="flex items-center gap-2">
                    <CheckCircle2
                      size={17}
                      className="text-emerald-500"
                    />
                    AI-powered
                  </div>

                  <div className="flex items-center gap-2">
                    <CheckCircle2
                      size={17}
                      className="text-emerald-500"
                    />
                    Student focused
                  </div>

                  <div className="flex items-center gap-2">
                    <CheckCircle2
                      size={17}
                      className="text-emerald-500"
                    />
                    Arabic & English
                  </div>
                </div>
              </div>

              {/* Dashboard preview */}

              <div className={isArabic ? "lg:order-1" : ""}>
                <div className="relative mx-auto max-w-xl">
                  <div className="absolute -inset-5 rounded-[3rem] bg-gradient-to-r from-indigo-500/20 via-violet-500/20 to-fuchsia-500/20 blur-2xl" />

                  <div className="relative rounded-[2rem] border border-white/80 bg-white p-4 shadow-2xl shadow-indigo-900/10">
                    {/* Fake browser */}

                    <div className="overflow-hidden rounded-[1.5rem] border border-slate-100 bg-slate-50">
                      <div className="flex h-12 items-center gap-2 border-b border-slate-100 bg-white px-5">
                        <div className="h-2.5 w-2.5 rounded-full bg-red-300" />
                        <div className="h-2.5 w-2.5 rounded-full bg-amber-300" />
                        <div className="h-2.5 w-2.5 rounded-full bg-emerald-300" />
                      </div>

                      <div className="p-5">
                        <div className="mb-5 flex items-center justify-between">
                          <div>
                            <div className="h-3 w-24 rounded bg-slate-200" />
                            <div className="mt-2 h-2 w-32 rounded bg-slate-100" />
                          </div>

                          <div className="h-9 w-9 rounded-xl bg-indigo-100" />
                        </div>

                        <div className="grid grid-cols-3 gap-3">
                          {[
                            ["24", "Materials"],
                            ["128", "Flashcards"],
                            ["87%", "Average"],
                          ].map(([number, label]) => (
                            <div
                              key={label}
                              className="rounded-2xl border border-slate-100 bg-white p-4"
                            >
                              <div className="text-xl font-extrabold text-slate-900">
                                {number}
                              </div>
                              <div className="mt-1 text-[9px] font-semibold text-slate-400">
                                {label}
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="mt-4 rounded-2xl border border-slate-100 bg-white p-4">
                          <div className="flex items-center justify-between">
                            <div>
                              <div className="text-xs font-bold text-slate-800">
                                AI Study Progress
                              </div>
                              <div className="mt-1 text-[9px] text-slate-400">
                                Weekly learning activity
                              </div>
                            </div>

                            <TrendingUp
                              size={17}
                              className="text-indigo-500"
                            />
                          </div>

                          <div className="mt-5 flex h-28 items-end justify-between gap-2">
                            {[35, 55, 45, 75, 60, 90, 72].map(
                              (height, index) => (
                                <div
                                  key={index}
                                  className="flex flex-1 items-end"
                                >
                                  <div
                                    style={{ height: `${height}%` }}
                                    className={`w-full rounded-t-lg ${
                                      index === 5
                                        ? "bg-gradient-to-t from-indigo-600 to-violet-400"
                                        : "bg-indigo-100"
                                    }`}
                                  />
                                </div>
                              )
                            )}
                          </div>
                        </div>

                        <div className="mt-4 grid grid-cols-2 gap-3">
                          <div className="rounded-2xl bg-indigo-600 p-4 text-white">
                            <Brain size={18} />

                            <div className="mt-5 text-xs font-bold">
                              AI Summary
                            </div>

                            <div className="mt-1 text-[9px] text-indigo-100">
                              Generated from your lecture
                            </div>
                          </div>

                          <div className="rounded-2xl bg-white p-4 shadow-sm">
                            <Layers3
                              size={18}
                              className="text-violet-500"
                            />

                            <div className="mt-5 text-xs font-bold text-slate-800">
                              Flashcards
                            </div>

                            <div className="mt-1 text-[9px] text-slate-400">
                              32 cards ready
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Floating card */}

                  <div className="absolute -bottom-6 -left-6 hidden rounded-2xl border border-white bg-white p-4 shadow-xl sm:block">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-500">
                        <Zap size={19} />
                      </div>

                      <div>
                        <div className="text-xs font-extrabold text-slate-800">
                          AI Generated
                        </div>
                        <div className="text-[10px] text-slate-400">
                          Your study material
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Feature section */}

          <section
            id="features"
            className="border-y border-slate-100 bg-slate-50/70 py-24"
          >
            <div className="mx-auto max-w-7xl px-5 lg:px-8">
              <div className="mx-auto max-w-2xl text-center">
                <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-4 py-2 text-xs font-bold text-indigo-600">
                  <Sparkles size={14} />
                  {t("trustedBy")}
                </div>

                <h2 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-950">
                  {t("features")}
                </h2>
              </div>

              <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-5">
                {features.map((feature) => {
                  const Icon = feature.icon;

                  return (
                    <div
                      key={feature.title}
                      className="group rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-2 hover:border-indigo-100 hover:shadow-xl hover:shadow-indigo-500/10"
                    >
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 transition group-hover:bg-indigo-600 group-hover:text-white">
                        <Icon size={22} />
                      </div>

                      <h3 className="mt-6 text-base font-extrabold text-slate-900">
                        {feature.title}
                      </h3>

                      <p className="mt-3 text-sm leading-7 text-slate-500">
                        {feature.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* How it works */}

          <section id="how-it-works" className="py-24">
            <div className="mx-auto max-w-7xl px-5 lg:px-8">
              <div className="grid items-center gap-14 lg:grid-cols-2">
                <div>
                  <div className="inline-flex rounded-full bg-violet-50 px-4 py-2 text-xs font-bold text-violet-600">
                    {t("howItWorks")}
                  </div>

                  <h2 className="mt-5 text-4xl font-extrabold leading-tight text-slate-950">
                    {t("heroTitle")}{" "}
                    <span className="text-indigo-600">
                      {t("heroHighlight")}
                    </span>
                  </h2>

                  <div className="mt-8 space-y-5">
                    {[
                      {
                        number: "01",
                        title: t("uploadMaterial"),
                        text: t("smartLearningText"),
                      },
                      {
                        number: "02",
                        title: t("aiSummaries"),
                        text: t("aiSummariesText"),
                      },
                      {
                        number: "03",
                        title: t("flashcards"),
                        text: t("flashcardsText"),
                      },
                    ].map((item) => (
                      <div
                        key={item.number}
                        className="flex gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm"
                      >
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-sm font-extrabold text-white">
                          {item.number}
                        </div>

                        <div>
                          <h3 className="font-extrabold text-slate-900">
                            {item.title}
                          </h3>

                          <p className="mt-1 text-sm leading-6 text-slate-500">
                            {item.text}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-[2rem] bg-gradient-to-br from-slate-900 via-indigo-950 to-indigo-900 p-8 text-white shadow-2xl">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-semibold text-indigo-200">
                        Thabet AI
                      </div>

                      <div className="mt-1 text-2xl font-extrabold">
                        Your lecture, transformed.
                      </div>
                    </div>

                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10">
                      <Sparkles />
                    </div>
                  </div>

                  <div className="mt-8 space-y-3">
                    {[
                      "Lecture uploaded",
                      "Content analyzed",
                      "Summary generated",
                      "Flashcards created",
                      "Practice quiz ready",
                    ].map((item, index) => (
                      <div
                        key={item}
                        className="flex items-center gap-3 rounded-xl bg-white/5 p-4"
                      >
                        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-400/20 text-emerald-300">
                          <CheckCircle2 size={16} />
                        </div>

                        <span className="text-sm font-semibold text-slate-200">
                          {item}
                        </span>

                        {index === 4 && (
                          <span className="ms-auto rounded-full bg-indigo-500/30 px-2 py-1 text-[10px] font-bold text-indigo-200">
                            READY
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* CTA */}

          <section className="px-5 pb-20 lg:px-8">
            <div className="mx-auto max-w-7xl overflow-hidden rounded-[2.5rem] bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-700 px-8 py-16 text-center text-white shadow-2xl shadow-indigo-500/20">
              <div className="mx-auto max-w-2xl">
                <Sparkles className="mx-auto mb-5" />

                <h2 className="text-4xl font-extrabold">
                  {t("readyToStudy")}
                </h2>

                <p className="mt-4 leading-8 text-indigo-100">
                  {t("readyToStudyText")}
                </p>

                <Link
                  href="/register"
                  className="mt-8 inline-flex items-center gap-3 rounded-2xl bg-white px-7 py-4 text-sm font-extrabold text-indigo-600 shadow-xl transition hover:-translate-y-1"
                >
                  {t("getStartedFree")}
                  <Arrow size={18} />
                </Link>
              </div>
            </div>
          </section>
        </main>

        {/* Footer */}

        <footer className="border-t border-slate-100 py-8">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-5 text-sm text-slate-400 md:flex-row lg:px-8">
            <div className="font-extrabold text-slate-700">
              {t("appName")}
            </div>

            <div>{t("footerText")}</div>

            <div>© {new Date().getFullYear()} Thabet</div>
          </div>
        </footer>
      </div>
    </>
  );
}