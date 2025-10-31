import { NextRequest, NextResponse } from "next/server";
import { storage } from "../../../../../lib/storage";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const workflow = await storage.getWorkflow(params.id);
    if (!workflow) {
      return NextResponse.json({ error: "Workflow not found" }, { status: 404 });
    }

    const exportData = {
      version: "1.0",
      type: "workflow" as const,
      data: workflow,
      exportedAt: new Date().toISOString(),
    };

    return NextResponse.json(exportData);
  } catch (error) {
    console.error("Workflow export error:", error);
    return NextResponse.json(
      { error: "Failed to export workflow" },
      { status: 500 }
    );
  }
}