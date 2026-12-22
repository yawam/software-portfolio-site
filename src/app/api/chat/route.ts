import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { getSessionEmail } from "@/lib/auth";
import { consumeChatQuota } from "@/lib/chatLimits";

// Reads ANTHROPIC_API_KEY from the environment
const client = new Anthropic();

const MODEL = "claude-haiku-5-5";
const MAX_MESSAGES = 20; // only the most recent turns are sent
const MAX_MESSAGE_LENGTH = 2000; // characters per message
const MAX_REPLY_TOKENS = 2048; // hard ceiling on each reply's length (and cost)

let cachedSystemPrompt: string | null = null;
async function getSystemPrompt() {
  if (!cachedSystemPrompt) {
    const promptPath = path.join(
      process.cwd(),
      "src",
      "app",
      "api",
      "chat",
      "prompt.md",
    );
    cachedSystemPrompt = (await fs.readFile(promptPath, "utf-8")).trim();
  }
  return cachedSystemPrompt;
}

// Only accept plain user/assistant text turns from the browser (no system
// messages or other roles), capped in size so the endpoint can't be abused.
function sanitizeMessages(input: unknown): Anthropic.MessageParam[] | null {
  if (!Array.isArray(input)) return null;
  const messages: Anthropic.MessageParam[] = [];
  for (const m of input.slice(-MAX_MESSAGES)) {
    if (
      !m ||
      (m.role !== "user" && m.role !== "assistant") ||
      typeof m.content !== "string" ||
      !m.content.trim()
    ) {
      return null;
    }
    messages.push({
      role: m.role,
      content: m.content.slice(0, MAX_MESSAGE_LENGTH),
    });
  }
  // Claude conversations must start with a user turn; the UI opens with an
  // assistant greeting, so drop any leading assistant messages.
  while (messages.length && messages[0].role === "assistant") messages.shift();
  if (!messages.length || messages[messages.length - 1].role !== "user") {
    return null;
  }
  return messages;
}

export async function POST(req: Request) {
  const email = await getSessionEmail();
  if (!email) {
    return NextResponse.json(
      { content: "Please sign in to chat with the assistant." },
      { status: 401 },
    );
  }

  const body = await req.json().catch(() => null);
  const messages = sanitizeMessages(body?.messages);
  if (!messages) {
    return NextResponse.json(
      { content: "😕 That message couldn't be processed." },
      { status: 400 },
    );
  }

  try {
    const quota = await consumeChatQuota(email);
    if (!quota.ok) {
      return NextResponse.json(
        {
          content:
            quota.reason === "user"
              ? "🚦 You've hit today's chat limit. Come back tomorrow, or reach PY directly on the Contact page!"
              : "🚦 The assistant is taking a breather for today. Please try again tomorrow, or reach PY on the Contact page!",
        },
        { status: 429 },
      );
    }
  } catch (error) {
    // If usage can't be checked, refuse rather than risk unlimited spend.
    console.error("Chat quota check failed:", error);
    return NextResponse.json(
      {
        content:
          "😕 The assistant is unavailable right now. Please try again later.",
      },
      { status: 503 },
    );
  }

  try {
    const response = await client.messages.create({
      model: MODEL,
      max_tokens: MAX_REPLY_TOKENS,
      // Portfolio Q&A doesn't need deep reasoning; low effort keeps replies fast and cheap
      output_config: { effort: "low" },
      // Caches the (large, unchanging) system prompt so repeat requests cost less
      cache_control: { type: "ephemeral" },
      system: await getSystemPrompt(),
      messages,
    });

    if (response.stop_reason === "refusal") {
      return NextResponse.json({
        content: "Sorry, I can't help with that one. Ask me about PY's work!",
      });
    }

    const text = response.content
      .filter((block): block is Anthropic.TextBlock => block.type === "text")
      .map((block) => block.text)
      .join("\n")
      .trim();

    return NextResponse.json({ content: text || "No response." });
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError) {
      return NextResponse.json(
        {
          content: "🚦 Too many requests. Please wait a moment and try again.",
        },
        { status: 429 },
      );
    }
    if (error instanceof Anthropic.AuthenticationError) {
      console.error("Chat API: invalid or missing ANTHROPIC_API_KEY");
    } else if (error instanceof Anthropic.APIError) {
      console.error(`Chat API error ${error.status}:`, error.message);
    } else {
      console.error("Chat API error:", error);
    }
    return NextResponse.json(
      { content: "😕 Oops, something went wrong. Please try again." },
      { status: 500 },
    );
  }
}
