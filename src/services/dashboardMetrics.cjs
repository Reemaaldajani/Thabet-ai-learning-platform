function calculateDashboardStats({ materials = [], summaries = [], flashcardDecks = [], quizAttempts = [] } = {}) {
  const completed = quizAttempts.filter((attempt) => attempt.status === "completed" || attempt.completed === true);
  const scored = completed.filter((attempt) => {
    const score = attempt.scorePercent ?? attempt.score;
    return score !== null && score !== undefined && score !== "" && Number.isFinite(Number(score));
  });
  const averageScore = scored.length
    ? Math.round(scored.reduce((sum, attempt) => sum + Math.max(0, Math.min(100, Number(attempt.scorePercent ?? attempt.score))), 0) / scored.length)
    : null;
  const flashcards = flashcardDecks.reduce((sum, deck) => sum + (Array.isArray(deck.cards) ? deck.cards.length : Number(deck.cardCount || 0)), 0);
  return { materials: materials.length, summaries: summaries.length, flashcards, quizzes: completed.length, averageScore };
}
module.exports = { calculateDashboardStats };
