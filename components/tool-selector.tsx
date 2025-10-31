import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, Plus, X, Settings } from "lucide-react";
import * as LucideIcons from "lucide-react";
import { builtInTools, toolCategoryLabels } from "@shared/builtin-tools";
import type { ToolConfig } from "@shared/schema";
import type { BuiltInTool } from "@shared/builtin-tools";
import { ToolConfigDialog } from "./tool-config-dialog";

interface ToolSelectorProps {
  value: ToolConfig[];
  onChange: (tools: ToolConfig[]) => void;
}

export function ToolSelector({ value, onChange }: ToolSelectorProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [configDialogOpen, setConfigDialogOpen] = useState(false);
  const [toolBeingConfigured, setToolBeingConfigured] = useState<BuiltInTool | null>(null);

  const filteredTools = builtInTools.filter((tool) => {
    const matchesSearch = tool.displayName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tool.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "all" || tool.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const isToolAdded = (toolId: string) => {
    return value.some((t) => t.id === toolId);
  };

  const addTool = (toolId: string, toolName: string, config?: Record<string, any>) => {
    if (!isToolAdded(toolId)) {
      onChange([
        ...value,
        {
          id: toolId,
          type: "builtin",
          name: toolName,
          config: config || {},
        },
      ]);
    }
  };

  const handleToolClick = (tool: BuiltInTool) => {
    if (isToolAdded(tool.id)) {
      removeTool(tool.id);
    } else if (tool.requiresConfig) {
      setToolBeingConfigured(tool);
      setConfigDialogOpen(true);
    } else {
      addTool(tool.id, tool.name);
    }
  };

  const handleConfigSave = (config: Record<string, any>) => {
    if (toolBeingConfigured) {
      addTool(toolBeingConfigured.id, toolBeingConfigured.name, config);
      setToolBeingConfigured(null);
    }
  };

  const removeTool = (toolId: string) => {
    onChange(value.filter((t) => t.id !== toolId));
  };

  const getIcon = (iconName: string) => {
    const Icon = (LucideIcons as any)[iconName];
    return Icon ? <Icon className="h-5 w-5" /> : <LucideIcons.Wrench className="h-5 w-5" />;
  };

  const categories = ["all", ...Array.from(new Set(builtInTools.map((t) => t.category)))];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Selected Tools</CardTitle>
          <CardDescription>
            Tools that will be available to this agent
          </CardDescription>
        </CardHeader>
        <CardContent>
          {value.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <p className="text-sm">No tools selected yet</p>
              <p className="text-xs mt-1">Browse available tools below</p>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {value.map((tool) => (
                <Badge
                  key={tool.id}
                  variant="secondary"
                  className="gap-1 pr-1"
                  data-testid={`badge-tool-${tool.id}`}
                >
                  <span>{tool.name}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-4 w-4 hover:bg-transparent"
                    onClick={() => removeTool(tool.id)}
                    data-testid={`button-remove-tool-${tool.id}`}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </Badge>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Tool Library</CardTitle>
          <CardDescription>
            Browse and add tools to your agent
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search tools..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
              data-testid="input-search-tools"
            />
          </div>

          <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
            <TabsList className="w-full justify-start overflow-x-auto">
              {categories.map((category) => (
                <TabsTrigger
                  key={category}
                  value={category}
                  className="capitalize"
                  data-testid={`tab-category-${category}`}
                >
                  {category === "all" ? "All Tools" : toolCategoryLabels[category] || category}
                </TabsTrigger>
              ))}
            </TabsList>

            <div className="grid gap-3 mt-4 md:grid-cols-2">
              {filteredTools.map((tool) => {
                const added = isToolAdded(tool.id);
                return (
                  <Card
                    key={tool.id}
                    className={`hover-elevate transition-all ${added ? "border-primary" : ""}`}
                    data-testid={`card-tool-${tool.id}`}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                          {getIcon(tool.icon)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                              <h4 className="font-medium text-sm truncate">{tool.displayName}</h4>
                              <p className="text-xs text-muted-foreground line-clamp-2 mt-1">
                                {tool.description}
                              </p>
                            </div>
                            <Button
                              size="icon"
                              variant={added ? "secondary" : "outline"}
                              className="h-8 w-8 shrink-0"
                              onClick={() => handleToolClick(tool)}
                              data-testid={`button-toggle-tool-${tool.id}`}
                            >
                              {added ? (
                                <X className="h-4 w-4" />
                              ) : tool.requiresConfig ? (
                                <Settings className="h-4 w-4" />
                              ) : (
                                <Plus className="h-4 w-4" />
                              )}
                            </Button>
                          </div>
                          {tool.requiresConfig && (
                            <Badge variant="outline" className="mt-2 text-xs">
                              <Settings className="h-3 w-3 mr-1" />
                              Requires Config
                            </Badge>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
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

      <ToolConfigDialog
        tool={toolBeingConfigured}
        open={configDialogOpen}
        onOpenChange={setConfigDialogOpen}
        onSave={handleConfigSave}
      />
    </div>
  );
}
