import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Bot, Plus, Clock, Trash2, Copy, Download, Upload } from "lucide-react";
import type { Agent } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";
import { queryClient, apiRequest } from "@/lib/queryClient";

const agentTypeLabels: Record<string, string> = {
  llm: "LLM Agent",
  sequential: "Sequential",
  parallel: "Parallel",
  loop: "Loop",
  custom: "Custom",
};

const agentTypeColors: Record<string, string> = {
  llm: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20",
  sequential: "bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/20",
  parallel: "bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/20",
  loop: "bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/20",
  custom: "bg-gray-500/10 text-gray-700 dark:text-gray-400 border-gray-500/20",
};

export default function AgentsPage() {
  const { toast } = useToast();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [agentToDelete, setAgentToDelete] = useState<Agent | null>(null);
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);

  const { data: agents = [], isLoading } = useQuery<Agent[]>({
    queryKey: ["/api/agents"],
  });

  const deleteMutation = useMutation({
    mutationFn: async (agentId: string) => {
      return apiRequest("DELETE", `/api/agents/${agentId}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/agents"] });
      toast({
        title: "Success",
        description: "Agent deleted successfully",
      });
      setDeleteDialogOpen(false);
      setAgentToDelete(null);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete agent",
        variant: "destructive",
      });
    },
  });

  const importMutation = useMutation({
    mutationFn: async (fileContent: string) => {
      const parsed = JSON.parse(fileContent);
      return apiRequest("POST", "/api/agents/import", parsed);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/agents"] });
      toast({
        title: "Success",
        description: "Agent imported successfully",
      });
      setImportDialogOpen(false);
      setImportFile(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to import agent",
        variant: "destructive",
      });
    },
  });

  const handleDeleteClick = (agent: Agent) => {
    setAgentToDelete(agent);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (agentToDelete) {
      deleteMutation.mutate(agentToDelete.id);
    }
  };

  const handleExport = async (agentId: string) => {
    try {
      const response = await fetch(`/api/agents/${agentId}/export`);
      if (!response.ok) throw new Error("Export failed");
      
      const data = await response.json();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `agent-${data.data.name.toLowerCase().replace(/\s+/g, "-")}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      toast({
        title: "Success",
        description: "Agent exported successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to export agent",
        variant: "destructive",
      });
    }
  };

  const handleImportClick = () => {
    setImportDialogOpen(true);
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
      importMutation.mutate(fileContent);
    } catch (error) {
      toast({
        title: "Error",
        description: "Invalid file format",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto mb-4" />
          <p className="text-sm text-muted-foreground">Loading agents...</p>
        </div>
      </div>
    );
  }

  if (agents.length === 0) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center max-w-md">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted mx-auto mb-6">
            <Bot className="h-10 w-10 text-muted-foreground" />
          </div>
          <h2 className="text-2xl font-semibold mb-2">No agents yet</h2>
          <p className="text-muted-foreground mb-6">
            Create your first AI agent to get started. Choose from LLM agents, workflow agents, or custom implementations.
          </p>
          <Button asChild size="lg" data-testid="button-create-first-agent">
            <Link href="/agent/new">
              <Plus className="h-4 w-4 mr-2" />
              Create Agent
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Agents</h1>
          <p className="text-muted-foreground mt-1">
            Manage and configure your AI agents
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleImportClick} data-testid="button-import-agent">
            <Upload className="h-4 w-4 mr-2" />
            Import
          </Button>
          <Button asChild data-testid="button-create-agent">
            <Link href="/agent/new">
              <Plus className="h-4 w-4 mr-2" />
              Create Agent
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {agents.map((agent) => (
          <Card
            key={agent.id}
            className="hover-elevate transition-shadow"
            data-testid={`card-agent-${agent.id}`}
          >
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <Bot className="h-5 w-5 text-primary shrink-0" />
                  <CardTitle className="text-lg truncate">{agent.name}</CardTitle>
                </div>
                <Badge
                  variant="outline"
                  className={agentTypeColors[agent.type] || agentTypeColors.custom}
                  data-testid={`badge-type-${agent.id}`}
                >
                  {agentTypeLabels[agent.type] || agent.type}
                </Badge>
              </div>
              {agent.description && (
                <CardDescription className="line-clamp-2">
                  {agent.description}
                </CardDescription>
              )}
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {agent.model && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span className="font-medium">Model:</span>
                    <code className="text-xs bg-muted px-1.5 py-0.5 rounded">
                      {agent.model}
                    </code>
                  </div>
                )}
                {agent.tools && agent.tools.length > 0 && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span className="font-medium">Tools:</span>
                    <span data-testid={`text-tool-count-${agent.id}`}>{agent.tools.length} configured</span>
                  </div>
                )}
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  <span>
                    Updated {formatDistanceToNow(new Date(agent.updatedAt), { addSuffix: true })}
                  </span>
                </div>
                <div className="flex gap-2 pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    asChild
                    data-testid={`button-edit-${agent.id}`}
                  >
                    <Link href={`/agent/${agent.id}`}>Edit</Link>
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => handleExport(agent.id)}
                    data-testid={`button-export-${agent.id}`}
                    title="Export agent"
                  >
                    <Download className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8"
                    data-testid={`button-duplicate-${agent.id}`}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8 text-destructive hover:text-destructive"
                    onClick={() => handleDeleteClick(agent)}
                    data-testid={`button-delete-${agent.id}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Agent</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{agentToDelete?.name}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              disabled={deleteMutation.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-delete"
            >
              {deleteMutation.isPending ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={importDialogOpen} onOpenChange={setImportDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Import Agent</DialogTitle>
            <DialogDescription>
              Upload a JSON file exported from this application to import an agent.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex flex-col gap-2">
              <label
                htmlFor="agent-file-upload"
                className="text-sm font-medium"
              >
                Select JSON File
              </label>
              <input
                id="agent-file-upload"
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
                data-testid="input-import-file"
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
                  setImportDialogOpen(false);
                  setImportFile(null);
                }}
                data-testid="button-cancel-import"
              >
                Cancel
              </Button>
              <Button
                onClick={handleConfirmImport}
                disabled={!importFile || importMutation.isPending}
                data-testid="button-confirm-import"
              >
                {importMutation.isPending ? "Importing..." : "Import"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
