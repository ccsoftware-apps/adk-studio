import {
  type Agent,
  type InsertAgent,
  type CustomTool,
  type InsertCustomTool,
  type Workflow,
  type InsertWorkflow,
  type User,
  type UpsertUser,
} from "./types";
import { db } from "./db";

export interface IStorage {
  // Agent operations
  getAllAgents(): Promise<Agent[]>;
  getAgent(id: string): Promise<Agent | undefined>;
  createAgent(agent: InsertAgent): Promise<Agent>;
  updateAgent(
    id: string,
    agent: Partial<InsertAgent>
  ): Promise<Agent | undefined>;
  deleteAgent(id: string): Promise<boolean>;

  // Custom tool operations
  getAllCustomTools(): Promise<CustomTool[]>;
  getCustomTool(id: string): Promise<CustomTool | undefined>;
  createCustomTool(tool: InsertCustomTool): Promise<CustomTool>;
  deleteCustomTool(id: string): Promise<boolean>;

  // Workflow operations
  getAllWorkflows(): Promise<Workflow[]>;
  getWorkflow(id: string): Promise<Workflow | undefined>;
  createWorkflow(workflow: InsertWorkflow): Promise<Workflow>;
  updateWorkflow(
    id: string,
    workflow: Partial<InsertWorkflow>
  ): Promise<Workflow | undefined>;
  deleteWorkflow(id: string): Promise<boolean>;

  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
}

export class DatabaseStorage implements IStorage {
  // Agent operations
  async getAllAgents(): Promise<Agent[]> {
    return await db.agent.findMany({
      orderBy: { updatedAt: "desc" },
    });
  }

  async getAgent(id: string): Promise<Agent | undefined> {
    const agent = await db.agent.findUnique({
      where: { id },
    });
    return agent || undefined;
  }

  async createAgent(insertAgent: InsertAgent): Promise<Agent> {
    return await db.agent.create({
      data: insertAgent,
    });
  }

  async updateAgent(
    id: string,
    updates: Partial<InsertAgent>
  ): Promise<Agent | undefined> {
    try {
      return await db.agent.update({
        where: { id },
        data: { ...updates, updatedAt: new Date() },
      });
    } catch (error) {
      return undefined;
    }
  }

  async deleteAgent(id: string): Promise<boolean> {
    try {
      await db.agent.delete({
        where: { id },
      });
      return true;
    } catch (error) {
      return false;
    }
  }

  // Custom tool operations
  async getAllCustomTools(): Promise<CustomTool[]> {
    return await db.customTool.findMany({
      orderBy: { createdAt: "desc" },
    });
  }

  async getCustomTool(id: string): Promise<CustomTool | undefined> {
    const tool = await db.customTool.findUnique({
      where: { id },
    });
    return tool || undefined;
  }

  async createCustomTool(insertTool: InsertCustomTool): Promise<CustomTool> {
    return await db.customTool.create({
      data: insertTool,
    });
  }

  async deleteCustomTool(id: string): Promise<boolean> {
    try {
      await db.customTool.delete({
        where: { id },
      });
      return true;
    } catch (error) {
      return false;
    }
  }

  // Workflow operations
  async getAllWorkflows(): Promise<Workflow[]> {
    return await db.workflow.findMany({
      orderBy: { updatedAt: "desc" },
    });
  }

  async getWorkflow(id: string): Promise<Workflow | undefined> {
    const workflow = await db.workflow.findUnique({
      where: { id },
    });
    return workflow || undefined;
  }

  async createWorkflow(insertWorkflow: InsertWorkflow): Promise<Workflow> {
    return await db.workflow.create({
      data: insertWorkflow,
    });
  }

  async updateWorkflow(
    id: string,
    updates: Partial<InsertWorkflow>
  ): Promise<Workflow | undefined> {
    try {
      return await db.workflow.update({
        where: { id },
        data: { ...updates, updatedAt: new Date() },
      });
    } catch (error) {
      return undefined;
    }
  }

  async deleteWorkflow(id: string): Promise<boolean> {
    try {
      await db.workflow.delete({
        where: { id },
      });
      return true;
    } catch (error) {
      return false;
    }
  }

  async getUser(id: string): Promise<User | undefined> {
    const user = await db.user.findUnique({
      where: { id },
    });
    return user || undefined;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    return await db.user.upsert({
      where: { id: userData.id },
      update: {
        ...userData,
        updatedAt: new Date(),
      },
      create: userData,
    });
  }
}

export const storage = new DatabaseStorage();
