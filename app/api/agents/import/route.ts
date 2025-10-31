import { NextRequest, NextResponse } from "next/server";
import { storage } from "../../../../lib/storage";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { data } = body;

    if (!data || !data.name || !data.type) {
      return NextResponse.json(
        { error: "Invalid agent data" },
        { status: 400 }
      );
    }

    // Remove id and timestamps to create new entity
    const { id, createdAt, updatedAt, ...agentData } = data;

    const newAgent = await storage.createAgent(agentData);
    return NextResponse.json(newAgent);
  } catch (error) {
    console.error("Agent import error:", error);
    return NextResponse.json(
      { error: "Failed to import agent" },
      { status: 500 }
    );
  }
}