# Cute Female Bunny AI

A production-ready React + TypeScript + Vite + Tailwind voice-first AI assistant with Gemini Live/TTS modes, Supabase memory, history replay, sassiness controls, and a futuristic bunny dashboard UI.

## Stack

- React + TypeScript + Vite
- Tailwind CSS
- `@google/genai`
- `@supabase/supabase-js` + `@supabase/ssr`
- Browser SpeechRecognition API for TTS mode

## Environment

Create `.env.local` for Supabase persistence:

```bash
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

If these are missing, the app falls back to localStorage memory so development still works.

## Supabase schema

```sql
create table if not exists chat_sessions (
  id uuid primary key default gen_random_uuid(),
  user_label text,
  created_at timestamptz default now()
);

create table if not exists chat_messages (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references chat_sessions(id) on delete cascade,
  role text check (role in ('user', 'assistant')),
  content text not null,
  language text,
  created_at timestamptz default now()
);
```

## Run

```bash
npm install
npm run dev
npm run build
```

## Login

- Password: `2004`
- Add 1 to 10 Gemini API keys from Google AI Studio.

## Notes

- No Firebase and no Google Sign-In are used.
- Assistant mode is voice-first and does not show a text chat panel.
- History mode displays transcript text and has step-by-step replay.
- Gemini Live uses `gemini-3.1-flash-live-preview` through `@google/genai` when available in the installed SDK/runtime.
