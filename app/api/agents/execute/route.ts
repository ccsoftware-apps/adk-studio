import { NextRequest, NextResponse } from 'next/server';
import { spawn } from 'child_process';
import { storage } from '../../../../lib/storage';
import type { AgentExecutionRequest, AgentExecutionResponse } from '../../../../shared/schema';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as AgentExecutionRequest;
    const { agentId, message, conversationHistory } = body;

    const agent = await storage.getAgent(agentId);
    if (!agent) {
      return NextResponse.json({ error: "Agent not found" }, { status: 404 });
    }

    // Try to execute with real Python ADK integration
    const startTime = Date.now();
    
    // Call Python executor with conversation history
    const python = spawn('python3', [
      'lib/adk_executor.py',
      JSON.stringify({
        type: agent.type,
        model: agent.model,
        instruction: agent.instruction,
        tools: agent.tools,
        name: agent.name,
        description: agent.description,
      }),
      message,
      JSON.stringify(conversationHistory || [])
    ]);

    return new Promise<NextResponse>((resolve) => {
      let stdout = '';
      let stderr = '';

      python.stdout.on('data', (data) => {
        stdout += data.toString();
      });

      python.stderr.on('data', (data) => {
        stderr += data.toString();
      });

      python.on('close', (code) => {
        const executionTime = Date.now() - startTime;

        // Log stderr for debugging, but only treat non-zero exit as failure
        if (stderr) {
          console.log('Python stderr output:', stderr);
        }

        if (code !== 0) {
          console.error('Python process exited with code:', code);
          
          // Fall back to simulated response
          const response: AgentExecutionResponse = {
            response: `⚠️ Execution Error:\n\n${stderr || 'Python process failed'}\n\nFalling back to simulated response from ${agent.name}.\n\nTo enable real Gemini execution:\n1. Ensure google-genai is installed\n2. Configure GOOGLE_API_KEY environment variable with a valid API key from https://aistudio.google.com/apikeys`,
            toolCalls: [],
            executionTime,
            simulated: true,
          };
          
          resolve(NextResponse.json(response));
          return;
        }

        try {
          const result = JSON.parse(stdout);
          
          if (result.error || result.simulated) {
            // Return error or simulated response
            const response: AgentExecutionResponse = {
              response: result.error || result.response || `Simulated response from ${agent.name}: "${message}"`,
              toolCalls: result.toolCalls || [],
              executionTime,
              simulated: true,
            };
            resolve(NextResponse.json(response));
            return;
          }

          // Real ADK response
          const response: AgentExecutionResponse = {
            response: result.response,
            toolCalls: result.toolCalls || [],
            executionTime: result.executionTime || executionTime,
            simulated: false,
          };
          resolve(NextResponse.json(response));
        } catch (parseError) {
          console.error('Failed to parse Python response:', stdout);
          
          // Fallback response
          const response: AgentExecutionResponse = {
            response: `Error parsing agent response. Output: ${stdout.substring(0, 500)}`,
            toolCalls: [],
            executionTime,
            simulated: true,
          };
          resolve(NextResponse.json(response));
        }
      });
    });
  } catch (error) {
    console.error("Agent execution error:", error);
    return NextResponse.json({ error: "Failed to execute agent" }, { status: 500 });
  }
}