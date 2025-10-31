import { NextRequest, NextResponse } from 'next/server';
import { storage } from '../../../lib/storage';
import { insertCustomToolSchema } from '../../../shared/schema';

export async function GET() {
  try {
    const tools = await storage.getAllCustomTools();
    return NextResponse.json(tools);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch tools" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = insertCustomToolSchema.parse(body);
    const tool = await storage.createCustomTool(validatedData);
    return NextResponse.json(tool, { status: 201 });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    } else {
      return NextResponse.json({ error: "Invalid tool data" }, { status: 400 });
    }
  }
}