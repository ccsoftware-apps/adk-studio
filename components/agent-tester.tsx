import { useState, useRef, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Send, Bot, User, Loader2, AlertCircle, X } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import type { AgentExecutionRequest, AgentExecutionResponse } from "@shared/schema";

interface Message {
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  toolCalls?: Array<{
    tool: string;
    input: any;
    output: any;
  }>;
}

interface AgentTesterProps {
  agentId: string;
}

export function AgentTester({ agentId }: AgentTesterProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [showSimulationNote, setShowSimulationNote] = useState(true);
  const [isSimulated, setIsSimulated] = useState<boolean | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const executeMutation = useMutation({
    mutationFn: async (message: string) => {
      const request: AgentExecutionRequest = {
        agentId,
        message,
        conversationHistory: messages.map((m) => ({
          role: m.role,
          content: m.content,
        })),
      };
      return apiRequest<AgentExecutionResponse>("POST", "/api/agents/execute", request);
    },
    onSuccess: (response, message) => {
      // Update simulation state based on response
      if (response.simulated !== undefined) {
        setIsSimulated(response.simulated);
      }
      
      setMessages((prev) => [
        ...prev,
        {
          role: "user",
          content: message,
          timestamp: new Date(),
        },
        {
          role: "assistant",
          content: response.response,
          timestamp: new Date(),
          toolCalls: response.toolCalls,
        },
      ]);
      setInput("");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !executeMutation.isPending) {
      executeMutation.mutate(input.trim());
    }
  };

  return (
    <Card className="h-[calc(100vh-16rem)]">
      <CardHeader className="border-b">
        <CardTitle>Test Agent</CardTitle>
        <CardDescription>
          Send messages to test your agent's responses
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col h-[calc(100%-5rem)] p-0">
        {showSimulationNote && isSimulated !== false && (
          <div className={`border-b p-4 ${
            isSimulated === null
              ? 'bg-blue-500/10 border-blue-500/20'
              : 'bg-yellow-500/10 border-yellow-500/20'
          }`}>
            <div className="flex items-start gap-3">
              <AlertCircle className={`h-5 w-5 shrink-0 mt-0.5 ${
                isSimulated === null
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-yellow-600 dark:text-yellow-400'
              }`} />
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium ${
                  isSimulated === null
                    ? 'text-blue-900 dark:text-blue-100'
                    : 'text-yellow-900 dark:text-yellow-100'
                }`}>
                  {isSimulated === null ? 'ADK Integration Ready' : 'Simulated Response'}
                </p>
                <p className={`text-xs mt-1 ${
                  isSimulated === null
                    ? 'text-blue-800 dark:text-blue-200'
                    : 'text-yellow-800 dark:text-yellow-200'
                }`}>
                  {isSimulated === null
                    ? 'Google Gemini is configured. Send a message to test with real AI execution.'
                    : 'Using fallback. Verify GOOGLE_API_KEY is set correctly.'
                  }
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 shrink-0"
                onClick={() => setShowSimulationNote(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
        {isSimulated === false && showSimulationNote && (
          <div className="bg-green-500/10 border-b border-green-500/20 p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-green-600 dark:text-green-400 shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-green-900 dark:text-green-100">
                  Live Gemini Execution
                </p>
                <p className="text-xs text-green-800 dark:text-green-200 mt-1">
                  Responses powered by Google's Gemini API with conversation memory.
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 shrink-0"
                onClick={() => setShowSimulationNote(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.length === 0 ? (
            <div className="flex h-full items-center justify-center text-center text-muted-foreground">
              <div>
                <Bot className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="text-sm">No messages yet</p>
                <p className="text-xs mt-1">Start a conversation with your agent</p>
              </div>
            </div>
          ) : (
            messages.map((message, index) => (
              <div
                key={index}
                className={`flex gap-3 ${message.role === "user" ? "justify-end" : "justify-start"}`}
                data-testid={`message-${index}`}
              >
                {message.role === "assistant" && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <Bot className="h-4 w-4" />
                  </div>
                )}
                <div className={`max-w-2xl ${message.role === "user" ? "order-first" : ""}`}>
                  <div
                    className={`rounded-2xl px-4 py-3 ${
                      message.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted"
                    }`}
                  >
                    <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                  </div>
                  {message.toolCalls && message.toolCalls.length > 0 && (
                    <div className="mt-2 space-y-1">
                      {message.toolCalls.map((call, idx) => (
                        <Badge
                          key={idx}
                          variant="outline"
                          className="text-xs font-mono"
                          data-testid={`tool-call-${idx}`}
                        >
                          Used: {call.tool}
                        </Badge>
                      ))}
                    </div>
                  )}
                  <p className="text-xs text-muted-foreground mt-1">
                    {message.timestamp.toLocaleTimeString()}
                  </p>
                </div>
                {message.role === "user" && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted">
                    <User className="h-4 w-4" />
                  </div>
                )}
              </div>
            ))
          )}
          {executeMutation.isPending && (
            <div className="flex gap-3 justify-start" data-testid="loading-indicator">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Bot className="h-4 w-4" />
              </div>
              <div className="rounded-2xl bg-muted px-4 py-3">
                <Loader2 className="h-4 w-4 animate-spin" />
              </div>
            </div>
          )}
          {executeMutation.isError && (
            <div className="flex gap-3 justify-start" data-testid="error-indicator">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-destructive text-destructive-foreground">
                <AlertCircle className="h-4 w-4" />
              </div>
              <div className="rounded-2xl bg-destructive/10 border border-destructive/20 px-4 py-3">
                <p className="text-sm text-destructive">Failed to get response. Please try again.</p>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
        <div className="border-t p-4">
          <form onSubmit={handleSubmit} className="flex gap-2">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your message..."
              className="resize-none"
              rows={2}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e);
                }
              }}
              disabled={executeMutation.isPending}
              data-testid="input-message"
            />
            <Button
              type="submit"
              size="icon"
              disabled={!input.trim() || executeMutation.isPending}
              className="shrink-0"
              data-testid="button-send"
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
          <p className="text-xs text-muted-foreground mt-2">
            Press Enter to send, Shift+Enter for new line
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
