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

## Host it with Docker and Cloudflare Tunnel

`compose.yaml` runs the site in nginx, plus `cloudflared`, which connects it to your domain. It needs no
open ports on the server, and Cloudflare provides HTTPS. The domain must already use Cloudflare's DNS.

1. In the Cloudflare dashboard, create a tunnel of the **Cloudflared** type and copy its token, the long
   string in the install command it shows. You don't need to run that command.
2. Add a public hostname (also called a published application) to the tunnel:
   - **Hostname:** for example `jeopardy.example.com`
   - **Service:** type `HTTP`, URL `web:8080`
3. On the server, in this folder:

   ```sh
   cp .env.example .env            # then paste the token into .env
   docker compose up -d --build
   docker compose logs cloudflared # should say "Registered tunnel connection"
   ```

To update the site, run `git pull` and then `docker compose up -d --build`.

**The server stores no game data.** Every browser has its own board, teams and scores, so visitors can't see
or change yours, and a new domain starts with the sample board. Import your board in `/admin` on the
computer you'll play from.

To host the build some other way, serve it over HTTPS and return `index.html` for unknown paths so that
`/admin` loads directly.

## Create a new board from a JSON file

1. Create a text file ending in `.json`, for example `my-board.json`. To start from an existing board
   instead, go to `/admin` and click **Export JSON**.
2. Fill it in using this format:

   ```json
   {
     "categories": [
       {
         "title": "Science",
         "clues": [
           { "value": 200, "question": "This planet is the largest in our solar system", "answer": "What is Jupiter?" },
           { "value": 400, "question": "Its chemical symbol is Au", "answer": "What is gold?" }
         ]
       },
       {
         "title": "Geography",
         "clues": [
           { "value": 200, "question": "This is the capital of Australia", "answer": "What is Canberra?" },
           { "value": 400, "question": "Mount Kilimanjaro is found in this country", "answer": "What is Tanzania?" }
         ]
       }
     ]
   }
   ```

3. Go to `/admin`, click **Import JSON** and choose the file.
4. Confirm that you want to replace the board. This replaces all current questions and brings back all
   tiles, but keeps teams and scores. Click **New round** to set the scores to zero as well.

### Save a board in the repo

Boards worth keeping live in [`boards/`](boards). Click **Export JSON** in `/admin`, move the downloaded
file into that folder and give it a descriptive name. To play it again, import it from there.

### Fields

| Field | What to write |
|---|---|
| `categories` | A list with at least one category. They appear left to right in this order. |
| `title` | The category name. |
| `clues` | The category's clues. They appear top to bottom in this order and are not sorted by value. |
| `value` | A whole number above 0, without quotes or a currency symbol: `200`, not `"200"` or `₿200`. |
| `question` | The text shown when the tile is opened. |
| `answer` | The text shown when the host clicks **Show answer**. |
| `questionImage` | Optional. The URL of a picture to show with the question. |
| `answerImage` | Optional. The URL of a picture to show with the answer. |

A classic board has 6 categories with 5 clues each, worth 200, 400, 600, 800 and 1000. Other sizes work
too, and categories can have different numbers of clues.

### Pictures

```json
{
  "value": 200,
  "question": "This landmark is found in Paris",
  "questionImage": "https://example.com/tower.jpg",
  "answer": "What is the Eiffel Tower?",
  "answerImage": "/images/paris.jpg"
}
```

- For a picture with no text, set `question` or `answer` to `""`.
- The URL must lead straight to the image, not to a page that contains it. In most browsers you can
  right-click the picture and choose **Copy image address**.
- Pictures from other sites need an internet connection and can disappear. To keep one in the repo, save it
  as `public/images/paris.jpg` and use `/images/paris.jpg` as the URL.

You can also add pictures in `/admin` with **Add image** under a question or answer.

### If the import fails

Your current board is left unchanged, and the admin page lists what to fix, such as
"Category 2, clue 3: answer must be text". If it says the file is not valid JSON, check for:

- a missing comma between two items, or an extra comma after the last one
- curly quotes (`“ ”`) around names or text instead of straight ones (`"`)
- a double quote inside text, which must be written as `\"`
- a line break inside text, which must be written as `\n`
