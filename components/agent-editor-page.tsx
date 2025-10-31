import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Save, PlayCircle, Code2, Settings2, Wrench } from "lucide-react";
import type { Agent, InsertAgent } from "@shared/schema";
import { agentTypes, geminiModels } from "@shared/schema";
import { insertAgentSchema } from "@shared/schema";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { ToolSelector } from "@/components/tool-selector";
import { AgentTester } from "@/components/agent-tester";

const formSchema = insertAgentSchema.extend({
  name: z.string().min(1, "Name is required").max(100, "Name too long"),
  description: z.string().optional(),
  instruction: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

const agentTypeDescriptions: Record<string, string> = {
  llm: "Uses Large Language Models for reasoning, generation, and dynamic tool use",
  sequential: "Executes sub-agents in a predefined sequence",
  parallel: "Runs multiple sub-agents simultaneously",
  loop: "Repeats agent execution in a loop until a condition is met",
  custom: "Implement your own custom agent logic",
};

export default function AgentEditorPage() {
  const params = useParams();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("config");
  const agentId = params.id === "new" ? null : params.id;

  const { data: agent, isLoading } = useQuery<Agent>({
    queryKey: ["/api/agents", agentId],
    enabled: !!agentId,
  });

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      type: "llm",
      description: "",
      model: "gemini-2.0-flash-exp",
      instruction: "",
      tools: [],
      subAgents: [],
      config: {},
    },
  });

  useEffect(() => {
    if (agent) {
      form.reset({
        name: agent.name,
        type: agent.type,
        description: agent.description || "",
        model: agent.model || "gemini-2.0-flash-exp",
        instruction: agent.instruction || "",
        tools: agent.tools || [],
        subAgents: agent.subAgents || [],
        config: agent.config || {},
      });
    }
  }, [agent, form]);

  const agentType = form.watch("type");
  const selectedModel = form.watch("model");

  const saveMutation = useMutation({
    mutationFn: async (data: FormValues) => {
      if (agentId) {
        return apiRequest("PATCH", `/api/agents/${agentId}`, data);
      } else {
        return apiRequest("POST", "/api/agents", data);
      }
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/agents"] });
      toast({
        title: "Success",
        description: agentId ? "Agent updated successfully" : "Agent created successfully",
      });
      if (!agentId && data?.id) {
        navigate(`/agent/${data.id}`);
      }
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save agent",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: FormValues) => {
    saveMutation.mutate(data);
  };

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/")}
            data-testid="button-back"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-semibold">
              {agentId ? "Edit Agent" : "Create Agent"}
            </h1>
            <p className="text-muted-foreground mt-1">
              {agentId ? `Editing ${agent?.name || "agent"}` : "Configure your new AI agent"}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => form.handleSubmit(onSubmit)()}
            disabled={saveMutation.isPending}
            data-testid="button-save"
          >
            <Save className="h-4 w-4 mr-2" />
            Save
          </Button>
          {agentId && (
            <Button
              onClick={() => setActiveTab("test")}
              data-testid="button-test"
            >
              <PlayCircle className="h-4 w-4 mr-2" />
              Test Agent
            </Button>
          )}
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="config" data-testid="tab-config">
            <Settings2 className="h-4 w-4 mr-2" />
            Configuration
          </TabsTrigger>
          <TabsTrigger value="tools" data-testid="tab-tools">
            <Wrench className="h-4 w-4 mr-2" />
            Tools
          </TabsTrigger>
          {agentId && (
            <TabsTrigger value="test" data-testid="tab-test">
              <PlayCircle className="h-4 w-4 mr-2" />
              Test
            </TabsTrigger>
          )}
          <TabsTrigger value="code" data-testid="tab-code">
            <Code2 className="h-4 w-4 mr-2" />
            Code
          </TabsTrigger>
        </TabsList>

        <TabsContent value="config" className="space-y-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Basic Information</CardTitle>
                  <CardDescription>
                    Define the core properties of your agent
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Name</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="My Agent"
                            {...field}
                            data-testid="input-name"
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
                        <FormLabel>Agent Type</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger data-testid="select-type">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {agentTypes.map((type) => (
                              <SelectItem key={type} value={type}>
                                {type.charAt(0).toUpperCase() + type.slice(1)} Agent
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormDescription>
                          {agentTypeDescriptions[field.value]}
                        </FormDescription>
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
                            placeholder="Describe what this agent does..."
                            {...field}
                            rows={3}
                            data-testid="input-description"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              {(agentType === "llm" || agentType === "custom") && (
                <Card>
                  <CardHeader>
                    <CardTitle>Model Configuration</CardTitle>
                    <CardDescription>
                      Select the AI model and define instructions
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <FormField
                      control={form.control}
                      name="model"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Gemini Model</FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger data-testid="select-model">
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {geminiModels.map((model) => (
                                <SelectItem key={model} value={model}>
                                  {model}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormDescription>
                            The Gemini model that will power this agent
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="instruction"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>System Instruction</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="You are a helpful assistant that..."
                              {...field}
                              rows={6}
                              className="font-mono text-sm"
                              data-testid="input-instruction"
                            />
                          </FormControl>
                          <FormDescription>
                            Define the behavior and personality of your agent
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>
              )}
            </form>
          </Form>
        </TabsContent>

        <TabsContent value="tools">
          <ToolSelector
            value={form.watch("tools") || []}
            onChange={(tools) => form.setValue("tools", tools)}
          />
        </TabsContent>

        {agentId && (
          <TabsContent value="test">
            <AgentTester agentId={agentId} />
          </TabsContent>
        )}

        <TabsContent value="code">
          <Card>
            <CardHeader>
              <CardTitle>Generated Code</CardTitle>
              <CardDescription>
                Python ADK code for this agent (preview only - full generation coming soon)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <pre className="bg-muted p-4 rounded-lg overflow-x-auto">
                <code className="text-sm font-mono" data-testid="code-preview">
{`from google.adk.agents.llm_agent import Agent

root_agent = Agent(
    model='${selectedModel || 'gemini-2.0-flash-exp'}',
    name='${form.watch("name") || 'my_agent'}',
    description="${form.watch("description") || ''}",
    instruction="""${form.watch("instruction") || 'You are a helpful assistant.'}""",
    tools=[],
)`}
                </code>
              </pre>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
