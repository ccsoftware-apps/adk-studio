import { useCallback, useState } from "react";
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  type Node,
  type Edge,
  type Connection,
  type NodeTypes,
  BackgroundVariant,
  Panel,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Bot,
  Play,
  Pause,
  Save,
  Trash2,
  Plus,
  GitBranch,
  Layers,
  Repeat,
} from "lucide-react";
import type { WorkflowNode, WorkflowEdge, Agent, AgentType } from "@shared/schema";

// Custom node component for agent nodes
function AgentNode({ data }: { data: any }) {
  const getAgentIcon = (type?: AgentType) => {
    switch (type) {
      case "sequential":
        return GitBranch;
      case "parallel":
        return Layers;
      case "loop":
        return Repeat;
      default:
        return Bot;
    }
  };

  const Icon = getAgentIcon(data.agentType);

  return (
    <Card className="min-w-[200px] hover-elevate active-elevate-2 border-2" data-testid={`node-${data.label}`}>
      <CardHeader className="p-3 space-y-1">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/10 text-primary">
            <Icon className="h-4 w-4" />
          </div>
          <CardTitle className="text-sm font-medium">{data.label}</CardTitle>
        </div>
        {data.agentType && (
          <Badge variant="outline" className="text-xs w-fit">
            {data.agentType}
          </Badge>
        )}
      </CardHeader>
      {data.agentName && (
        <CardContent className="p-3 pt-0">
          <p className="text-xs text-muted-foreground">{data.agentName}</p>
        </CardContent>
      )}
    </Card>
  );
}

// Custom node component for start/end nodes
function StartEndNode({ data }: { data: any }) {
  const isStart = data.type === "start";
  
  return (
    <div
      className={`px-4 py-2 rounded-full border-2 font-medium text-sm ${
        isStart
          ? "bg-green-500/10 border-green-500/50 text-green-700 dark:text-green-400"
          : "bg-red-500/10 border-red-500/50 text-red-700 dark:text-red-400"
      }`}
      data-testid={`node-${isStart ? "start" : "end"}`}
    >
      {data.label}
    </div>
  );
}

// Define custom node types
const nodeTypes: NodeTypes = {
  agent: AgentNode,
  start: StartEndNode,
  end: StartEndNode,
};

// Initial nodes for a new workflow
const initialNodes: Node[] = [
  {
    id: "start",
    type: "start",
    position: { x: 250, y: 50 },
    data: { label: "Start", type: "start" },
  },
  {
    id: "end",
    type: "end",
    position: { x: 250, y: 400 },
    data: { label: "End", type: "end" },
  },
];

const initialEdges: Edge[] = [];

interface WorkflowBuilderProps {
  agents: Agent[];
  onSave?: (nodes: WorkflowNode[], edges: WorkflowEdge[]) => void;
  onDelete?: () => void;
  onExecute?: () => void;
  initialWorkflowNodes?: WorkflowNode[];
  initialWorkflowEdges?: WorkflowEdge[];
}

export function WorkflowBuilder({
  agents,
  onSave,
  onDelete,
  onExecute,
  initialWorkflowNodes,
  initialWorkflowEdges,
}: WorkflowBuilderProps) {
  const [nodes, setNodes, onNodesChange] = useNodesState(
    initialWorkflowNodes?.map((n) => ({
      id: n.id,
      type: n.type,
      position: n.position,
      data: n.data,
    })) || initialNodes
  );
  const [edges, setEdges, onEdgesChange] = useEdgesState(
    initialWorkflowEdges?.map((e) => ({
      id: e.id,
      source: e.source,
      target: e.target,
      type: e.type,
      label: e.label,
      animated: e.animated,
    })) || initialEdges
  );

  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const [isExecuting, setIsExecuting] = useState(false);

  // Handle new connections
  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge({ ...params, animated: true }, eds)),
    [setEdges]
  );

  // Add agent node to canvas
  const addAgentNode = useCallback(
    (agent: Agent) => {
      const newNode: Node = {
        id: `agent-${Date.now()}`,
        type: "agent",
        position: { x: Math.random() * 400 + 100, y: Math.random() * 300 + 150 },
        data: {
          label: agent.name,
          agentId: agent.id,
          agentName: agent.name,
          agentType: agent.type,
        },
      };
      setNodes((nds) => [...nds, newNode]);
    },
    [setNodes]
  );

  // Save workflow
  const handleSave = useCallback(() => {
    const workflowNodes: WorkflowNode[] = nodes.map((n) => ({
      id: n.id,
      type: n.type as "agent" | "start" | "end",
      position: n.position,
      data: {
        label: (n.data.label as string) || "",
        agentId: n.data.agentId as string | undefined,
        agentName: n.data.agentName as string | undefined,
        agentType: n.data.agentType as AgentType | undefined,
      },
    }));

    const workflowEdges: WorkflowEdge[] = edges.map((e) => ({
      id: e.id,
      source: e.source,
      target: e.target,
      type: e.type as "default" | "smoothstep" | "step" | "straight" | undefined,
      label: typeof e.label === "string" ? e.label : undefined,
      animated: e.animated,
    }));

    onSave?.(workflowNodes, workflowEdges);
  }, [nodes, edges, onSave]);

  // Execute workflow
  const handleExecute = useCallback(() => {
    setIsExecuting(true);
    onExecute?.();
    setTimeout(() => setIsExecuting(false), 1000);
  }, [onExecute]);

  return (
    <div className="flex h-full gap-4">
      {/* Agent Palette Sidebar */}
      <Card className="w-64 flex-shrink-0 overflow-hidden flex flex-col" data-testid="panel-agent-palette">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Agent Palette</CardTitle>
          <p className="text-xs text-muted-foreground">
            Drag agents onto the canvas
          </p>
        </CardHeader>
        <Separator />
        <CardContent className="flex-1 overflow-auto p-3 space-y-2">
          {agents.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Bot className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No agents available</p>
              <p className="text-xs mt-1">Create an agent first</p>
            </div>
          ) : (
            agents.map((agent) => (
              <Card
                key={agent.id}
                className={`hover-elevate active-elevate-2 transition-all cursor-pointer ${
                  selectedAgent?.id === agent.id ? "ring-2 ring-primary" : ""
                }`}
                onClick={() => setSelectedAgent(agent)}
                onDoubleClick={() => addAgentNode(agent)}
                data-testid={`agent-card-${agent.id}`}
              >
                <CardHeader className="p-3">
                  <div className="flex items-center gap-2">
                    <Bot className="h-4 w-4 text-primary" />
                    <CardTitle className="text-sm">{agent.name}</CardTitle>
                  </div>
                  <Badge variant="outline" className="text-xs w-fit mt-1">
                    {agent.type}
                  </Badge>
                </CardHeader>
              </Card>
            ))
          )}
        </CardContent>
        <Separator />
        <div className="p-3">
          <Button
            className="w-full"
            size="sm"
            onClick={() => selectedAgent && addAgentNode(selectedAgent)}
            disabled={!selectedAgent}
            data-testid="button-add-agent"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add to Canvas
          </Button>
        </div>
      </Card>

      {/* React Flow Canvas */}
      <div className="flex-1 border rounded-lg overflow-hidden bg-muted/20" data-testid="canvas-workflow">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          fitView
        >
          <Controls data-testid="controls-zoom" />
          <MiniMap data-testid="minimap-workflow" />
          <Background variant={BackgroundVariant.Dots} gap={12} size={1} />
          
          {/* Top Panel with Actions */}
          <Panel position="top-right" className="flex gap-2" data-testid="panel-actions">
            <Button
              size="sm"
              variant="default"
              onClick={handleSave}
              disabled={nodes.length <= 2}
              data-testid="button-save-workflow"
            >
              <Save className="h-4 w-4 mr-2" />
              Save
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={handleExecute}
              disabled={isExecuting || nodes.length <= 2}
              data-testid="button-execute-workflow"
            >
              {isExecuting ? (
                <>
                  <Pause className="h-4 w-4 mr-2" />
                  Executing...
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 mr-2" />
                  Execute
                </>
              )}
            </Button>
            {onDelete && (
              <Button
                size="sm"
                variant="outline"
                onClick={onDelete}
                data-testid="button-delete-workflow"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </Button>
            )}
          </Panel>

          {/* Bottom Panel with Info */}
          <Panel position="bottom-left" className="bg-background/80 backdrop-blur-sm px-3 py-2 rounded-md border" data-testid="panel-info">
            <div className="text-xs space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">Nodes:</span>
                <Badge variant="secondary" className="text-xs">{nodes.length}</Badge>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">Connections:</span>
                <Badge variant="secondary" className="text-xs">{edges.length}</Badge>
              </div>
            </div>
          </Panel>
        </ReactFlow>
      </div>
    </div>
  );
}
