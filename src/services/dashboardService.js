import {
  collection, doc, getDocs, limit, orderBy, query, serverTimestamp, setDoc, where,
} from "firebase/firestore";
import dashboardMetrics from "./dashboardMetrics.cjs";
const { calculateDashboardStats } = dashboardMetrics;
import { db } from "@/lib/firebase";
import { deleteDocument } from "@/services/documentService";

const userCollection = (uid, name) => collection(db, "users", uid, name);
const dateValue = (value) => {
  if (!value) return 0;
  if (typeof value.toDate === "function") return value.toDate().getTime();
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 0 : date.getTime();
};
const normalize = (snapshot) => ({ id: snapshot.id, ...snapshot.data() });
const newestFirst = (a, b) => dateValue(b.createdAt || b.uploadedAt) - dateValue(a.createdAt || a.uploadedAt);

/** All reads are scoped to users/{verified Firebase client UID}/... */
export async function getStudentDashboardData(uid) {
  if (!uid) throw new Error("Sign in to view your learning data.");
  const names = ["materials", "summaries", "flashcards", "quizAttempts", "activities"];
  const snapshots = await Promise.all(names.map((name) => getDocs(userCollection(uid, name))));
  const [materialsSnap, summariesSnap, flashcardsSnap, attemptsSnap, activitiesSnap] = snapshots;
  const materials = materialsSnap.docs.map(normalize).sort(newestFirst).slice(0, 5);
  const summaries = summariesSnap.docs.map(normalize);
  const decks = flashcardsSnap.docs.map(normalize);
  const attempts = attemptsSnap.docs.map(normalize).filter((item) => item.status === "completed" || item.completed === true);
  const allMaterials = materialsSnap.docs.map(normalize);
  const allSummaries = summariesSnap.docs.map(normalize);
  const activities = activitiesSnap.docs.map(normalize).sort(newestFirst);
  const weekly = buildWeeklyActivity(attempts, activities);
  return {
    stats: calculateDashboardStats({ materials: allMaterials, summaries: allSummaries, flashcardDecks: decks, quizAttempts: attempts }),
    materials,
    weekly,
    recentActivity: activities.slice(0, 5),
    hasAnyStudyData: snapshots.some((snapshot) => snapshot.size > 0),
  };
}

function buildWeeklyActivity(attempts, activities) {
  const now = new Date();
  const days = [];
  for (let offset = 6; offset >= 0; offset -= 1) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
    const key = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`;
    const countForDay = (item) => {
      const timestamp = dateValue(item.createdAt || item.completedAt || item.uploadedAt);
      if (!timestamp) return false;
      const date = new Date(timestamp);
      return date.getFullYear() === day.getFullYear() && date.getMonth() === day.getMonth() && date.getDate() === day.getDate();
    };
    days.push({ key, date: day, count: activities.filter(countForDay).length + attempts.filter(countForDay).length });
  }
  return days;
}

export async function deleteStudentMaterial(uid, material) {
  if (!uid || !material?.id) throw new Error("Material not found.");
  // Server verifies the Firebase ID token and derives ownership from its UID claim.
  return deleteDocument(material.id);
}

export function formatDashboardDate(value, language = "en") {
  const timestamp = dateValue(value);
  if (!timestamp) return language === "ar" ? "غير متاح" : "Date unavailable";
  return new Intl.DateTimeFormat(language === "ar" ? "ar-SA" : "en-US", { dateStyle: "medium" }).format(new Date(timestamp));
}
