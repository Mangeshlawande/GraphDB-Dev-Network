// app/api/developer/[id]/route.ts
// GET /api/developer/:id — full graph detail for one developer

import { NextResponse } from "next/server";
import { getDeveloperDetail } from "@/lib/queries";
import { DeveloperDetail, ApiError } from "@/lib/types";
import { NotFoundError } from "@/lib/utils";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(
  _request: Request,
  { params }: RouteParams
): Promise<NextResponse<DeveloperDetail | ApiError>> {
  const { id } = await params;

  if (!id || id.trim().length === 0) {
    return NextResponse.json({ error: "A developer id is required." }, { status: 400 });
  }

  try {
    const detail = await getDeveloperDetail(id);
    return NextResponse.json(detail, { status: 200 });
  } catch (error) {
    if (error instanceof NotFoundError) {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }
    console.error(`[GET /api/developer/${id}]`, error);
    return NextResponse.json(
      {
        error: "Unable to load this developer.",
        detail: error instanceof Error ? error.message : undefined,
      },
      { status: 503 }
    );
  }
}
