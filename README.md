# Jeopardy

A frontend-only Jeopardy board. Everything is saved in the browser's localStorage.

```sh
npm install
npm run dev     # development server
npm test
npm run build   # static site in dist/
```

- `/` is the board. Click a value to open its clue, reveal the answer, score teams, then press **Done**.
  Esc closes a clue without using it up, unless a team was scored. Used tiles can be reopened.
- `/admin` manages teams, scores, questions, resets and JSON import/export.
  It has no password, so anyone using the same browser can open it.

When hosting the build, serve `index.html` for unknown paths so that `/admin` loads directly.

## Board file

```json
{
  "categories": [
    {
      "title": "Science",
      "clues": [
        { "value": 200, "question": "This planet is the largest", "answer": "What is Jupiter?" }
      ]
    }
  ]
}
```
