# Thabet dashboard data model

The dashboard reads the authenticated student's records from Cloud Firestore. User-owned records are scoped beneath `users/{uid}`, where `uid` comes from the signed-in Firebase Authentication session.

## Dashboard metrics

- **Materials:** number of material records belonging to the current student.
- **Summaries:** number of saved summary records.
- **Flashcards:** total number of cards across saved decks (`cards.length`, falling back to `cardCount` when the card array is absent).
- **Quizzes completed:** attempts marked `status: "completed"` or `completed: true`.
- **Average score:** arithmetic mean of numeric scores from completed attempts only, rounded to the nearest integer and clamped to 0–100. Attempts without a numeric score are excluded. If there are no scored completed attempts, the dashboard returns `null` rather than inventing a 0% score.

The dashboard metrics are calculated in `src/services/dashboardMetrics.cjs` and are covered by `tests/dashboardMetrics.test.cjs`.

## Main Firestore collections

```text
users/{uid}
├── materials/{materialId}
│   └── textChunks/{chunkId}
├── summaries/{summaryId}
├── flashcards/{deckId}
├── questions/{questionSetId}
├── quizAttempts/{attemptId}
├── activities/{activityId}
├── aiUsage/{YYYY-MM-DD}       # server-side usage counters
└── aiRequests/{requestId}     # server-side idempotency records
```

See [`docs/DATABASE_SCHEMA.md`](docs/DATABASE_SCHEMA.md) for the detailed collections and fields.

## Weekly activity

Activity records include events such as material uploads, material processing, summary creation, flashcard creation, and question generation. The dashboard's weekly activity is an event count, not a measurement of time spent studying.
