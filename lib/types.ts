import { Prisma } from "@prisma/client";

// Agent types
export type Agent = Prisma.AgentGetPayload<{}>;
export type InsertAgent = Prisma.AgentCreateInput;

// CustomTool types
export type CustomTool = Prisma.CustomToolGetPayload<{}>;
export type InsertCustomTool = Prisma.CustomToolCreateInput;

// Workflow types
export type Workflow = Prisma.WorkflowGetPayload<{}>;
export type InsertWorkflow = Prisma.WorkflowCreateInput;

// User types
export type User = Prisma.UserGetPayload<{}>;
export type UpsertUser = Prisma.UserCreateInput;