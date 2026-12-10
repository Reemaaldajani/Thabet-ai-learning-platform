const test = require("node:test");
const assert = require("node:assert/strict");
const { calculateDashboardStats } = require("../src/services/dashboardMetrics.cjs");

test("new student sees zero counts and no fabricated average", () => {
  assert.deepEqual(calculateDashboardStats(), {
    materials: 0, summaries: 0, flashcards: 0, quizzes: 0, averageScore: null,
  });
});

test("student with study materials sees counts from stored records", () => {
  const stats = calculateDashboardStats({
    materials: [{ id: "m1" }, { id: "m2" }],
    summaries: [{ id: "s1" }],
    flashcardDecks: [{ cards: [{}, {}] }, { cardCount: 3 }],
    quizAttempts: [{ status: "completed", scorePercent: 80 }],
  });
  assert.deepEqual(stats, { materials: 2, summaries: 1, flashcards: 5, quizzes: 1, averageScore: 80 });
});

test("incomplete quizzes do not count and do not create an average", () => {
  const stats = calculateDashboardStats({
    materials: [{ id: "m1" }],
    quizAttempts: [{ status: "in_progress", scorePercent: 90 }, { status: "abandoned", score: 50 }],
  });
  assert.equal(stats.materials, 1);
  assert.equal(stats.quizzes, 0);
  assert.equal(stats.averageScore, null);
});

test("average uses only completed attempts with numeric scores", () => {
  const stats = calculateDashboardStats({ quizAttempts: [
    { status: "completed", scorePercent: 80 },
    { status: "completed", scorePercent: 60 },
    { status: "completed" },
    { status: "in_progress", scorePercent: 100 },
  ] });
  assert.equal(stats.quizzes, 3);
  assert.equal(stats.averageScore, 70);
});
