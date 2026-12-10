import { addDoc, collection, deleteDoc, doc, getDocs, orderBy, query, serverTimestamp, updateDoc, arrayUnion, arrayRemove } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { generateSummary } from "@/services/summaryService";
import { generateFlashcards } from "@/services/flashcardService";
import { generateQuestions } from "@/services/questionService";

const col = (uid, name) => collection(db, "users", uid, name);
const rows = (snap) => snap.docs.map((d) => ({ id: d.id, ...d.data() }));
export async function listStudyRecords(uid, name) {
  if (!uid) throw new Error("Authentication required");
  return rows(await getDocs(query(col(uid, name), orderBy("createdAt", "desc"))));
}
export async function createSummary(uid, material, options = {}) { return generateSummary(material?.id, options); }
export async function createFlashcardsFromText(uid, material, options = {}) { return generateFlashcards(material?.id, options); }
export async function createQuestionsFromText(uid, material, options = {}) { return generateQuestions(material?.id, options); }
export async function deleteStudyRecord(uid, name, id) {
  if (!uid || !["summaries", "flashcards", "questions"].includes(name) || !id) throw new Error("Invalid resource.");
  await deleteDoc(doc(db, "users", uid, name, id));
}
export async function updateFlashcardProgress(uid, deckId, cardId, status) {
  if (!uid || !deckId || !cardId || !["known", "review"].includes(status)) throw new Error("Invalid flashcard progress update.");
  const ref = doc(db, "users", uid, "flashcards", deckId);
  await updateDoc(ref, status === "known"
    ? { knownCardIds: arrayUnion(cardId), needsReviewCardIds: arrayRemove(cardId), updatedAt: serverTimestamp() }
    : { needsReviewCardIds: arrayUnion(cardId), knownCardIds: arrayRemove(cardId), updatedAt: serverTimestamp() });
}
export async function saveQuizAttempt(uid, { title, scorePercent, total, correct }) {
  if (!uid) throw new Error("Authentication required");
  return addDoc(col(uid, "quizAttempts"), { title, scorePercent, total, correct, status: "completed", completed: true, completedAt: serverTimestamp(), createdAt: serverTimestamp() });
}
