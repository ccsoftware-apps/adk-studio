import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import Editor from "@monaco-editor/react";
import { Plus, X } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { CustomTool, InsertCustomTool, ToolParameter } from "@shared/schema";

const DEFAULT_FUNCTION_TEMPLATE = `def custom_function(param1: str, param2: int = 0):
    """
    Custom function description.
    
    Args:
        param1: Description of param1
        param2: Description of param2
        
    Returns:
        Description of return value
    """
    # Your implementation here
    result = f"Processing {param1} with value {param2}"
    return result`;

interface CustomToolCreatorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CustomToolCreator({ open, onOpenChange }: CustomToolCreatorProps) {
  const { toast } = useToast();
  
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<string>("custom");
  const [code, setCode] = useState(DEFAULT_FUNCTION_TEMPLATE);
  const [parameters, setParameters] = useState<ToolParameter[]>([]);
  const [newParamName, setNewParamName] = useState("");
  const [newParamType, setNewParamType] = useState("string");
  const [newParamDescription, setNewParamDescription] = useState("");
  const [newParamRequired, setNewParamRequired] = useState(true);

  const createToolMutation = useMutation({
    mutationFn: async (tool: InsertCustomTool) => {
      const response = await apiRequest('POST', '/api/tools', tool);
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tools'] });
      toast({
        title: "Tool created",
        description: "Your custom tool has been created successfully.",
      });
      handleClose();
    },
    onError: (error: Error) => {
      toast({
        title: "Error creating tool",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleAddParameter = () => {
    if (!newParamName.trim()) {
      toast({
        title: "Parameter name required",
        description: "Please enter a parameter name.",
        variant: "destructive",
      });
      return;
    }

    const newParam: ToolParameter = {
      name: newParamName,
      type: newParamType as ToolParameter['type'],
      description: newParamDescription,
      required: newParamRequired,
    };

    setParameters([...parameters, newParam]);
    setNewParamName("");
    setNewParamType("string");
    setNewParamDescription("");
    setNewParamRequired(true);
  };

  const handleRemoveParameter = (index: number) => {
    setParameters(parameters.filter((_, i) => i !== index));
  };

  const handleCreate = () => {
    if (!name.trim()) {
      toast({
        title: "Tool name required",
        description: "Please enter a tool name.",
        variant: "destructive",
      });
      return;
    }

    if (!code.trim()) {
      toast({
        title: "Code required",
        description: "Please enter the tool implementation code.",
        variant: "destructive",
      });
      return;
    }

    createToolMutation.mutate({
      name,
      description: description || `Custom tool: ${name}`,
      category: category as CustomTool['category'],
      code,
      parameters,
    });
  };

  const handleClose = () => {
    setName("");
    setDescription("");
    setCategory("custom");
    setCode(DEFAULT_FUNCTION_TEMPLATE);
    setParameters([]);
    setNewParamName("");
    setNewParamType("string");
    setNewParamDescription("");
    setNewParamRequired(true);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>Create Custom Tool</DialogTitle>
          <DialogDescription>
            Define a custom Python function that can be used as a tool by your agents
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto space-y-6 pr-2">
          {/* Basic Info */}
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="tool-name">Tool Name</Label>
              <Input
                id="tool-name"
                placeholder="my_custom_tool"
                value={name}
                onChange={(e) => setName(e.target.value)}
                data-testid="input-tool-name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tool-description">Description</Label>
              <Input
                id="tool-description"
                placeholder="Describe what this tool does..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                data-testid="input-tool-description"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tool-category">Category</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger id="tool-category" data-testid="select-category">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="custom">Custom Functions</SelectItem>
                  <SelectItem value="google">Google Services</SelectItem>
                  <SelectItem value="database">Database</SelectItem>
                  <SelectItem value="third-party">Third Party</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Parameters */}
          <div className="space-y-3">
            <Label>Parameters</Label>
            
            {parameters.length > 0 && (
              <div className="space-y-2">
                {parameters.map((param, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-2 p-2 rounded-lg border bg-card"
                    data-testid={`param-${index}`}
                  >
                    <div className="flex-1 grid grid-cols-3 gap-2 text-sm">
                      <div>
                        <span className="font-medium">{param.name}</span>
                        {param.required && (
                          <Badge variant="secondary" className="ml-2 text-xs">Required</Badge>
                        )}
                      </div>
                      <div className="text-muted-foreground capitalize">{param.type}</div>
                      <div className="text-muted-foreground truncate">{param.description}</div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveParameter(index)}
                      data-testid={`button-remove-param-${index}`}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-[1fr_auto_1fr_auto_auto] gap-2 items-end">
              <div className="space-y-1">
                <Label className="text-xs">Name</Label>
                <Input
                  placeholder="param_name"
                  value={newParamName}
                  onChange={(e) => setNewParamName(e.target.value)}
                  data-testid="input-param-name"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs">Type</Label>
                <Select value={newParamType} onValueChange={setNewParamType}>
                  <SelectTrigger className="w-28" data-testid="select-param-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="string">String</SelectItem>
                    <SelectItem value="number">Number</SelectItem>
                    <SelectItem value="boolean">Boolean</SelectItem>
                    <SelectItem value="array">Array</SelectItem>
                    <SelectItem value="object">Object</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <Label className="text-xs">Description</Label>
                <Input
                  placeholder="Parameter description"
                  value={newParamDescription}
                  onChange={(e) => setNewParamDescription(e.target.value)}
                  data-testid="input-param-description"
                />
              </div>

              <div className="flex items-center gap-2 h-9">
                <input
                  type="checkbox"
                  id="param-required"
                  checked={newParamRequired}
                  onChange={(e) => setNewParamRequired(e.target.checked)}
                  className="h-4 w-4"
                  data-testid="checkbox-param-required"
                />
                <Label htmlFor="param-required" className="text-xs">Required</Label>
              </div>

              <Button
                variant="outline"
                size="icon"
                onClick={handleAddParameter}
                data-testid="button-add-param"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Code Editor */}
          <div className="space-y-2">
            <Label>Python Implementation</Label>
            <div className="border rounded-lg overflow-hidden">
              <Editor
                height="400px"
                defaultLanguage="python"
                value={code}
                onChange={(value) => setCode(value || "")}
                theme="vs-dark"
                options={{
                  minimap: { enabled: false },
                  fontSize: 13,
                  lineNumbers: "on",
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  tabSize: 4,
                }}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Write a Python function that implements your tool's logic. The function will be available to agents.
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={handleClose}
            data-testid="button-cancel"
          >
            Cancel
          </Button>
          <Button
            onClick={handleCreate}
            disabled={createToolMutation.isPending}
            data-testid="button-create"
          >
            {createToolMutation.isPending ? "Creating..." : "Create Tool"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
