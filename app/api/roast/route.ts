import { NextRequest, NextResponse } from "next/server";
import pdfParse from "pdf-parse/lib/pdf-parse.js";
import { auth } from "@/lib/auth/next-auth";
import { getAppUser } from "@/lib/auth/app-user";
import groq from "@/lib/ai/groq";
import { getPrisma } from "@/lib/db/prisma";
import { getSupabase } from "@/lib/db/supabase";

export const runtime = "nodejs";

const MAX_PDF_BYTES = 5 * 1024 * 1024;
const MAX_RESUME_CHARS = 12_000;

function pdfErrorMessage(error: unknown) {
  const message = error instanceof Error ? error.message : "";
  if (/password|encrypted/i.test(message)) {
    return "This PDF is encrypted. Upload a PDF that is not password-protected.";
  }
  return "Could not read the PDF.";
}

function isStringList(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string" && item.trim());
}

function isScore(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 100;
}

function parseRoast(content: string) {
  const trimmed = content.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    throw new Error("Groq did not return the expected JSON.");
  }

  if (!parsed || typeof parsed !== "object") {
    throw new Error("Groq did not return the expected JSON.");
  }

  const roast = parsed as {
    weakPoints?: unknown;
    strengths?: unknown;
    recommendations?: unknown;
    score?: unknown;
    comments?: unknown;
  };

  if (
    !isStringList(roast.weakPoints) ||
    !isStringList(roast.strengths) ||
    !isStringList(roast.recommendations) ||
    roast.recommendations.length !== 3 ||
    !isScore(roast.score) ||
    typeof roast.comments !== "string" ||
    !roast.comments.trim()
  ) {
    throw new Error("Groq did not return the expected JSON.");
  }

  return {
    weakPoints: roast.weakPoints,
    strengths: roast.strengths,
    recommendations: roast.recommendations,
    score: Math.round(roast.score),
    comments: roast.comments.trim(),
  };
}

type StoredFeedback = {
  weakPoints: string[];
  strengths: string[];
  recommendations: string[];
  score: number;
  comments: string;
};

async function currentUserId() {
  const appUser = await getAppUser();
  if (appUser?.email) {
    return appUser.email;
  }

  const session = await auth();
  const userId = session?.user?.email?.trim();
  return userId || null;
}

function feedbackFromRow(value: unknown) {
  if (!value || typeof value !== "object") {
    return null;
  }

  const roast = value as {
    weakPoints?: unknown;
    strengths?: unknown;
    recommendations?: unknown;
    score?: unknown;
    comments?: unknown;
  };

  if (
    !isStringList(roast.weakPoints) ||
    !isStringList(roast.strengths) ||
    !isScore(roast.score) ||
    typeof roast.comments !== "string" ||
    !roast.comments.trim()
  ) {
    return null;
  }

  return {
    comments: roast.comments.trim(),
    score: Math.round(roast.score),
    strengths: roast.strengths,
    weaknesses: roast.weakPoints,
    recommendations: isStringList(roast.recommendations) ? roast.recommendations : [],
  };
}

async function saveRoast(userId: string, resumeText: string, roast: StoredFeedback) {
  if (process.env.DATABASE_URL) {
    try {
      const data = await getPrisma().roast.create({
        data: {
          userId,
          resumeText,
          feedbackJson: roast,
        },
        select: { id: true, createdAt: true },
      });

      return {
        ok: true as const,
        row: { id: String(data.id), createdAt: data.createdAt.toISOString() },
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      const missing = /roasts|does not exist|P2021/i.test(message);
      return {
        ok: false as const,
        error: missing
          ? "The roasts table is missing in Supabase. Create it, then upload again."
          : "Could not save this roast.",
      };
    }
  }

  const { data, error } = await getSupabase()
    .from("roasts")
    .insert({
      user_id: userId,
      resume_text: resumeText,
      feedback_json: roast,
    })
    .select("id, created_at")
    .single();

  if (error || !data) {
    const missing = /could not find the table|schema cache/i.test(error?.message ?? "");
    return {
      ok: false as const,
      error: missing
        ? "The roasts table is missing in Supabase. Create it, then upload again."
        : "Could not save this roast.",
    };
  }

  return {
    ok: true as const,
    row: { id: String(data.id), createdAt: String(data.created_at) },
  };
}

export async function GET() {
  try {
    const userId = await currentUserId();
    if (!userId) {
      return NextResponse.json(
        { success: false, error: "Sign in to see your roasts." },
        { status: 401 },
      );
    }

    if (process.env.DATABASE_URL) {
      let data;
      try {
        data = await getPrisma().roast.findMany({
          where: { userId },
          orderBy: { createdAt: "desc" },
          take: 20,
          select: { id: true, feedbackJson: true, createdAt: true },
        });
      } catch (error) {
        const message = error instanceof Error ? error.message : "";
        const missing = /roasts|does not exist|P2021/i.test(message);
        return NextResponse.json(
          {
            success: false,
            error: missing
              ? "The roasts table is missing in Supabase."
              : "Could not load your roasts.",
          },
          { status: 500 },
        );
      }

      const roasts = data.flatMap((row) => {
        const feedback = feedbackFromRow(row.feedbackJson);
        if (!feedback) {
          return [];
        }
        return [{ id: String(row.id), createdAt: row.createdAt.toISOString(), feedback }];
      });

      return NextResponse.json({ success: true, roasts });
    }

    const { data, error } = await getSupabase()
      .from("roasts")
      .select("id, feedback_json, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(20);

    if (error) {
      const missing = /could not find the table|schema cache/i.test(error.message);
      return NextResponse.json(
        {
          success: false,
          error: missing
            ? "The roasts table is missing in Supabase."
            : "Could not load your roasts.",
        },
        { status: 500 },
      );
    }

    const roasts = (data ?? []).flatMap((row) => {
      const feedback = feedbackFromRow(row.feedback_json);
      if (!feedback) {
        return [];
      }
      return [{ id: String(row.id), createdAt: String(row.created_at), feedback }];
    });

    return NextResponse.json({ success: true, roasts });
  } catch {
    return NextResponse.json(
      { success: false, error: "Could not load your roasts." },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const userId = await currentUserId();
    if (!userId) {
      return NextResponse.json(
        { success: false, error: "Sign in to roast a resume." },
        { status: 401 },
      );
    }

    const formData = await request.formData();
    const file = formData.get("resume");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { success: false, error: "No PDF file uploaded." },
        { status: 400 },
      );
    }

    if (file.size > MAX_PDF_BYTES) {
      return NextResponse.json(
        { success: false, error: "PDF must be 5 MB or smaller." },
        { status: 400 },
      );
    }

    let resumeText = "";
    try {
      const pdfBuffer = Buffer.from(await file.arrayBuffer());
      const data = await pdfParse(pdfBuffer);
      resumeText = data.text.trim();
    } catch (error) {
      return NextResponse.json(
        { success: false, error: pdfErrorMessage(error) },
        { status: 400 },
      );
    }

    if (!resumeText) {
      return NextResponse.json(
        { success: false, error: "No text could be read from this PDF." },
        { status: 400 },
      );
    }

    const excerpt =
      resumeText.length > MAX_RESUME_CHARS
        ? resumeText.slice(0, MAX_RESUME_CHARS)
        : resumeText;

    const completion = await groq.chat.completions.create({
      model: "openai/gpt-oss-120b",
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            "You are a fair resume critic. Be professional and encouraging at the same time.",
        },
        {
          role: "user",
          content: `Resume text:\n${excerpt}`,
        },
        {
          role: "user",
          content:
            "Find 3 weak points and 2 strengths. Score the resume from 0 to 100. Add one short, simple, professional comment on its overall performance. Give 3 recommendations for improvements for the resume.",
        },
        {
          role: "user",
          content:
            'Return only JSON with this shape: {"weakPoints": ["..."], "strengths": ["..."], "recommendations": ["..."], "score": 0, "comments": "..."}. weakPoints must contain 3 strings. strengths must contain 2 strings. recommendations must contain 3 strings. score must be a number from 0 to 100. comments must be one short professional sentence about the overall performance of the resume.',
        },
      ],
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      return NextResponse.json(
        { success: false, error: "Groq did not return the expected JSON." },
        { status: 502 },
      );
    }

    const roast = parseRoast(content);
    const saved = await saveRoast(userId, excerpt, roast);
    if (!saved.ok) {
      return NextResponse.json({ success: true, roast, saveError: saved.error });
    }

    return NextResponse.json({ success: true, roast, saved: saved.row });
  } catch (error) {
    const raw = error instanceof Error ? error.message : "";
    const message =
      raw === "Groq did not return the expected JSON."
        ? raw
        : /rate_limit|too large|tokens per minute/i.test(raw)
          ? "This PDF is too long for the free Groq limit. Try a shorter resume."
          : "Could not roast the resume. Try again.";
    return NextResponse.json({ success: false, error: message }, { status: 502 });
  }
}
