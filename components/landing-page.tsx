"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Bot, 
  Workflow, 
  Code2, 
  Zap, 
  Database,
  GitBranch,
  Play,
  ArrowRight,
  Github,
  Sparkles,
  Network,
  FileJson
} from "lucide-react";
import { motion } from "framer-motion";
import { signIn } from "next-auth/react";

export default function LandingPage() {
  const features = [
    {
      icon: <Bot className="h-6 w-6" />,
      title: "Visual Agent Builder",
      description: "Create AI agents with an intuitive no-code interface. Configure LLM, Sequential, Parallel, Loop, and Custom agent types.",
    },
    {
      icon: <Workflow className="h-6 w-6" />,
      title: "Multi-Agent Workflows",
      description: "Orchestrate complex agent interactions with a visual drag-and-drop workflow builder powered by React Flow.",
    },
    {
      icon: <Database className="h-6 w-6" />,
      title: "Tool Integration",
      description: "Access pre-built tools for Google Search, Code Execution, Database operations, and GitHub, or create your own custom tools.",
    },
    {
      icon: <Code2 className="h-6 w-6" />,
      title: "Python Code Generation",
      description: "Export production-ready Python code using modern best practices with uv package manager and pyproject.toml.",
    },
    {
      icon: <Play className="h-6 w-6" />,
      title: "Live Testing",
      description: "Test your agents in real-time with actual Gemini API execution and interactive chat interface.",
    },
    {
      icon: <FileJson className="h-6 w-6" />,
      title: "Export & Import",
      description: "Share agents, workflows, and tools as JSON files. Perfect for backups, collaboration, and migration.",
    },
  ];

  const models = [
    "Gemini 2.5 Pro",
    "Gemini 2.5 Flash",
    "Gemini 2.5 Flash Lite",
    "Gemini 2.0 Flash"
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Bot className="h-5 w-5" />
            </div>
            <span className="text-lg font-semibold">ADK Agent Builder</span>
          </div>
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                // TODO: Replace with actual GitHub repository URL
                window.open('https://github.com/', '_blank');
              }}
              data-testid="button-github"
            >
              <Github className="h-4 w-4 mr-2" />
              GitHub
            </Button>
            <Button
              onClick={() => signIn()}
              data-testid="button-login"
            >
              Get Started
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b">
        {/* Animated background grid */}
        <div className="absolute inset-0 bg-grid-pattern opacity-20"></div>
        
        <div className="container relative py-24 sm:py-32">
          <motion.div
            className="mx-auto max-w-3xl text-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Badge className="mb-4" variant="outline">
              <Sparkles className="h-3 w-3 mr-1" />
              Powered by Google's Agent Development Kit
            </Badge>
            
            <h1 className="text-4xl font-bold tracking-tight sm:text-6xl mb-6">
              Build AI Agents
              <span className="block text-primary">Visually</span>
            </h1>
            
            <p className="text-xl text-muted-foreground mb-8">
              A no-code platform to create, configure, and test AI agents powered by Google Gemini.
              Export production-ready Python code instantly.
            </p>
            
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Button
                size="lg"
                onClick={() => signIn()}
                data-testid="button-hero-cta"
              >
                Start Building
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => {
                  // TODO: Replace with actual GitHub repository URL
                  window.open('https://github.com/', '_blank');
                }}
                data-testid="button-view-source"
              >
                <Github className="mr-2 h-4 w-4" />
                View Source
              </Button>
            </div>

            {/* Animated agent flow visualization */}
            <motion.div
              className="mt-16 relative"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3, duration: 0.6 }}
            >
              <div className="flex items-center justify-center gap-4">
                {/* Start node */}
                <motion.div
                  className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 border-2 border-primary"
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <Play className="h-6 w-6 text-primary" />
                </motion.div>

                {/* Connection line */}
                <motion.div
                  className="h-0.5 w-12 bg-primary/50"
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                />

                {/* Agent node */}
                <motion.div
                  className="flex h-16 w-16 items-center justify-center rounded-lg bg-primary/10 border-2 border-primary"
                  animate={{ y: [0, -5, 0] }}
                  transition={{ duration: 2, repeat: Infinity, delay: 0.3 }}
                >
                  <Bot className="h-6 w-6 text-primary" />
                </motion.div>

                {/* Connection line */}
                <motion.div
                  className="h-0.5 w-12 bg-primary/50"
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 1.5, repeat: Infinity, delay: 0.5 }}
                />

                {/* Workflow node */}
                <motion.div
                  className="flex h-16 w-16 items-center justify-center rounded-lg bg-primary/10 border-2 border-primary"
                  animate={{ rotate: [0, 5, -5, 0] }}
                  transition={{ duration: 3, repeat: Infinity, delay: 0.6 }}
                >
                  <Network className="h-6 w-6 text-primary" />
                </motion.div>

                {/* Connection line */}
                <motion.div
                  className="h-0.5 w-12 bg-primary/50"
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 1.5, repeat: Infinity, delay: 1 }}
                />

                {/* Output node */}
                <motion.div
                  className="flex h-16 w-16 items-center justify-center rounded-full bg-green-500/10 border-2 border-green-500"
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Infinity, delay: 1.2 }}
                >
                  <Zap className="h-6 w-6 text-green-500" />
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container py-24">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl mb-4">
            Everything You Need to Build AI Agents
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            From visual configuration to production deployment, we've got you covered
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="h-full hover-elevate" data-testid={`card-feature-${index}`}>
                <CardHeader>
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary mb-4">
                    {feature.icon}
                  </div>
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Models Section */}
      <section className="border-y bg-muted/30">
        <div className="container py-16">
          <div className="text-center mb-12">
            <h2 className="text-2xl font-bold mb-4">Powered by Google Gemini Models</h2>
            <p className="text-muted-foreground">
              Choose from the latest Gemini models for your AI agents
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            {models.map((model, index) => (
              <motion.div
                key={model}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <Badge variant="secondary" className="text-sm py-2 px-4">
                  <Sparkles className="h-3 w-3 mr-1" />
                  {model}
                </Badge>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Open Source Section */}
      <section className="container py-24">
        <motion.div
          className="mx-auto max-w-3xl text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <div className="flex justify-center mb-6">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
              <Github className="h-8 w-8 text-primary" />
            </div>
          </div>
          <h2 className="text-3xl font-bold mb-4">Open Source & Free</h2>
          <p className="text-xl text-muted-foreground mb-8">
            ADK Agent Builder is completely open source. Fork it, customize it, contribute to it.
            The code is available on GitHub for everyone to use and improve.
          </p>
          <Button
            size="lg"
            variant="outline"
            onClick={() => {
              // TODO: Replace with actual GitHub repository URL
              window.open('https://github.com/', '_blank');
            }}
            data-testid="button-github-footer"
          >
            <GitBranch className="mr-2 h-4 w-4" />
            Star on GitHub
          </Button>
        </motion.div>
      </section>

      {/* CTA Section */}
      <section className="border-t">
        <div className="container py-24">
          <motion.div
            className="mx-auto max-w-3xl text-center"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl font-bold mb-4">Ready to Build Your First Agent?</h2>
            <p className="text-xl text-muted-foreground mb-8">
              Sign in with Google and start creating AI agents in minutes
            </p>
            <Button
              size="lg"
              onClick={() => signIn()}
              data-testid="button-cta-footer"
            >
              Get Started for Free
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="container text-center text-sm text-muted-foreground">
          <p>Built with Google's Agent Development Kit (ADK) • Open Source</p>
        </div>
      </footer>
    </div>
  );
}
