import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { Activity, ArrowUpRight, BookOpen, Brain, CheckCircle2, Clock3, FileText, HelpCircle, RefreshCw, Sparkles, Target, Trash2, Upload, WandSparkles } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";
import { deleteStudentMaterial, formatDashboardDate, getStudentDashboardData } from "@/services/dashboardService";
import { openDocument } from "@/services/documentService";

function SkeletonCard() {
  return <div className="animate-pulse rounded-2xl border border-slate-200 bg-white p-5"><div className="h-10 w-10 rounded-xl bg-slate-100"/><div className="mt-5 h-8 w-20 rounded bg-slate-100"/><div className="mt-2 h-3 w-28 rounded bg-slate-100"/></div>;
}

export default function Dashboard() {
  const { t, language } = useLanguage();
  const { user, profile } = useAuth();
  const router = useRouter();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const isArabic = language === "ar";

  const load = useCallback(async () => {
    if (!user?.uid) return;
    setLoading(true); setError("");
    try { setData(await getStudentDashboardData(user.uid)); }
    catch (e) { console.error("Dashboard data load failed", e); setError(t("dashboardLoadError")); }
    finally { setLoading(false); }
  }, [user?.uid, t]);

  useEffect(() => { if (user?.uid) load(); }, [user?.uid, load]);

  const stats = useMemo(() => [
    { key: "materials", label: t("studyMaterials"), value: data?.stats.materials ?? 0, icon: FileText, bg: "bg-indigo-50", color: "text-indigo-600", href: "/materials" },
    { key: "summaries", label: t("summariesGenerated"), value: data?.stats.summaries ?? 0, icon: BookOpen, bg: "bg-violet-50", color: "text-violet-600", href: "/summaries" },
    { key: "flashcards", label: t("flashcardsCreated"), value: data?.stats.flashcards ?? 0, icon: Brain, bg: "bg-emerald-50", color: "text-emerald-600", href: "/flashcards/study" },
    { key: "quizzes", label: t("quizzesCompleted"), value: data?.stats.quizzes ?? 0, icon: HelpCircle, bg: "bg-amber-50", color: "text-amber-600", href: "/quiz" },
    { key: "averageScore", label: t("averageScore"), value: data?.stats.averageScore == null ? t("notAvailable") : `${data.stats.averageScore}%`, icon: Target, bg: "bg-rose-50", color: "text-rose-600", href: "/progress" },
  ], [data, t]);

  const removeMaterial = async (material) => {
    const confirmMessage = isArabic ? "هل تريد حذف هذه المادة؟ لا يمكن التراجع عن هذا الإجراء." : "Delete this material? This cannot be undone.";
    if (!window.confirm(confirmMessage)) return;
    setBusyId(material.id);
    try { await deleteStudentMaterial(user.uid, material); await load(); }
    catch (e) { console.error(e); setError(t("materialDeleteError")); }
    finally { setBusyId(""); }
  };

  const name = profile?.name || user?.displayName || user?.email?.split("@")[0] || t("student");
  const maxActivity = Math.max(1, ...(data?.weekly || []).map((day) => day.count));

  return <DashboardLayout title={t("dashboard")}>
    <div className="mx-auto max-w-7xl space-y-6">
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-700 p-6 text-white shadow-xl shadow-indigo-500/10 sm:p-8 lg:p-9">
        <div aria-hidden="true" className="absolute -right-20 -top-32 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-7 lg:flex-row lg:items-center">
          <div><div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold"><Sparkles size={14}/> Thabet AI</div>
            <h1 className="break-words text-2xl font-extrabold tracking-tight sm:text-3xl lg:text-4xl">{t("goodMorning")}, {name}</h1>
            <p className="mt-2 text-sm leading-7 text-indigo-100">{t("readyToLearn")}</p>
          </div>
          <Link href="/materials/upload" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3.5 text-sm font-extrabold text-indigo-600 shadow-xl transition hover:-translate-y-0.5 focus:outline-none focus:ring-4 focus:ring-white/40"><Upload size={18}/>{t("uploadMaterial")}</Link>
        </div>
        <div className="relative mt-7 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-white/10 px-4 py-3 backdrop-blur"><div className="text-xs text-indigo-100">{t("studyMaterials")}</div><div className="mt-1 text-xl font-extrabold">{loading ? "—" : data?.stats.materials ?? 0}</div></div>
          <div className="rounded-xl bg-white/10 px-4 py-3 backdrop-blur"><div className="text-xs text-indigo-100">{t("weeklyActivity")}</div><div className="mt-1 text-xl font-extrabold">{loading ? "—" : data?.weekly.reduce((sum, day) => sum + day.count, 0) ?? 0}</div></div>
          <div className="rounded-xl bg-white/10 px-4 py-3 backdrop-blur"><div className="text-xs text-indigo-100">{t("averageScore")}</div><div className="mt-1 text-xl font-extrabold">{loading ? "—" : data?.stats.averageScore == null ? t("notAvailable") : `${data.stats.averageScore}%`}</div></div>
        </div>
      </section>

      {error && <div role="alert" className="flex flex-col gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 sm:flex-row sm:items-center sm:justify-between"><p>{error}</p><button type="button" onClick={load} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-rose-200 bg-white px-4 font-bold"><RefreshCw size={15}/>{t("retry")}</button></div>}

      <section aria-label={t("learningStatistics")} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {loading ? Array.from({ length: 4 }, (_, i) => <SkeletonCard key={i}/>) : stats.map((stat) => { const Icon = stat.icon; return <Link href={stat.href} key={stat.key} className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"><div className="flex items-start justify-between"><div className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.bg} ${stat.color}`}><Icon size={20}/></div><ArrowUpRight aria-hidden="true" size={17} className="text-slate-300 transition group-hover:text-indigo-600"/></div><div className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900">{stat.value}</div><div className="mt-1 text-xs font-semibold text-slate-500">{stat.label}</div></Link>; })}
      </section>
      <details className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs leading-6 text-slate-500">
        <summary className="cursor-pointer font-bold text-slate-700">{t("howStatsCalculated")}</summary>
        <ul className="mt-2 list-disc space-y-1 ps-5"><li>{t("materialsCountRule")}</li><li>{t("summaryCountRule")}</li><li>{t("flashcardsCountRule")}</li><li>{t("quizCountRule")}</li><li>{t("averageScoreRule")}</li></ul>
      </details>

      <section className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-lg font-extrabold text-slate-900">{t("recentMaterials")}</h2><p className="mt-1 text-xs text-slate-500">{t("recentMaterialsDescription")}</p></div><Link href="/materials" className="inline-flex min-h-10 items-center gap-1 rounded-lg px-2 text-xs font-bold text-indigo-600 hover:bg-indigo-50">{t("viewAll")}<ArrowUpRight size={14}/></Link></div>
          {loading ? <div className="mt-5 space-y-3">{[0,1,2].map((n) => <div key={n} className="animate-pulse rounded-xl border border-slate-100 p-4"><div className="h-4 w-2/3 rounded bg-slate-100"/><div className="mt-3 h-3 w-1/3 rounded bg-slate-100"/></div>)}</div> : !data?.materials.length ? <div className="mt-5 rounded-2xl border border-dashed border-slate-200 px-5 py-10 text-center"><div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600"><FileText size={22}/></div><h3 className="mt-3 font-bold text-slate-800">{t("noMaterials")}</h3><p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">{t("uploadFirst")}</p><Link href="/materials/upload" className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-bold text-white hover:bg-indigo-700"><Upload size={16}/>{t("uploadMaterial")}</Link></div> : <div className="mt-5 space-y-3">{data.materials.map((material) => {
            const title = material.name || material.fileName || material.title || t("untitledMaterial");
            const type = (material.fileType || material.type || title.split(".").pop() || "FILE").toString().replace(/^.*\//, "").toUpperCase();
            const status = material.processingStatus || material.status || "uploaded";
            const canDelete = material.canDelete !== false;
            return <article key={material.id} className="rounded-2xl border border-slate-100 p-4 transition hover:border-indigo-100 hover:bg-indigo-50/20"><div className="flex min-w-0 items-start gap-3"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600"><FileText size={18}/></div><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h3 className="max-w-full break-words text-sm font-extrabold text-slate-800">{title}</h3><span className="rounded-md bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-500">{type}</span></div><div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500"><span className="inline-flex items-center gap-1"><Clock3 size={12}/>{formatDashboardDate(material.uploadedAt || material.createdAt, language)}</span><span className="inline-flex items-center gap-1"><span className={`h-1.5 w-1.5 rounded-full ${status === "processed" || status === "completed" ? "bg-emerald-500" : status === "failed" ? "bg-rose-500" : "bg-amber-500"}`}/>{t(`status_${String(status).toLowerCase()}`) === `status_${String(status).toLowerCase()}` ? status : t(`status_${String(status).toLowerCase()}`)}</span></div><div className="mt-3 flex flex-wrap gap-2"><button type="button" onClick={async () => { try { await openDocument(material); } catch (openError) { setError(openError.message || t("dashboardLoadError")); } }} className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-xs font-bold text-slate-700 hover:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"><ArrowUpRight size={13}/>{t("openMaterial")}</button><Link href={`/summaries?materialId=${encodeURIComponent(material.id)}`} className="inline-flex min-h-9 items-center gap-1 rounded-lg bg-indigo-50 px-3 text-xs font-bold text-indigo-700 hover:bg-indigo-100"><WandSparkles size={13}/>{t("generateResources")}</Link>{canDelete && <button type="button" disabled={busyId === material.id} onClick={() => removeMaterial(material)} aria-label={`${t("deleteMaterial")}: ${title}`} className="inline-flex min-h-9 items-center gap-1 rounded-lg px-3 text-xs font-bold text-rose-600 hover:bg-rose-50 disabled:opacity-50"><Trash2 size={13}/>{busyId === material.id ? t("deleting") : t("deleteMaterial")}</button>}</div></div></div></article>;
          })}</div>}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><div className="flex items-center justify-between gap-3"><div><h2 className="text-lg font-extrabold text-slate-900">{t("progress")}</h2><p className="mt-1 text-xs text-slate-500">{t("weeklyActivityDescription")}</p></div><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600"><Activity size={19}/></div></div>
          {loading ? <div className="mt-8 flex h-36 items-end gap-3 animate-pulse">{[40,70,30,90,55,65,45].map((h,i)=><div key={i} className="flex-1 rounded-t-lg bg-slate-100" style={{height:`${h}%`}}/>)}</div> : <><div className="mt-8 flex h-36 items-end gap-3" role="img" aria-label={t("weeklyActivityChartLabel")}>{data.weekly.map((day) => <div key={day.key} className="flex h-full flex-1 flex-col items-center justify-end gap-2"><span className="text-[10px] font-bold text-slate-500">{day.count || ""}</span><div title={`${day.count} ${t("activities")}`} className="w-full max-w-8 rounded-t-lg bg-indigo-500 transition-all" style={{height:`${Math.max(day.count ? 10 : 3, (day.count / maxActivity) * 100)}%`, opacity: day.count ? 1 : 0.2}}/><span className="text-[10px] text-slate-400">{new Intl.DateTimeFormat(language === "ar" ? "ar-SA" : "en-US", { weekday: "short" }).format(day.date)}</span></div>)}</div><div className="mt-5 flex items-center justify-between rounded-xl bg-slate-50 p-3"><div className="flex items-center gap-2 text-xs font-semibold text-slate-600"><Target size={16} className="text-indigo-600"/>{t("completedQuizAttempts")}</div><strong className="text-sm text-slate-900">{data.stats.quizzes}</strong></div><div className="mt-3 flex items-start gap-2 text-xs leading-5 text-slate-500"><CheckCircle2 size={15} className="mt-0.5 shrink-0 text-emerald-600"/>{data.stats.quizzes ? t("progressBasedOnAttempts") : t("noQuizAttemptsYet")}</div></>}
          <Link href="/progress" className="mt-5 flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 text-sm font-bold text-slate-700 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"><BarChart3Fallback/>{t("viewProgressDetails")}</Link>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[{href:"/materials/upload",icon:Upload,label:t("uploadMaterial")},{href:"/summaries",icon:BookOpen,label:t("summaries")},{href:"/flashcards/study",icon:Brain,label:t("studyFlashcards")},{href:"/quiz",icon:HelpCircle,label:t("takeQuiz")}].map((item) => {const Icon=item.icon;return <Link key={item.href} href={item.href} className="flex min-h-16 items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-sm font-bold text-slate-700 shadow-sm transition hover:border-indigo-200 hover:text-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600"><Icon size={18}/></span>{item.label}<ArrowUpRight size={15} className="ms-auto text-slate-300"/></Link>;})}
      </section>
    </div>
  </DashboardLayout>;
}

function BarChart3Fallback() { return <Activity size={16} aria-hidden="true"/>; }
