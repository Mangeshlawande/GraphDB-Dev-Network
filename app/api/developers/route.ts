// app/api/developers/route.ts
// GET /api/developers — list all developers, or filter with ?q=term

import { NextRequest, NextResponse } from "next/server";
import { listDevelopers, searchDevelopers } from "@/lib/queries";
import { DeveloperListItem, ApiError } from "@/lib/types";

export async function GET(
  request: NextRequest
): Promise<NextResponse<DeveloperListItem[] | ApiError>> {
  try {
    const term = request.nextUrl.searchParams.get("q")?.trim();
    const developers = term ? await searchDevelopers(term) : await listDevelopers();
    return NextResponse.json(developers, { status: 200 });
  } catch (error) {
    console.error("[GET /api/developers]", error);
    return NextResponse.json(
      {
        error: "Unable to load developers.",
        detail: error instanceof Error ? error.message : undefined,
      },
      { status: 503 }
    );
  }
}
