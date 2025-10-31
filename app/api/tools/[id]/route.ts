import { NextRequest, NextResponse } from 'next/server';
import { storage } from '../../../../lib/storage';
import { insertCustomToolSchema } from '../../../../shared/schema';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const tool = await storage.getCustomTool(params.id);
    if (!tool) {
      return NextResponse.json({ error: "Tool not found" }, { status: 404 });
    }
    return NextResponse.json(tool);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch tool" }, { status: 500 });
  }
}

// Note: Custom tools don't support updates in the current storage interface

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const deleted = await storage.deleteCustomTool(params.id);
    if (!deleted) {
      return NextResponse.json({ error: "Tool not found" }, { status: 404 });
    }
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete tool" }, { status: 500 });
  }
}