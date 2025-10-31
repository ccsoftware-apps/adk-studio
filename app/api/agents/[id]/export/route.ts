import { NextRequest, NextResponse } from "next/server";
import { storage } from "../../../../../lib/storage";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const agent = await storage.getAgent(params.id);
    if (!agent) {
      return NextResponse.json({ error: "Agent not found" }, { status: 404 });
    }

    const exportData = {
      version: "1.0",
      type: "agent" as const,
      data: agent,
      exportedAt: new Date().toISOString(),
    };

    return NextResponse.json(exportData);
  } catch (error) {
    console.error("Agent export error:", error);
    return NextResponse.json(
      { error: "Failed to export agent" },
      { status: 500 }
    );
  }
}