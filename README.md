# MindSaathi

A private wellness companion for students in India. Type how you feel, check in on your mood, write a journal, breathe, and find real help fast.

**[Try it live](https://mindsaathi-b7pw.onrender.com)** (free hosting: the first visit can take about a minute to wake up)

> MindSaathi is a self-help tool. It does not diagnose and is not a crisis service. In India, call **Tele-MANAS 14416** (free, 24/7) or **112** in an emergency.

## What it does

- **Support chat** in English and Hindi, with four styles: Gentle Listener, Practical Guide, Study Support, Calm Me Down. Replies are pre-written and chosen by rules. The engine recognises about 30 topics, follows the conversation, and avoids repeating itself. Tappable quick replies keep it going.
- **Crisis check** on chat, journal, check-in notes and spoken replies. It matches phrases in English, Hindi and Hinglish, and shows verified helplines first. It can miss things, so Help is always in the top bar.
- **Abuse and ragging**: messages about being hurt by someone get the right helplines instead of coping tips.
- **Questionnaires**: PHQ-9, GAD-7 and PSS-10, scored in the browser.
- **Mood sky**: pick how you feel and the scene changes with it, from a storm to clear sun, with a next step that fits. It is on the home page and in the check-in.
- **Dashboard**: tap-only daily check-ins, stress trend, tasks.
- **Journal, breathing exercises, study stress check, recovery plans, reminders.**
- **Camera and voice mood checks**: rough guesses made in the browser.

## Privacy

- No accounts and no database.
- Check-ins, journal and tasks stay in the browser. They clear when the tab closes unless you turn on "Save on this device". You can delete everything from the dashboard.
- Chat messages go to the server to get a reply and are not stored.
- Speech-to-text uses the browser's own service, which may process audio online.

## Stack

React 18, React Router, Tailwind CSS, hand-drawn SVG and CSS animation, Chart.js, Vite · face-api (`@vladmandic/face-api`), Web Speech API, Web Audio API · Node.js, Express · tests with `node:test`

`shared/` holds the crisis check, emotion matching, questionnaire scoring and replies. The server and the browser both use it, so chat still works if the server is offline.

## Run it

Needs Node 22.12 or newer.

```bash
npm run setup
npm run dev
```

Open http://localhost:3000. The API runs on port 5001 (macOS uses 5000 for AirPlay).

```bash
npm test
```

For production, `npm run build` then `npm start` serves the site and API together on `PORT`.

### Put it online (free)

`render.yaml` holds the settings for [Render](https://render.com). In Render choose **New > Blueprint** and pick this repository. No keys are needed. On the free plan the site sleeps after 15 minutes without visitors, so the first visit after that takes about a minute.

### Optional: AI replies

Works without AI. To add it, create a free key at [OpenRouter](https://openrouter.ai/keys) or [Groq](https://console.groq.com/keys), put it in `backend/.env` as `AI_API_KEY`, and restart. The app recognises the service from the key. Never commit that file.

- Each person must switch on "Use AI replies". It is off by default.
- Crisis, abuse and medicine messages are answered by the rules and are never sent to the AI.
- The AI also rates risk, so it can bring up help the word list missed.
- Replies with unknown phone numbers or links are thrown away, and any failure falls back to the pre-written replies.
- With OpenRouter, only hosts that keep no messages are allowed, and the default model is free (`z-ai/glm-5.3:free`).
- Free limits when checked in December 2026: OpenRouter 50 replies a day, Groq 100 a day.
- If you use Groq, turn on Zero Data Retention in its Data Controls.

## API

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Status and reply mode |
| POST | `/api/chat` | Get a reply |
| POST | `/api/crisis-check` | Check a text |
| GET | `/api/assessment/list`, `/api/assessment/:type` | Questionnaires |
| POST | `/api/assessment/score` | Score answers |

Face check models come from [`@vladmandic/face-api`](https://github.com/vladmandic/face-api) (MIT licence).
