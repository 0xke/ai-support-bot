# NovaCare AI — Customer Support Chatbot

A production-ready AI customer support chatbot built with **Next.js 15**, **DeepSeek API**, and **Tailwind CSS v4**.

## Features

- **LLM API Integration** — OpenAI-compatible SDK calling DeepSeek for natural language responses
- **Conversation Memory** — Full chat history sent with each request for context-aware replies
- **Responsive Dark UI** — Polished dark theme with custom scrollbars, animations, and CSS variables
- **Suggested Questions** — One-click starter prompts to guide users
- **Copy to Clipboard** — Copy any assistant response with a single click
- **Error Handling** — Graceful fallback messages when the API is unavailable

## Tech Stack

| Layer        | Technology                        |
| ------------ | --------------------------------- |
| Framework    | Next.js 15 (App Router)           |
| Language     | TypeScript                        |
| AI           | DeepSeek API (OpenAI-compatible)  |
| Styling      | Tailwind CSS v4                   |
| Icons        | Lucide React                      |
| Deployment   | Vercel                            |

## Quick Start

```bash
git clone https://github.com/your-username/ai-support-bot.git
cd ai-support-bot
npm install
cp .env.example .env.local
```

Add your API key to `.env.local`:

```
DEEPSEEK_API_KEY=your-api-key-here
```

Start the dev server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project Structure

```
ai-support-bot/
├── app/
│   ├── api/
│   │   └── chat/
│   │       └── route.ts        # POST endpoint — DeepSeek API proxy
│   ├── globals.css             # Tailwind v4, theme tokens, animations
│   ├── layout.tsx              # Root layout + metadata
│   └── page.tsx                # Chat UI (client component)
├── public/
├── .env.example
├── package.json
├── postcss.config.mjs
└── tsconfig.json
```

## How It Works

1. **User sends a message** — the client appends it to the conversation history
2. **API route receives the request** — `POST /api/chat` prepends the system prompt and forwards the full message history
3. **DeepSeek generates a response** — the OpenAI-compatible SDK calls `deepseek-chat` and returns the completion
4. **UI renders the reply** — the response appears with a fade-in animation, auto-scrolling to the latest message

## Customization

**Change the company/product** — Edit the `SYSTEM_PROMPT` in `app/api/chat/route.ts`. Replace NovaCare's details (name, pricing, policies) with your own.

**Add RAG (Retrieval-Augmented Generation)** — Embed your docs with a vector database (Pinecone, Supabase pgvector), retrieve relevant chunks before each API call, and inject them into the system prompt.

**Enable streaming** — Switch to `stream: true` in the API call and use a `ReadableStream` response in the route handler. Update the client to consume the stream with `fetch` + reader.

**Add authentication** — Integrate NextAuth.js or Clerk to gate access and associate conversations with user accounts.

**Persist conversations** — Store messages in a database (PostgreSQL, MongoDB, or Supabase) and load them on page visit so users can resume past chats.

## Deploy to Vercel

```bash
npm i -g vercel
vercel
```

Set `DEEPSEEK_API_KEY` in your Vercel project's environment variables.

## License

[MIT](LICENSE)
