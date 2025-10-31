import { Link, useLocation } from "wouter";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Bot, Plus, FlaskConical, Code2, Workflow, Settings } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { Agent } from "@shared/schema";

export function AppSidebar() {
  const [location] = useLocation();

  const { data: agents = [] } = useQuery<Agent[]>({
    queryKey: ["/api/agents"],
  });

  const navItems = [
    {
      title: "Agents",
      url: "/",
      icon: Bot,
      isActive: location === "/" || location.startsWith("/agent/"),
    },
    {
      title: "Tool Library",
      url: "/tools",
      icon: FlaskConical,
      isActive: location === "/tools",
    },
    {
      title: "Workflows",
      url: "/workflows",
      icon: Workflow,
      isActive: location === "/workflows",
    },
    {
      title: "Code Generator",
      url: "/codegen",
      icon: Code2,
      isActive: location === "/codegen",
    },
  ];

  return (
    <Sidebar>
      <SidebarHeader className="border-b border-sidebar-border p-4">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-sm font-semibold text-sidebar-foreground">ADK Builder</h1>
            <p className="text-xs text-muted-foreground">Agent Development Kit</p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={item.isActive} data-testid={`nav-${item.title.toLowerCase().replace(/\s+/g, '-')}`}>
                    <Link href={item.url}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <div className="flex items-center justify-between px-2">
            <SidebarGroupLabel>My Agents</SidebarGroupLabel>
            <Button
              size="icon"
              variant="ghost"
              className="h-6 w-6"
              asChild
              data-testid="button-create-agent"
            >
              <Link href="/agent/new">
                <Plus className="h-4 w-4" />
              </Link>
            </Button>
          </div>
          <SidebarGroupContent>
            <SidebarMenu>
              {agents.length === 0 ? (
                <div className="px-2 py-4 text-center">
                  <p className="text-xs text-muted-foreground">No agents yet</p>
                  <Button
                    variant="link"
                    size="sm"
                    className="mt-2 h-auto p-0 text-xs"
                    asChild
                    data-testid="link-create-first-agent"
                  >
                    <Link href="/agent/new">Create your first agent</Link>
                  </Button>
                </div>
              ) : (
                agents.map((agent) => (
                  <SidebarMenuItem key={agent.id}>
                    <SidebarMenuButton
                      asChild
                      isActive={location === `/agent/${agent.id}`}
                      data-testid={`agent-${agent.id}`}
                    >
                      <Link href={`/agent/${agent.id}`}>
                        <Bot className="h-4 w-4" />
                        <span className="truncate">{agent.name}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-4">
        <Button variant="ghost" size="sm" className="w-full justify-start" data-testid="button-settings">
          <Settings className="h-4 w-4" />
          <span>Settings</span>
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
