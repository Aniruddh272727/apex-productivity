import { NextRequest, NextResponse } from "next/server";
import Groq from "groq-sdk";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function POST(req: NextRequest) {
  try {
    const { contextString, name } = await req.json();

    const prompt = `${contextString}

Based on this data, give ${name} a sharp, specific morning/daily briefing as their Apex AI Coach. 
Structure your response as a JSON object with these exact keys:
{
  "headline": "A punchy 1-line summary of the most critical thing right now (max 12 words)",
  "urgentAlert": "If there are overdue tasks or at-risk streaks, call out the most critical one by name. Otherwise null.",
  "todayFocus": "The single most important task they should do RIGHT NOW, and why (1 sentence, specific)",
  "habitNudge": "If any habits haven't been done today, nudge for the most important one. Otherwise a streak celebration. (1 sentence)",
  "goalCheck": "One sentence about their most active goal — progress encouragement or challenge",
  "motivationalPunch": "One powerful sentence to fire them up. Reference their specific data (streak, completed tasks, etc). Make it personal."
}

Respond ONLY with valid JSON. No markdown. No explanation. Just the JSON object.`;

    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 350,
      temperature: 0.9,
      response_format: { type: "json_object" },
    });

    const content = completion.choices[0]?.message?.content ?? "{}";
    const data = JSON.parse(content);

    return NextResponse.json(data);
  } catch (err) {
    console.error("Briefing error:", err);
    return NextResponse.json({ error: "unavailable" }, { status: 500 });
  }
}
