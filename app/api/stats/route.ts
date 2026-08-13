// app/api/stats/route.ts
// GET /api/stats — dashboard summary counts

import { NextResponse } from "next/server";
import { getStats } from "@/lib/queries";
import { DashboardStats, ApiError } from "@/lib/types";

export async function GET(): Promise<NextResponse<DashboardStats | ApiError>> {
  try {
    const stats = await getStats();
    return NextResponse.json(stats, { status: 200 });
  } catch (error) {
    console.error("[GET /api/stats]", error);
    return NextResponse.json(
      {
        error: "Unable to load dashboard statistics.",
        detail: error instanceof Error ? error.message : undefined,
      },
      { status: 503 }
    );
  }
}
