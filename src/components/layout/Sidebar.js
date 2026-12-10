import Link from "next/link";
import { useRouter } from "next/router";

import {
  BarChart3,
  Bell,
  BookOpen,
  Brain,
  FileText,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Settings,
  Sparkles,
  Upload,
  User,
  Bookmark,
  GraduationCap,
} from "lucide-react";

import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";
import { logoutUser } from "@/services/authService";

export default function Sidebar() {
  const router = useRouter();

  const { language, t } =
    useLanguage();

  const { profile } = useAuth();

  const isArabic = language === "ar";

  const sections = [
    {
      title: t("overview"),
      items: [
        {
          label: t("dashboard"),
          href: "/dashboard",
          icon: LayoutDashboard,
        },
      ],
    },

    {
      title: t("materials"),
      items: [
        {
          label: t("materials"),
          href: "/materials",
          icon: FileText,
        },
        {
          label: t("uploadMaterial"),
          href: "/materials/upload",
          icon: Upload,
        },
        {
          label: t("summaries"),
          href: "/summaries",
          icon: BookOpen,
        },
      ],
    },

    {
      title: t("flashcardsNav"),
      items: [
        {
          label: t("studyFlashcards"),
          href: "/flashcards/study",
          icon: Brain,
        },
        {
          label: t("bookmarks"),
          href: "/flashcards/bookmarks",
          icon: Bookmark,
        },
      ],
    },

    {
      title: t("practice"),
      items: [
        {
          label: t("quizzes"),
          href: "/quiz",
          icon: HelpCircle,
        },
        {
          label: t("progress"),
          href: "/progress",
          icon: BarChart3,
        },
      ],
    },

    {
      title: t("account"),
      items: [
        {
          label: t("profile"),
          href: "/profile",
          icon: User,
        },
        {
          label: t("notifications"),
          href: "/notifications",
          icon: Bell,
        },
        {
          label: t("settings"),
          href: "/settings",
          icon: Settings,
        },
      ],
    },
  ];

  const isActive = (href) => {
    if (href === "/dashboard") {
      return router.pathname === href;
    }

    return router.pathname.startsWith(href);
  };

  const handleLogout = async () => {
    await logoutUser();

    router.replace("/login");
  };

  return (
    <aside
      className={`fixed inset-y-0 z-50 hidden w-[270px] border-slate-200 bg-white lg:flex lg:flex-col ${
        isArabic
          ? "right-0 border-l"
          : "left-0 border-r"
      }`}
    >

      {/* LOGO */}

      <div className="flex h-20 items-center border-b border-slate-100 px-5">

        <Link
          href="/dashboard"
          className="flex items-center gap-3"
        >

          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/20">
            <Sparkles size={20} />
          </div>

          <div>
            <div className="text-lg font-extrabold text-slate-900">
              {t("appName")}
            </div>

            <div className="text-[9px] font-semibold text-slate-400">
              AI Learning Platform
            </div>
          </div>

        </Link>
      </div>

      {/* NAVIGATION */}

      <div className="flex-1 overflow-y-auto px-3 py-5">

        {sections.map((section) => (
          <div
            key={section.title}
            className="mb-6"
          >

            <div className="mb-2 px-3 text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
              {section.title}
            </div>

            <div className="space-y-1">

              {section.items.map(
                (item) => {
                  const Icon = item.icon;

                  const active =
                    isActive(
                      item.href
                    );

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`group flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold transition ${
                        active
                          ? "bg-indigo-50 text-indigo-600"
                          : "text-slate-500 hover:bg-slate-50 hover:text-indigo-600"
                      }`}
                    >

                      <Icon
                        size={18}
                        className={
                          active
                            ? "text-indigo-600"
                            : "text-slate-400 group-hover:text-indigo-600"
                        }
                      />

                      <span>
                        {item.label}
                      </span>

                      {active && (
                        <div className="ms-auto h-1.5 w-1.5 rounded-full bg-indigo-600" />
                      )}

                    </Link>
                  );
                }
              )}

            </div>
          </div>
        ))}
      </div>

      {/* BOTTOM */}

      <div className="border-t border-slate-100 p-4">

        <div className="mb-3 rounded-2xl bg-gradient-to-br from-indigo-50 to-violet-50 p-4">

          <div className="flex items-center gap-2 text-indigo-600">
            <GraduationCap size={18} />

            <span className="text-xs font-extrabold">
              Keep learning
            </span>
          </div>

          <p className="mt-2 text-[10px] leading-5 text-slate-500">
            Turn your lectures into smarter study sessions.
          </p>

        </div>

        <div className="mb-3 flex items-center gap-3 rounded-xl bg-slate-50 p-3">

          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-xs font-extrabold text-white">
            {profile?.name
              ?.charAt(0)
              ?.toUpperCase() || "S"}
          </div>

          <div className="min-w-0">
            <div className="truncate text-xs font-extrabold text-slate-800">
              {profile?.name || "Student"}
            </div>

            <div className="truncate text-[9px] text-slate-400">
              {profile?.email || ""}
            </div>
          </div>

        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-500 transition hover:bg-red-50 hover:text-red-500"
        >
          <LogOut size={18} />

          {t("logout")}
        </button>

      </div>
    </aside>
  );
}