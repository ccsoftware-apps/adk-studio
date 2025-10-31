import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, Settings, Plus, Code, Trash2, Download, Upload } from "lucide-react";
import * as LucideIcons from "lucide-react";
import { builtInTools, toolCategoryLabels } from "@shared/builtin-tools";
import { CustomToolCreator } from "@/components/custom-tool-creator";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { CustomTool } from "@shared/schema";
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

export default function ToolsPage() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [creatorOpen, setCreatorOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [toolToDelete, setToolToDelete] = useState<string | null>(null);
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);

  const { data: customTools = [] } = useQuery<CustomTool[]>({
    queryKey: ['/api/tools']
  });

  const deleteToolMutation = useMutation({
    mutationFn: async (toolId: string) => {
      await apiRequest('DELETE', `/api/tools/${toolId}`);
      return null;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tools'] });
      toast({
        title: "Tool deleted",
        description: "The custom tool has been deleted.",
      });
      setDeleteDialogOpen(false);
      setToolToDelete(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Error deleting tool",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const importToolMutation = useMutation({
    mutationFn: async (fileContent: string) => {
      const parsed = JSON.parse(fileContent);
      return apiRequest("POST", "/api/custom-tools/import", parsed);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tools"] });
      toast({
        title: "Success",
        description: "Custom tool imported successfully",
      });
      setShowImportDialog(false);
      setImportFile(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to import tool",
        variant: "destructive",
      });
    },
  });

  const handleDeleteClick = (toolId: string) => {
    setToolToDelete(toolId);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (toolToDelete) {
      deleteToolMutation.mutate(toolToDelete);
    }
  };

  const handleExportTool = async (toolId: string, toolName: string) => {
    try {
      const response = await fetch(`/api/custom-tools/${toolId}/export`);
      if (!response.ok) throw new Error("Export failed");
      
      const data = await response.json();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `tool-${toolName.toLowerCase().replace(/\s+/g, "-")}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      toast({
        title: "Success",
        description: "Custom tool exported successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to export tool",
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
      importToolMutation.mutate(fileContent);
    } catch (error) {
      toast({
        title: "Error",
        description: "Invalid file format",
        variant: "destructive",
      });
    }
  };

  const allTools = [
    ...builtInTools.map(t => ({ ...t, isCustom: false })),
    ...customTools.map(t => ({
      id: t.id,
      displayName: t.name,
      description: t.description,
      category: t.category,
      icon: "Code",
      requiresConfig: false,
      isCustom: true
    }))
  ];

  const filteredTools = allTools.filter((tool) => {
    const matchesSearch = tool.displayName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tool.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "all" || tool.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const getIcon = (iconName: string) => {
    const Icon = (LucideIcons as any)[iconName];
    return Icon ? <Icon className="h-6 w-6" /> : <LucideIcons.Wrench className="h-6 w-6" />;
  };

  const categories = ["all", ...Array.from(new Set(allTools.map((t) => t.category)))];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">Tool Library</h1>
        <p className="text-muted-foreground mt-1">
          Browse available tools for your AI agents
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <CardTitle>Available Tools</CardTitle>
                <CardDescription>
                  Pre-built integrations and custom tools for your AI agents
                </CardDescription>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={handleImportClick}
                  data-testid="button-import-tool"
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Import Tool
                </Button>
                <Button
                  onClick={() => setCreatorOpen(true)}
                  data-testid="button-create-tool"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Create Custom Tool
                </Button>
              </div>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search tools..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
                data-testid="input-search"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
            <TabsList className="w-full justify-start overflow-x-auto">
              {categories.map((category) => (
                <TabsTrigger
                  key={category}
                  value={category}
                  className="capitalize"
                  data-testid={`tab-${category}`}
                >
                  {category === "all" ? "All Tools" : toolCategoryLabels[category] || category}
                </TabsTrigger>
              ))}
            </TabsList>

            <div className="grid gap-4 mt-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredTools.map((tool) => (
                <Card
                  key={tool.id}
                  className="hover-elevate transition-shadow"
                  data-testid={`card-${tool.id}`}
                >
                  <CardHeader>
                    <div className="flex items-start gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        {getIcon(tool.icon)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <CardTitle className="text-base">{tool.displayName}</CardTitle>
                          {tool.isCustom && (
                            <div className="flex gap-1 shrink-0">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6"
                                onClick={() => handleExportTool(tool.id, tool.displayName)}
                                data-testid={`button-export-${tool.id}`}
                                title="Export tool"
                              >
                                <Download className="h-3 w-3" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6"
                                onClick={() => handleDeleteClick(tool.id)}
                                data-testid={`button-delete-${tool.id}`}
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                          )}
                        </div>
                        <div className="flex gap-2 mt-1 flex-wrap">
                          <Badge
                            variant="outline"
                            className="text-xs capitalize"
                            data-testid={`badge-${tool.id}`}
                          >
                            {toolCategoryLabels[tool.category] || tool.category}
                          </Badge>
                          {tool.isCustom && (
                            <Badge variant="secondary" className="text-xs">
                              <Code className="h-3 w-3 mr-1" />
                              Custom
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-sm">
                      {tool.description}
                    </CardDescription>
                    {tool.requiresConfig && (
                      <Badge variant="secondary" className="mt-3 text-xs">
                        <Settings className="h-3 w-3 mr-1" />
                        Requires Configuration
                      </Badge>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>

            {filteredTools.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                <p className="text-sm">No tools found</p>
                <p className="text-xs mt-1">Try a different search or category</p>
              </div>
            )}
          </Tabs>
        </CardContent>
      </Card>

      <CustomToolCreator open={creatorOpen} onOpenChange={setCreatorOpen} />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Custom Tool</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this custom tool? This action cannot be undone.
              Agents using this tool may stop working correctly.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-destructive text-destructive-foreground hover-elevate"
              data-testid="button-confirm-delete"
            >
              Delete Tool
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={showImportDialog} onOpenChange={setShowImportDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Import Custom Tool</DialogTitle>
            <DialogDescription>
              Upload a JSON file exported from this application to import a custom tool.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex flex-col gap-2">
              <label
                htmlFor="tool-file-upload"
                className="text-sm font-medium"
              >
                Select JSON File
              </label>
              <input
                id="tool-file-upload"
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
                data-testid="input-import-tool-file"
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
                disabled={!importFile || importToolMutation.isPending}
                data-testid="button-confirm-import"
              >
                {importToolMutation.isPending ? "Importing..." : "Import"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
