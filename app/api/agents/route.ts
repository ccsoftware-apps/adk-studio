import { NextRequest, NextResponse } from 'next/server';
import { storage } from '../../../lib/storage';
import { insertAgentSchema } from '../../../shared/schema';

export async function GET() {
  try {
    const agents = await storage.getAllAgents();
    return NextResponse.json(agents);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch agents" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = insertAgentSchema.parse(body);
    const agent = await storage.createAgent(validatedData);
    return NextResponse.json(agent, { status: 201 });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    } else {
      return NextResponse.json({ error: "Invalid agent data" }, { status: 400 });
    }
  }
}