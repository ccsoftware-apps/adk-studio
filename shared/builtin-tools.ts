import { BuiltInTool } from "./schema";

export const builtInTools: BuiltInTool[] = [
  // Gemini tools
  {
    id: "google_search",
    name: "google_search",
    displayName: "Google Search",
    description: "Perform web searches using Google Search with Gemini",
    category: "google",
    icon: "Search",
    requiresConfig: false,
  },
  {
    id: "code_execution",
    name: "code_execution",
    displayName: "Code Execution",
    description: "Execute code using Gemini models",
    category: "google",
    icon: "Code2",
    requiresConfig: false,
  },
  // Database tools
  {
    id: "bigquery",
    name: "bigquery",
    displayName: "BigQuery",
    description: "Connect with BigQuery to retrieve data and perform analysis",
    category: "database",
    icon: "Database",
    requiresConfig: true,
    configSchema: {
      projectId: "string",
      datasetId: "string",
    },
  },
  {
    id: "bigtable",
    name: "bigtable",
    displayName: "Bigtable",
    description: "Interact with Bigtable to retrieve data and execute SQL",
    category: "database",
    icon: "Table",
    requiresConfig: true,
    configSchema: {
      projectId: "string",
      instanceId: "string",
    },
  },
  {
    id: "spanner",
    name: "spanner",
    displayName: "Spanner",
    description: "Interact with Spanner to retrieve data, search, and execute SQL",
    category: "database",
    icon: "Database",
    requiresConfig: true,
    configSchema: {
      projectId: "string",
      instanceId: "string",
      databaseId: "string",
    },
  },
  // Third-party tools
  {
    id: "github",
    name: "github",
    displayName: "GitHub",
    description: "Analyze code, manage issues and PRs, and automate workflows",
    category: "third-party",
    icon: "Github",
    requiresConfig: true,
    configSchema: {
      token: "string",
      repository: "string",
    },
  },
  {
    id: "huggingface",
    name: "huggingface",
    displayName: "Hugging Face",
    description: "Access models, datasets, research papers, and AI tools",
    category: "third-party",
    icon: "Brain",
    requiresConfig: true,
    configSchema: {
      apiToken: "string",
    },
  },
];

export const toolCategoryLabels: Record<string, string> = {
  google: "Google Services",
  database: "Database Tools",
  "third-party": "Third-Party",
  custom: "Custom Functions",
};
