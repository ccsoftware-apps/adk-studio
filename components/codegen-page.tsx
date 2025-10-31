import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Code2, Download, Copy, FileCode, Package, Settings2, BookOpen } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Editor from "@monaco-editor/react";
import type { Agent } from "@shared/schema";

export default function CodeGenPage() {
  const { toast } = useToast();
  const [selectedAgentId, setSelectedAgentId] = useState<string>("");

  const { data: agents = [] } = useQuery<Agent[]>({
    queryKey: ["/api/agents"],
  });

  const selectedAgent = agents.find((a) => a.id === selectedAgentId);

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({
        title: "Copied",
        description: "Code copied to clipboard",
      });
    } catch {
      toast({
        title: "Error",
        description: "Failed to copy code",
        variant: "destructive",
      });
    }
  };

  const generateAgentCode = () => {
    if (!selectedAgent) return "";

    const toolsImport = selectedAgent.tools && selectedAgent.tools.length > 0
      ? `\n# Import tools as needed\n# from your_tools import tool1, tool2`
      : "";

    const toolsList = selectedAgent.tools && selectedAgent.tools.length > 0
      ? `[${selectedAgent.tools.map(t => t.name).join(", ")}]`
      : "[]";

    return `from google.adk.agents.llm_agent import Agent${toolsImport}

# Define custom tools (example)
def get_current_time(city: str) -> dict:
    """Returns the current time in a specified city."""
    # Implement your tool logic here
    return {"status": "success", "city": city, "time": "10:30 AM"}

root_agent = Agent(
    model='${selectedAgent.model || "gemini-2.0-flash-exp"}',
    name='${selectedAgent.name}',
    description="${selectedAgent.description || ""}",
    instruction="""${selectedAgent.instruction || "You are a helpful assistant."}""",
    tools=${toolsList},
)`;
  };

  const generateRequirements = () => {
    return `google-adk>=0.2.0
python-dotenv>=1.0.0`;
  };

  const generateEnv = () => {
    return `# Google AI API Key
GOOGLE_API_KEY=your_api_key_here

# Optional: Google Cloud Project ID
# GOOGLE_CLOUD_PROJECT=your_project_id`;
  };

  const generateReadme = () => {
    if (!selectedAgent) return "";

    return `# ${selectedAgent.name}

${selectedAgent.description || "An AI agent built with Google's Agent Development Kit (ADK)"}

## Setup

1. Install dependencies:
\`\`\`bash
pip install -r requirements.txt
\`\`\`

2. Set up your API key:
\`\`\`bash
cp .env.example .env
# Edit .env and add your GOOGLE_API_KEY
\`\`\`

3. Run the agent:
\`\`\`bash
adk run ${selectedAgent.name.toLowerCase().replace(/\s+/g, "_")}
\`\`\`

## Testing

You can test your agent using the ADK web interface:

\`\`\`bash
adk web --port 8000
\`\`\`

Then visit http://localhost:8000 and select your agent.

## Agent Configuration

- **Type**: ${selectedAgent.type}
- **Model**: ${selectedAgent.model || "gemini-2.0-flash-exp"}
- **Tools**: ${selectedAgent.tools?.length || 0} configured

## Learn More

- [ADK Documentation](https://google.github.io/adk-docs/)
- [Agent Types](https://google.github.io/adk-docs/agents/)
- [Tools](https://google.github.io/adk-docs/tools/)
`;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">Code Generator</h1>
        <p className="text-muted-foreground mt-1">
          Export your agents as Python ADK code
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Select Agent</CardTitle>
          <CardDescription>
            Choose an agent to generate code for
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Select value={selectedAgentId} onValueChange={setSelectedAgentId}>
            <SelectTrigger data-testid="select-agent">
              <SelectValue placeholder="Select an agent..." />
            </SelectTrigger>
            <SelectContent>
              {agents.map((agent) => (
                <SelectItem key={agent.id} value={agent.id}>
                  {agent.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {selectedAgent && (
        <Tabs defaultValue="agent">
          <TabsList>
            <TabsTrigger value="agent" data-testid="tab-agent">
              <FileCode className="h-4 w-4 mr-2" />
              agent.py
            </TabsTrigger>
            <TabsTrigger value="requirements" data-testid="tab-requirements">
              <Package className="h-4 w-4 mr-2" />
              requirements.txt
            </TabsTrigger>
            <TabsTrigger value="env" data-testid="tab-env">
              <Settings2 className="h-4 w-4 mr-2" />
              .env.example
            </TabsTrigger>
            <TabsTrigger value="readme" data-testid="tab-readme">
              <BookOpen className="h-4 w-4 mr-2" />
              README.md
            </TabsTrigger>
          </TabsList>

          <TabsContent value="agent">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Agent Code</CardTitle>
                    <CardDescription>
                      Python implementation using ADK
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleCopy(generateAgentCode())}
                      data-testid="button-copy-agent"
                    >
                      <Copy className="h-4 w-4 mr-2" />
                      Copy
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      data-testid="button-download-agent"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="border rounded-lg overflow-hidden" data-testid="code-agent">
                  <Editor
                    height="400px"
                    defaultLanguage="python"
                    value={generateAgentCode()}
                    theme="vs-dark"
                    options={{
                      readOnly: true,
                      minimap: { enabled: false },
                      fontSize: 13,
                      lineNumbers: "on",
                      scrollBeyondLastLine: false,
                      automaticLayout: true,
                      tabSize: 4,
                    }}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="requirements">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Requirements</CardTitle>
                    <CardDescription>
                      Python dependencies
                    </CardDescription>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleCopy(generateRequirements())}
                    data-testid="button-copy-requirements"
                  >
                    <Copy className="h-4 w-4 mr-2" />
                    Copy
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="border rounded-lg overflow-hidden" data-testid="code-requirements">
                  <Editor
                    height="150px"
                    defaultLanguage="plaintext"
                    value={generateRequirements()}
                    theme="vs-dark"
                    options={{
                      readOnly: true,
                      minimap: { enabled: false },
                      fontSize: 13,
                      lineNumbers: "on",
                      scrollBeyondLastLine: false,
                      automaticLayout: true,
                    }}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="env">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Environment Variables</CardTitle>
                    <CardDescription>
                      Configuration template
                    </CardDescription>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleCopy(generateEnv())}
                    data-testid="button-copy-env"
                  >
                    <Copy className="h-4 w-4 mr-2" />
                    Copy
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="border rounded-lg overflow-hidden" data-testid="code-env">
                  <Editor
                    height="150px"
                    defaultLanguage="shell"
                    value={generateEnv()}
                    theme="vs-dark"
                    options={{
                      readOnly: true,
                      minimap: { enabled: false },
                      fontSize: 13,
                      lineNumbers: "on",
                      scrollBeyondLastLine: false,
                      automaticLayout: true,
                    }}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="readme">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>README</CardTitle>
                    <CardDescription>
                      Setup and usage instructions
                    </CardDescription>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleCopy(generateReadme())}
                    data-testid="button-copy-readme"
                  >
                    <Copy className="h-4 w-4 mr-2" />
                    Copy
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="border rounded-lg overflow-hidden" data-testid="code-readme">
                  <Editor
                    height="450px"
                    defaultLanguage="markdown"
                    value={generateReadme()}
                    theme="vs-dark"
                    options={{
                      readOnly: true,
                      minimap: { enabled: false },
                      fontSize: 13,
                      lineNumbers: "off",
                      scrollBeyondLastLine: false,
                      automaticLayout: true,
                      wordWrap: "on",
                      padding: { top: 16, bottom: 16 },
                      lineDecorationsWidth: 0,
                      lineNumbersMinChars: 0,
                    }}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}

      {!selectedAgent && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Code2 className="h-16 w-16 text-muted-foreground mb-4 opacity-50" />
            <p className="text-sm text-muted-foreground">
              Select an agent above to generate code
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
