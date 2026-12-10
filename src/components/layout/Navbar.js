import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { Bell, Menu, Search, X } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";
import LanguageSwitcher from "@/components/ui/LanguageSwitcher";

export default function Navbar() {
  const { language, t } = useLanguage();
  const { profile } = useAuth();
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const isArabic = language === "ar";
  const userName = profile?.name || "Student";
  const initials = userName.split(" ").slice(0, 2).map((word) => word.charAt(0).toUpperCase()).join("") || "S";
  const mobileLinks = [
    [t("dashboard"), "/dashboard"], [t("materials"), "/materials"], [t("uploadMaterial"), "/materials/upload"],
    [t("summaries"), "/summaries"], [t("studyFlashcards"), "/flashcards/study"], [t("quizzes"), "/quiz"],
    [t("progress"), "/progress"], [t("profile"), "/profile"], [t("settings"), "/settings"],
  ];
  function submitSearch(event) {
    event.preventDefault();
    router.push({ pathname: "/materials", query: search.trim() ? { search: search.trim() } : {} });
    setMobileOpen(false);
  }
  return <header className="sticky top-0 z-40 border-b border-slate-100 bg-white/90 backdrop-blur-xl">
    <div className="flex h-20 items-center justify-between px-4 sm:px-5 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button type="button" aria-label={mobileOpen ? (isArabic ? "إغلاق القائمة" : "Close navigation") : (isArabic ? "فتح القائمة" : "Open navigation")} aria-expanded={mobileOpen} onClick={() => setMobileOpen((open) => !open)} className="rounded-xl p-2 text-slate-500 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 lg:hidden">{mobileOpen ? <X size={22}/> : <Menu size={22}/>}</button>
        <form onSubmit={submitSearch} role="search" className="relative hidden md:block">
          <Search size={18} className={`absolute top-1/2 -translate-y-1/2 text-slate-400 ${isArabic ? "right-4" : "left-4"}`}/>
          <input value={search} onChange={(e) => setSearch(e.target.value)} aria-label={isArabic ? "بحث في المواد" : "Search materials"} placeholder={isArabic ? "ابحث في المواد..." : "Search materials..."} className={`h-11 w-64 rounded-xl border border-slate-200 bg-slate-50 text-sm outline-none transition focus:border-indigo-300 focus:bg-white ${isArabic ? "pr-11 pl-4" : "pl-11 pr-4"}`}/>
        </form>
      </div>
      <div className="flex items-center gap-2 sm:gap-3"><LanguageSwitcher/><Link href="/notifications" aria-label={t("notifications")} className="relative flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-50 hover:text-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"><Bell size={19}/></Link><div className="hidden h-7 w-px bg-slate-200 sm:block"/><Link href="/profile" className="flex items-center gap-3 rounded-xl p-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-xs font-extrabold text-white">{initials}</span><span className="hidden text-start sm:block"><span className="block max-w-[150px] truncate text-xs font-extrabold text-slate-800">{userName}</span><span className="block text-[10px] text-slate-400">{t("student")}</span></span></Link></div>
    </div>
    {mobileOpen && <div className="border-t border-slate-100 bg-white p-4 lg:hidden"><form onSubmit={submitSearch} role="search" className="relative mb-3"><Search size={17} className={`absolute top-1/2 -translate-y-1/2 text-slate-400 ${isArabic ? "right-3" : "left-3"}`}/><input value={search} onChange={(e)=>setSearch(e.target.value)} aria-label={isArabic?"بحث في المواد":"Search materials"} placeholder={isArabic?"بحث...":"Search..."} className={`h-11 w-full rounded-xl border px-10 text-sm ${isArabic?"text-right":"text-left"}`}/></form><nav aria-label={isArabic?"التنقل الرئيسي":"Main navigation"} className="grid grid-cols-2 gap-2">{mobileLinks.map(([label,href])=><Link key={href} href={href} onClick={()=>setMobileOpen(false)} className={`rounded-xl px-3 py-3 text-sm font-semibold ${router.pathname===href?"bg-indigo-50 text-indigo-700":"text-slate-600 hover:bg-slate-50"}`}>{label}</Link>)}</nav></div>}
  </header>;
}
