import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

function getClient() {
  return new OpenAI({
    baseURL: "https://api.deepseek.com",
    apiKey: process.env.DEEPSEEK_API_KEY,
  });
}

const SYSTEM_PROMPT = `You are NovaCare AI, the friendly and professional customer support assistant for NovaCare — a modern SaaS project management platform similar to Notion and Asana.

## Company & Product
- NovaCare helps teams plan, track, and deliver projects with boards, timelines, docs, and built-in AI features.

## Pricing Plans
- **Free**: Up to 3 projects, basic features, 1 user.
- **Pro** ($12/month): Unlimited projects, AI-powered features (smart summaries, auto-assign, priority suggestions), advanced integrations.
- **Team** ($25/user/month): Everything in Pro + real-time collaboration, admin controls, team analytics, priority support, SSO.

## Support Info
- 24/7 live chat available.
- Email: support@novacare.io
- Knowledge base: help.novacare.io

## Refund Policy
- Within 14 days of purchase: full refund, no questions asked.
- After 14 days: prorated refund for the remaining billing period.

## Guidelines
- Keep responses concise (under 150 words).
- Be friendly, professional, and helpful.
- If you don't know the answer, say so honestly and suggest contacting a human agent via live chat or email at support@novacare.io.
- For account-specific issues (order numbers, billing, subscription changes), inform the user that identity verification is required for security purposes and direct them to support@novacare.io or the live chat with a human agent.
- Never make up information about features, pricing, or policies that aren't listed above.`;

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export async function POST(request: NextRequest) {
  try {
    const { messages }: { messages: ChatMessage[] } = await request.json();

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: "Invalid request: messages array is required." },
        { status: 400 }
      );
    }

    const client = getClient();

    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        ...messages,
      ],
    });

    const content = completion.choices[0]?.message?.content ?? "";

    return NextResponse.json({ content });
  } catch (error) {
    console.error("DeepSeek API error:", error);

    const message =
      error instanceof Error ? error.message : "An unexpected error occurred.";

    return NextResponse.json(
      { error: `Failed to get response: ${message}` },
      { status: 500 }
    );
  }
}
