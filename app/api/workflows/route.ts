import { NextRequest, NextResponse } from 'next/server';
import { storage } from '../../../lib/storage';
import { insertWorkflowSchema } from '../../../shared/schema';

export async function GET() {
  try {
    const workflows = await storage.getAllWorkflows();
    return NextResponse.json(workflows);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch workflows" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = insertWorkflowSchema.parse(body);
    const workflow = await storage.createWorkflow(validatedData);
    return NextResponse.json(workflow, { status: 201 });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    } else {
      return NextResponse.json({ error: "Invalid workflow data" }, { status: 400 });
    }
  }
}