import { NextRequest, NextResponse } from "next/server";
import { storage } from "../../../../lib/storage";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { data } = body;

    if (!data || !data.name || !data.description) {
      return NextResponse.json(
        { error: "Invalid custom tool data" },
        { status: 400 }
      );
    }

    // Remove id and timestamps to create new entity
    const { id, createdAt, updatedAt, ...toolData } = data;

    const newTool = await storage.createCustomTool(toolData);
    return NextResponse.json(newTool);
  } catch (error) {
    console.error("Custom tool import error:", error);
    return NextResponse.json(
      { error: "Failed to import custom tool" },
      { status: 500 }
    );
  }
}