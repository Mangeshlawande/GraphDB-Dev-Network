// app/api/recommendations/route.ts
// GET /api/recommendations?id=<developerId> — developers who share the
// most skills with the given developer.

import { NextRequest, NextResponse } from "next/server";
import { getRecommendations } from "@/lib/queries";
import { Recommendation, ApiError } from "@/lib/types";

export async function GET(
  request: NextRequest
): Promise<NextResponse<Recommendation[] | ApiError>> {
  const id = request.nextUrl.searchParams.get("id")?.trim();

  if (!id) {
    return NextResponse.json(
      { error: "A developer id query parameter (?id=) is required." },
      { status: 400 }
    );
  }

  try {
    const recommendations = await getRecommendations(id);
    return NextResponse.json(recommendations, { status: 200 });
  } catch (error) {
    console.error(`[GET /api/recommendations]`, error);
    return NextResponse.json(
      {
        error: "Unable to load recommendations.",
        detail: error instanceof Error ? error.message : undefined,
      },
      { status: 503 }
    );
  }
}
