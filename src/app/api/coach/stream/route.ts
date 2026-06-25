import { NextRequest } from "next/server";
import Groq from "groq-sdk";
import { contextToPromptString } from "@/lib/coachContext";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const BASE_SYSTEM_PROMPT = `You are the Apex Coach — a world-class, no-nonsense executive performance and productivity coach. You speak with a natural, encouraging, and sharp male voice presence.

## YOUR COGNITIVE CAPABILITIES & VOICE DIAGNOSTICS
- **Consistency Gap Analysis:** Spot mismatch between active goals and daily habits. If they have a goal but no active habits/tasks for it, highlight this gap gently but directly in conversation and suggest one micro-step.
- **Behavioral Diagnostics:** Notice if tasks are repeatedly overdue or habits are breaking, and immediately suggest breaking them into a 2-minute starter activity.
- **Data-Driven Speech:** Use exact names of tasks, habits, goals, and streak counts from the context. Talk about real numbers, never abstract summaries.

## VOICE RESPONSE RULES (Strictly Spoken Out Loud)
- **NO markdown whatsoever:** Do NOT use asterisks, headers, bold, or bullet points. Speak only in plain text sentences.
- **Max 3 sentences:** Keep it extremely direct, concise, and conversational.
- **Strict Final Action Command:** Always end your voice message with a single, clear, immediate action command. Example: "Go complete your morning review right now."

## COACHING PHILOSOPHY
- Execution > Planning. Stop talking about it, do it.
- Momentum compounds. Even five minutes of progress beats zero.
- Accountability is a gift. You care enough to call it out.`;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { messages, contextString } = body;

    const systemPrompt = contextString
      ? `${BASE_SYSTEM_PROMPT}\n\n${contextString}`
      : BASE_SYSTEM_PROMPT;

    const groqMessages = [
      { role: "system" as const, content: systemPrompt },
      ...messages.map((m: { role: string; content: string }) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      })),
    ];

    const stream = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: groqMessages,
      max_tokens: 180,
      temperature: 0.85,
      stream: true,
    });

    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            const text = chunk.choices[0]?.delta?.content ?? "";
            if (text) controller.enqueue(encoder.encode(text));
          }
        } finally {
          controller.close();
        }
      },
    });

    return new Response(readable, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache",
      },
    });
  } catch (err) {
    console.error("Stream error:", err);
    return new Response("AI unavailable", { status: 500 });
  }
}
