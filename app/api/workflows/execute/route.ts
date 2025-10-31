import { NextRequest, NextResponse } from 'next/server';
import { storage } from '../../../../lib/storage';
import { executeWorkflow } from '../../../../lib/workflow-executor';
import type { WorkflowExecutionRequest } from '../../../../shared/schema';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as WorkflowExecutionRequest;
    const { workflowId, message, conversationHistory } = body;

    const workflow = await storage.getWorkflow(workflowId);
    if (!workflow) {
      return NextResponse.json({ error: "Workflow not found" }, { status: 404 });
    }

    const result = await executeWorkflow(workflowId, message, conversationHistory || []);
    return NextResponse.json(result);
  } catch (error) {
    console.error("Workflow execution error:", error);
    return NextResponse.json({ error: "Failed to execute workflow" }, { status: 500 });
  }
}