import { NextRequest, NextResponse } from "next/server";
import { storage } from "../../../../lib/storage";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { data } = body;

    if (!data || !data.name || !data.type) {
      return NextResponse.json(
        { error: "Invalid workflow data" },
        { status: 400 }
      );
    }

    // Remove id and timestamps to create new entity
    const { id, createdAt, updatedAt, ...workflowData } = data;

    const newWorkflow = await storage.createWorkflow(workflowData);
    return NextResponse.json(newWorkflow);
  } catch (error) {
    console.error("Workflow import error:", error);
    return NextResponse.json(
      { error: "Failed to import workflow" },
      { status: 500 }
    );
  }
}