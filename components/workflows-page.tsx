import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { WorkflowBuilder } from "@/components/workflow-builder";
import { Workflow, GitBranch, Repeat, Layers, Plus, ArrowLeft, Trash2, Play, CheckCircle, XCircle, Clock, Download, Upload } from "lucide-react";
import type { Workflow as WorkflowType, Agent, AgentType, WorkflowNode, WorkflowEdge, WorkflowExecutionResponse, NodeExecutionResult } from "@shared/schema";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

const workflowTypes = [
  {
    id: "sequential",
    name: "Sequential Workflow",
    description: "Execute agents in a predefined sequence, one after another",
    icon: GitBranch,
    color: "bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/20",
    features: ["Deterministic flow", "Step-by-step execution", "Clear dependencies"],
  },
  {
    id: "parallel",
    name: "Parallel Workflow",
    description: "Run multiple agents simultaneously for faster processing",
    icon: Layers,
    color: "bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/20",
    features: ["Concurrent execution", "Independent tasks", "Time efficient"],
  },
  {
    id: "loop",
    name: "Loop Workflow",
    description: "Repeat agent execution until a condition is met",
    icon: Repeat,
    color: "bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/20",
    features: ["Iterative processing", "Conditional termination", "State management"],
  },
];

const createWorkflowSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  type: z.enum(["llm", "sequential", "parallel", "loop", "custom"]),
});

type CreateWorkflowForm = z.infer<typeof createWorkflowSchema>;

export default function WorkflowsPage() {
  const { toast } = useToast();
  const [view, setView] = useState<"list" | "builder">("list");
  const [selectedWorkflow, setSelectedWorkflow] = useState<WorkflowType | null>(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showExecuteDialog, setShowExecuteDialog] = useState(false);
  const [executionMessage, setExecutionMessage] = useState("");
  const [executionResult, setExecutionResult] = useState<WorkflowExecutionResponse | null>(null);
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);

  // Fetch workflows
  const { data: workflows = [], isLoading: loadingWorkflows } = useQuery<WorkflowType[]>({
    queryKey: ["/api/workflows"],
  });

  // Fetch agents
  const { data: agents = [] } = useQuery<Agent[]>({
    queryKey: ["/api/agents"],
  });

  // Create workflow mutation
  const createWorkflowMutation = useMutation({
    mutationFn: async (data: CreateWorkflowForm) => {
      const response = await apiRequest("POST", "/api/workflows", {
        ...data,
        nodes: [],
        edges: [],
        config: {},
      });
      return await response.json() as WorkflowType;
    },
    onSuccess: (workflow: WorkflowType) => {
      queryClient.invalidateQueries({ queryKey: ["/api/workflows"] });
      setShowCreateDialog(false);
      setSelectedWorkflow(workflow);
      setView("builder");
      toast({
        title: "Workflow created",
        description: "You can now start building your workflow",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create workflow",
        variant: "destructive",
      });
    },
  });

  // Update workflow mutation
  const updateWorkflowMutation = useMutation({
    mutationFn: async ({ id, nodes, edges }: { id: string; nodes: WorkflowNode[]; edges: WorkflowEdge[] }) => {
      const response = await apiRequest("PATCH", `/api/workflows/${id}`, { nodes, edges });
      return await response.json() as WorkflowType;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/workflows"] });
      toast({
        title: "Workflow saved",
        description: "Your changes have been saved successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save workflow",
        variant: "destructive",
      });
    },
  });

  // Delete workflow mutation
  const deleteWorkflowMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/workflows/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/workflows"] });
      setView("list");
      setSelectedWorkflow(null);
      toast({
        title: "Workflow deleted",
        description: "The workflow has been removed",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete workflow",
        variant: "destructive",
      });
    },
  });

  // Execute workflow mutation
  const executeWorkflowMutation = useMutation({
    mutationFn: async ({ id, message }: { id: string; message: string }) => {
      const response = await apiRequest("POST", `/api/workflows/${id}/execute`, {
        message,
        conversationHistory: [],
      });
      return await response.json() as WorkflowExecutionResponse;
    },
    onSuccess: (result: WorkflowExecutionResponse) => {
      setExecutionResult(result);
      if (result.status === "success") {
        toast({
          title: "Workflow executed successfully",
          description: `Completed ${result.nodeResults.length} nodes in ${(result.totalExecutionTime / 1000).toFixed(2)}s`,
        });
      } else if (result.status === "error") {
        toast({
          title: "Workflow execution failed",
          description: result.error || "Unknown error",
          variant: "destructive",
        });
      }
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to execute workflow",
        variant: "destructive",
      });
    },
  });

  // Import workflow mutation
  const importWorkflowMutation = useMutation({
    mutationFn: async (fileContent: string) => {
      const parsed = JSON.parse(fileContent);
      return apiRequest("POST", "/api/workflows/import", parsed);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/workflows"] });
      toast({
        title: "Success",
        description: "Workflow imported successfully",
      });
      setShowImportDialog(false);
      setImportFile(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to import workflow",
        variant: "destructive",
      });
    },
  });

  const form = useForm<CreateWorkflowForm>({
    resolver: zodResolver(createWorkflowSchema),
    defaultValues: {
      name: "",
      description: "",
      type: "sequential",
    },
  });

  const onSubmit = (data: CreateWorkflowForm) => {
    createWorkflowMutation.mutate(data);
  };

  const handleSaveWorkflow = (nodes: WorkflowNode[], edges: WorkflowEdge[]) => {
    if (!selectedWorkflow) return;
    updateWorkflowMutation.mutate({
      id: selectedWorkflow.id,
      nodes,
      edges,
    });
  };

  const handleDeleteWorkflow = () => {
    if (!selectedWorkflow) return;
    if (confirm("Are you sure you want to delete this workflow?")) {
      deleteWorkflowMutation.mutate(selectedWorkflow.id);
    }
  };

  const handleExecuteWorkflow = () => {
    setExecutionMessage("");
    setExecutionResult(null);
    setShowExecuteDialog(true);
  };

  const handleStartExecution = () => {
    if (!selectedWorkflow || !executionMessage.trim()) return;
    executeWorkflowMutation.mutate({
      id: selectedWorkflow.id,
      message: executionMessage,
    });
  };

  const handleExportWorkflow = async (workflowId: string, workflowName: string) => {
    try {
      const response = await fetch(`/api/workflows/${workflowId}/export`);
      if (!response.ok) throw new Error("Export failed");
      
      const data = await response.json();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `workflow-${workflowName.toLowerCase().replace(/\s+/g, "-")}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      toast({
        title: "Success",
        description: "Workflow exported successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to export workflow",
        variant: "destructive",
      });
    }
  };

  const handleImportClick = () => {
    setShowImportDialog(true);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setImportFile(file);
    }
  };

  const handleConfirmImport = async () => {
    if (!importFile) return;

    try {
      const fileContent = await importFile.text();
      importWorkflowMutation.mutate(fileContent);
    } catch (error) {
      toast({
        title: "Error",
        description: "Invalid file format",
        variant: "destructive",
      });
    }
  };

  // Builder view
  if (view === "builder" && selectedWorkflow) {
    return (
      <>
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setView("list");
                  setSelectedWorkflow(null);
                }}
                data-testid="button-back"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
              <div>
                <h1 className="text-2xl font-semibold">{selectedWorkflow.name}</h1>
                <p className="text-sm text-muted-foreground">{selectedWorkflow.description}</p>
              </div>
            </div>
            <Badge variant="outline">{selectedWorkflow.type}</Badge>
          </div>
          <div className="flex-1 min-h-0">
            <WorkflowBuilder
              agents={agents}
              onSave={handleSaveWorkflow}
              onDelete={handleDeleteWorkflow}
              onExecute={handleExecuteWorkflow}
              initialWorkflowNodes={selectedWorkflow.nodes || []}
              initialWorkflowEdges={selectedWorkflow.edges || []}
            />
          </div>
        </div>

        {/* Execute Workflow Dialog */}
        <Dialog open={showExecuteDialog} onOpenChange={setShowExecuteDialog}>
          <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto" data-testid="dialog-execute-workflow">
            <DialogHeader>
              <DialogTitle>Execute Workflow</DialogTitle>
              <DialogDescription>
                Test your workflow with a message and see the results from each node
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              {/* Input Message */}
              <div className="space-y-2">
                <Label htmlFor="execution-message">Input Message</Label>
                <Textarea
                  id="execution-message"
                  placeholder="Enter a message to send through your workflow..."
                  value={executionMessage}
                  onChange={(e) => setExecutionMessage(e.target.value)}
                  rows={3}
                  disabled={executeWorkflowMutation.isPending}
                  data-testid="input-execution-message"
                />
              </div>

              {/* Execution Button */}
              {!executionResult && (
                <Button
                  onClick={handleStartExecution}
                  disabled={executeWorkflowMutation.isPending || !executionMessage.trim()}
                  className="w-full"
                  data-testid="button-start-execution"
                >
                  {executeWorkflowMutation.isPending ? (
                    <>
                      <Clock className="h-4 w-4 mr-2 animate-spin" />
                      Executing...
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4 mr-2" />
                      Execute Workflow
                    </>
                  )}
                </Button>
              )}

              {/* Execution Results */}
              {executionResult && (
                <div className="space-y-4">
                  {/* Status Summary */}
                  <Card>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-base">Execution Summary</CardTitle>
                        <Badge
                          variant={executionResult.status === "success" ? "default" : "destructive"}
                          className="gap-1"
                        >
                          {executionResult.status === "success" ? (
                            <CheckCircle className="h-3 w-3" />
                          ) : (
                            <XCircle className="h-3 w-3" />
                          )}
                          {executionResult.status}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <div className="text-sm">
                        <span className="text-muted-foreground">Total Time:</span>{" "}
                        <span className="font-medium">{(executionResult.totalExecutionTime / 1000).toFixed(2)}s</span>
                      </div>
                      <div className="text-sm">
                        <span className="text-muted-foreground">Nodes Executed:</span>{" "}
                        <span className="font-medium">{executionResult.nodeResults.length}</span>
                      </div>
                      {executionResult.error && (
                        <div className="text-sm text-destructive">
                          <span className="font-medium">Error:</span> {executionResult.error}
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {/* Final Output */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Final Output</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="bg-muted p-3 rounded-md text-sm whitespace-pre-wrap">
                        {executionResult.finalOutput}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Node Results */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Node Execution Results</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {executionResult.nodeResults.map((nodeResult, index) => (
                        <Card key={nodeResult.nodeId} className="border">
                          <CardHeader>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-muted-foreground">#{index + 1}</span>
                                <CardTitle className="text-sm">{nodeResult.nodeName}</CardTitle>
                                <Badge variant="outline" className="text-xs">
                                  {nodeResult.nodeType}
                                </Badge>
                              </div>
                              <div className="flex items-center gap-2">
                                {nodeResult.executionTime && (
                                  <span className="text-xs text-muted-foreground">
                                    {(nodeResult.executionTime / 1000).toFixed(2)}s
                                  </span>
                                )}
                                <Badge
                                  variant={nodeResult.status === "success" ? "default" : "destructive"}
                                  className="gap-1"
                                >
                                  {nodeResult.status === "success" ? (
                                    <CheckCircle className="h-3 w-3" />
                                  ) : (
                                    <XCircle className="h-3 w-3" />
                                  )}
                                  {nodeResult.status}
                                </Badge>
                              </div>
                            </div>
                          </CardHeader>
                          <CardContent className="space-y-2">
                            {nodeResult.agentName && (
                              <div className="text-xs text-muted-foreground">
                                Agent: {nodeResult.agentName}
                              </div>
                            )}
                            {nodeResult.input && (
                              <div>
                                <div className="text-xs font-medium text-muted-foreground mb-1">Input:</div>
                                <div className="bg-muted p-2 rounded text-xs">
                                  {nodeResult.input}
                                </div>
                              </div>
                            )}
                            {nodeResult.output && (
                              <div>
                                <div className="text-xs font-medium text-muted-foreground mb-1">Output:</div>
                                <div className="bg-muted p-2 rounded text-xs">
                                  {nodeResult.output}
                                </div>
                              </div>
                            )}
                            {nodeResult.error && (
                              <div className="text-xs text-destructive">
                                <span className="font-medium">Error:</span> {nodeResult.error}
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      ))}
                    </CardContent>
                  </Card>

                  {/* Action Buttons */}
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setExecutionMessage("");
                        setExecutionResult(null);
                      }}
                      className="flex-1"
                      data-testid="button-run-again"
                    >
                      Run Again
                    </Button>
                    <Button
                      onClick={() => setShowExecuteDialog(false)}
                      className="flex-1"
                      data-testid="button-close-results"
                    >
                      Close
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      </>
    );
  }

  // List view
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Workflows</h1>
          <p className="text-muted-foreground mt-1">
            Orchestrate multiple agents in complex patterns
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleImportClick} data-testid="button-import-workflow">
            <Upload className="h-4 w-4 mr-2" />
            Import
          </Button>
          <Button onClick={() => setShowCreateDialog(true)} data-testid="button-create-workflow">
            <Plus className="h-4 w-4 mr-2" />
            Create Workflow
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Workflow Types</CardTitle>
          <CardDescription>
            Choose the execution pattern that fits your use case
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            {workflowTypes.map((workflow) => (
              <Card
                key={workflow.id}
                className="hover-elevate transition-shadow"
                data-testid={`card-${workflow.id}`}
              >
                <CardHeader>
                  <div className="flex items-start gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <workflow.icon className="h-6 w-6" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-base">{workflow.name}</CardTitle>
                      <Badge
                        variant="outline"
                        className={`mt-2 ${workflow.color}`}
                      >
                        {workflow.id}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-muted-foreground">
                    {workflow.description}
                  </p>
                  <div className="space-y-1.5">
                    {workflow.features.map((feature, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-xs text-muted-foreground">
                        <div className="h-1 w-1 rounded-full bg-muted-foreground" />
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Your Workflows</CardTitle>
          <CardDescription>
            Visual workflows for orchestrating multiple agents
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loadingWorkflows ? (
            <div className="text-center py-12 text-muted-foreground">
              <p className="text-sm">Loading workflows...</p>
            </div>
          ) : workflows.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Workflow className="h-16 w-16 mx-auto mb-4 opacity-50" />
              <p className="text-sm">No workflows created yet</p>
              <p className="text-xs mt-1">
                Create a workflow to combine multiple agents into complex systems
              </p>
              <Button
                className="mt-4"
                variant="outline"
                onClick={() => setShowCreateDialog(true)}
                data-testid="button-create-first"
              >
                <Plus className="h-4 w-4 mr-2" />
                Create Your First Workflow
              </Button>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {workflows.map((workflow) => (
                <Card
                  key={workflow.id}
                  className="hover-elevate active-elevate-2 cursor-pointer"
                  onClick={() => {
                    setSelectedWorkflow(workflow);
                    setView("builder");
                  }}
                  data-testid={`workflow-card-${workflow.id}`}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="text-base">{workflow.name}</CardTitle>
                      <Badge variant="outline" className="text-xs">
                        {workflow.type}
                      </Badge>
                    </div>
                    {workflow.description && (
                      <p className="text-sm text-muted-foreground">{workflow.description}</p>
                    )}
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Workflow className="h-3 w-3" />
                          <span>{workflow.nodes?.length || 0} nodes</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <GitBranch className="h-3 w-3" />
                          <span>{workflow.edges?.length || 0} connections</span>
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleExportWorkflow(workflow.id, workflow.name);
                        }}
                        data-testid={`button-export-workflow-${workflow.id}`}
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Export
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create Workflow Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent data-testid="dialog-create-workflow">
          <DialogHeader>
            <DialogTitle>Create New Workflow</DialogTitle>
            <DialogDescription>
              Design a multi-agent workflow with visual node connections
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Workflow Name</FormLabel>
                    <FormControl>
                      <Input placeholder="My Workflow" {...field} data-testid="input-workflow-name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Describe what this workflow does..."
                        {...field}
                        data-testid="input-workflow-description"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Workflow Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-workflow-type">
                          <SelectValue placeholder="Select a type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="sequential">Sequential</SelectItem>
                        <SelectItem value="parallel">Parallel</SelectItem>
                        <SelectItem value="loop">Loop</SelectItem>
                        <SelectItem value="custom">Custom</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Choose the execution pattern for your workflow
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowCreateDialog(false)}
                  data-testid="button-cancel"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={createWorkflowMutation.isPending}
                  data-testid="button-submit"
                >
                  {createWorkflowMutation.isPending ? "Creating..." : "Create Workflow"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Import Workflow Dialog */}
      <Dialog open={showImportDialog} onOpenChange={setShowImportDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Import Workflow</DialogTitle>
            <DialogDescription>
              Upload a JSON file exported from this application to import a workflow.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex flex-col gap-2">
              <label
                htmlFor="workflow-file-upload"
                className="text-sm font-medium"
              >
                Select JSON File
              </label>
              <input
                id="workflow-file-upload"
                type="file"
                accept=".json,application/json"
                onChange={handleFileChange}
                className="block w-full text-sm text-muted-foreground
                  file:mr-4 file:py-2 file:px-4
                  file:rounded-md file:border-0
                  file:text-sm file:font-semibold
                  file:bg-primary file:text-primary-foreground
                  hover:file:bg-primary/90
                  cursor-pointer"
                data-testid="input-import-workflow-file"
              />
              {importFile && (
                <p className="text-sm text-muted-foreground">
                  Selected: {importFile.name}
                </p>
              )}
            </div>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setShowImportDialog(false);
                  setImportFile(null);
                }}
                data-testid="button-cancel-import"
              >
                Cancel
              </Button>
              <Button
                onClick={handleConfirmImport}
                disabled={!importFile || importWorkflowMutation.isPending}
                data-testid="button-confirm-import"
              >
                {importWorkflowMutation.isPending ? "Importing..." : "Import"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
