import { spawn } from "child_process";
import { storage } from "./storage";
import type {
  Workflow,
  Agent,
  WorkflowNode,
  WorkflowEdge,
  NodeExecutionResult,
  WorkflowExecutionResponse,
  ExecutionContext,
} from "@shared/schema";

/**
 * Validates a workflow graph structure
 * Ensures single start/end nodes and all agent nodes are reachable
 */
function validateWorkflow(workflow: Workflow): { valid: boolean; error?: string } {
  const nodes = workflow.nodes || [];
  const edges = workflow.edges || [];

  // Check for exactly one start node
  const startNodes = nodes.filter((n) => n.type === "start");
  if (startNodes.length === 0) {
    return { valid: false, error: "Workflow must have exactly one start node" };
  }
  if (startNodes.length > 1) {
    return { valid: false, error: "Workflow cannot have multiple start nodes" };
  }

  // Check for exactly one end node
  const endNodes = nodes.filter((n) => n.type === "end");
  if (endNodes.length === 0) {
    return { valid: false, error: "Workflow must have exactly one end node" };
  }
  if (endNodes.length > 1) {
    return { valid: false, error: "Workflow cannot have multiple end nodes" };
  }

  // Check that all agent nodes have agentId
  const agentNodes = nodes.filter((n) => n.type === "agent");
  for (const node of agentNodes) {
    if (!node.data.agentId) {
      return { valid: false, error: `Agent node "${node.data.label}" is missing agentId` };
    }
  }

  // Build adjacency map to check reachability
  const adjacency = new Map<string, string[]>();
  for (const edge of edges) {
    if (!adjacency.has(edge.source)) {
      adjacency.set(edge.source, []);
    }
    adjacency.get(edge.source)!.push(edge.target);
  }

  // Check all nodes are reachable from start
  const visited = new Set<string>();
  const queue = [startNodes[0].id];
  
  while (queue.length > 0) {
    const current = queue.shift()!;
    if (visited.has(current)) continue;
    visited.add(current);
    
    const neighbors = adjacency.get(current) || [];
    queue.push(...neighbors);
  }

  // Ensure all nodes are visited
  for (const node of nodes) {
    if (!visited.has(node.id)) {
      return { valid: false, error: `Node "${node.data.label}" is not reachable from start` };
    }
  }

  return { valid: true };
}

/**
 * Computes execution order using topological sort (for sequential workflows)
 * Returns execution order or throws error if cycle detected
 */
function computeExecutionOrder(nodes: WorkflowNode[], edges: WorkflowEdge[]): WorkflowNode[] {
  // Build adjacency map
  const adjacency = new Map<string, string[]>();
  const inDegree = new Map<string, number>();

  // Initialize
  for (const node of nodes) {
    adjacency.set(node.id, []);
    inDegree.set(node.id, 0);
  }

  // Build graph
  for (const edge of edges) {
    adjacency.get(edge.source)!.push(edge.target);
    inDegree.set(edge.target, (inDegree.get(edge.target) || 0) + 1);
  }

  // Topological sort using Kahn's algorithm
  const queue: WorkflowNode[] = [];
  const result: WorkflowNode[] = [];

  // Start with nodes that have no incoming edges
  for (const node of nodes) {
    if (inDegree.get(node.id) === 0) {
      queue.push(node);
    }
  }

  while (queue.length > 0) {
    const node = queue.shift()!;
    result.push(node);

    const neighbors = adjacency.get(node.id) || [];
    for (const neighborId of neighbors) {
      inDegree.set(neighborId, inDegree.get(neighborId)! - 1);
      if (inDegree.get(neighborId) === 0) {
        const neighborNode = nodes.find((n) => n.id === neighborId);
        if (neighborNode) {
          queue.push(neighborNode);
        }
      }
    }
  }

  // Cycle detection: if result doesn't include all nodes, there's a cycle
  if (result.length !== nodes.length) {
    const missingNodes = nodes.filter((n) => !result.find((r) => r.id === n.id));
    const missingNodeNames = missingNodes.map((n) => n.data.label).join(", ");
    throw new Error(
      `Workflow contains cycles. The following nodes are unreachable: ${missingNodeNames}`
    );
  }

  return result;
}

/**
 * Executes a single agent node using Python ADK executor
 */
async function executeAgentNode(
  agent: Agent,
  message: string,
  conversationHistory: Array<{ role: "user" | "assistant"; content: string }>
): Promise<{ response: string; executionTime: number; error?: string }> {
  return new Promise((resolve) => {
    const startTime = Date.now();

    // Call Python executor
    const python = spawn("python3", [
      "server/adk_executor.py",
      JSON.stringify({
        type: agent.type,
        model: agent.model,
        instruction: agent.instruction,
        tools: agent.tools,
        name: agent.name,
        description: agent.description,
      }),
      message,
      JSON.stringify(conversationHistory),
    ]);

    let stdout = "";
    let stderr = "";

    python.stdout.on("data", (data) => {
      stdout += data.toString();
    });

    python.stderr.on("data", (data) => {
      stderr += data.toString();
    });

    python.on("close", (code) => {
      const executionTime = Date.now() - startTime;

      if (code !== 0) {
        resolve({
          response: `Error executing agent: ${stderr || "Process failed"}`,
          executionTime,
          error: stderr || "Process failed",
        });
        return;
      }

      try {
        const result = JSON.parse(stdout);
        resolve({
          response: result.response || result.error || "No response",
          executionTime: result.executionTime || executionTime,
          error: result.error,
        });
      } catch (parseError) {
        resolve({
          response: `Error parsing response: ${stdout.substring(0, 200)}`,
          executionTime,
          error: "Parse error",
        });
      }
    });
  });
}

/**
 * Executes a workflow from start to finish
 */
export async function executeWorkflow(
  workflowId: string,
  message: string,
  conversationHistory: Array<{ role: "user" | "assistant"; content: string }> = []
): Promise<WorkflowExecutionResponse> {
  const startTime = Date.now();
  const nodeResults: NodeExecutionResult[] = [];

  try {
    // Load workflow
    const workflow = await storage.getWorkflow(workflowId);
    if (!workflow) {
      return {
        workflowId,
        workflowName: "Unknown",
        status: "error",
        finalOutput: "Workflow not found",
        nodeResults: [],
        totalExecutionTime: Date.now() - startTime,
        error: "Workflow not found",
      };
    }

    // Validate workflow structure
    const validation = validateWorkflow(workflow);
    if (!validation.valid) {
      return {
        workflowId,
        workflowName: workflow.name,
        status: "error",
        finalOutput: `Workflow validation failed: ${validation.error}`,
        nodeResults: [],
        totalExecutionTime: Date.now() - startTime,
        error: validation.error,
      };
    }

    // Compute execution order (with cycle detection)
    let executionOrder: WorkflowNode[];
    try {
      executionOrder = computeExecutionOrder(workflow.nodes || [], workflow.edges || []);
    } catch (error) {
      // Cycle detected - return detailed error with workflow context
      return {
        workflowId,
        workflowName: workflow.name,
        status: "error",
        finalOutput: error instanceof Error ? error.message : String(error),
        nodeResults: [],
        totalExecutionTime: Date.now() - startTime,
        error: error instanceof Error ? error.message : String(error),
      };
    }

    // Initialize execution context
    const context: ExecutionContext = {
      workflowId,
      currentMessage: message,
      conversationHistory: [...conversationHistory],
      nodeResults: new Map(),
      agentCache: new Map(),
    };

    // Execute nodes in order
    for (const node of executionOrder) {
      const nodeStartTime = Date.now();
      const result: NodeExecutionResult = {
        nodeId: node.id,
        nodeName: node.data.label,
        nodeType: node.type,
        agentId: node.data.agentId,
        agentName: node.data.agentName,
        status: "success",
        timestamp: new Date().toISOString(),
      };

      try {
        if (node.type === "start") {
          // Start node just passes the initial message
          result.input = message;
          result.output = message;
          result.executionTime = Date.now() - nodeStartTime;
          context.currentMessage = message;
        } else if (node.type === "end") {
          // End node aggregates all results
          result.input = context.currentMessage;
          result.output = context.currentMessage;
          result.executionTime = Date.now() - nodeStartTime;
        } else if (node.type === "agent") {
          // Execute agent node
          const agentId = node.data.agentId!;
          
          // Load agent (with caching)
          let agent = context.agentCache.get(agentId);
          if (!agent) {
            agent = await storage.getAgent(agentId);
            if (!agent) {
              throw new Error(`Agent ${agentId} not found`);
            }
            context.agentCache.set(agentId, agent);
          }

          result.input = context.currentMessage;
          
          // Execute agent
          const execution = await executeAgentNode(
            agent,
            context.currentMessage,
            context.conversationHistory
          );

          if (execution.error) {
            result.status = "error";
            result.error = execution.error;
            result.output = execution.response;
          } else {
            result.output = execution.response;
            // Update context for next agent
            context.currentMessage = execution.response;
            context.conversationHistory.push({
              role: "assistant",
              content: execution.response,
            });
          }

          result.executionTime = execution.executionTime;
        }

        nodeResults.push(result);
        context.nodeResults.set(node.id, result);
      } catch (error) {
        result.status = "error";
        result.error = error instanceof Error ? error.message : String(error);
        result.executionTime = Date.now() - nodeStartTime;
        nodeResults.push(result);
        
        // Stop execution on error
        break;
      }
    }

    // Mark any unexecuted nodes as skipped
    const executedNodeIds = new Set(nodeResults.map(r => r.nodeId));
    for (const node of executionOrder) {
      if (!executedNodeIds.has(node.id)) {
        nodeResults.push({
          nodeId: node.id,
          nodeName: node.data.label,
          nodeType: node.type,
          agentId: node.data.agentId,
          agentName: node.data.agentName,
          status: "skipped",
          timestamp: new Date().toISOString(),
        });
      }
    }

    // Determine overall status
    const hasErrors = nodeResults.some((r) => r.status === "error");
    const hasSkipped = nodeResults.some((r) => r.status === "skipped");
    const endNodeExecuted = nodeResults.some((r) => r.nodeType === "end" && r.status === "success");
    
    // Success only if end node executed successfully with no errors or skipped nodes
    const status = hasErrors ? "error" : (endNodeExecuted && !hasSkipped) ? "success" : "partial";

    // Get final output from end node result (only if it executed successfully)
    const endNode = nodeResults.find(r => r.nodeType === "end" && r.status === "success");
    const finalOutput = endNode?.output || nodeResults[nodeResults.length - 1]?.output || context.currentMessage;

    return {
      workflowId,
      workflowName: workflow.name,
      status,
      finalOutput,
      nodeResults,
      totalExecutionTime: Date.now() - startTime,
      error: hasErrors ? "One or more nodes failed" : undefined,
    };
  } catch (error) {
    return {
      workflowId,
      workflowName: "Unknown",
      status: "error",
      finalOutput: "Execution failed",
      nodeResults,
      totalExecutionTime: Date.now() - startTime,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}
