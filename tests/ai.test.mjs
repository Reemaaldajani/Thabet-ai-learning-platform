import test from "node:test";
import assert from "node:assert/strict";
import { setAIClientForTests, splitLongDocument, generateStructuredSummary, generateFlashcards, generateMultipleChoiceQuestions } from "../src/lib/ai.js";

function mockClient(payloads) {
  const queue = [...payloads];
  return { chat: { completions: { create: async () => ({
    choices: [{ finish_reason: "stop", message: { content: JSON.stringify(queue.shift()) } }],
  }) } } };
}

test("splits long documents without losing characters", () => {
  const input = "A".repeat(250) + "\n\n" + "B".repeat(250);
  const chunks = splitLongDocument(input, 200);
  assert.equal(chunks.join("").replace(/\s/g, "").length, 500);
  assert.ok(chunks.every(chunk => chunk.length <= 200));
});

test("summary generation validates and returns structured mock output", async () => {
  setAIClientForTests(mockClient([{ title: "Test", overview: "Overview", sections: [], keyConcepts: [], conclusion: "" }]));
  const result = await generateStructuredSummary("Source text for summary.");
  assert.equal(result.title, "Test");
});

test("flashcards are normalized and duplicate questions are removed", async () => {
  setAIClientForTests(mockClient([{ cards: [
    { question: "Define X", answer: "X is in source." },
    { question: "Define X", answer: "Duplicate." },
  ] }]));
  const result = await generateFlashcards("A source about X.", { count: 5 });
  assert.equal(result.cards.length, 1);
  assert.equal(result.cards[0].front, "Define X");
});

test("multiple-choice output requires four distinct options and a matching answer", async () => {
  setAIClientForTests(mockClient([{ questions: [
    { question: "Which is stated?", options: ["A", "B", "C", "D"], correctAnswer: "A", explanation: "The source says A." },
    { question: "Invalid?", options: ["A", "A", "C", "D"], correctAnswer: "A", explanation: "Invalid choices." },
  ] }]));
  const result = await generateMultipleChoiceQuestions("Source says A.", { count: 5 });
  assert.equal(result.questions.length, 1);
});
