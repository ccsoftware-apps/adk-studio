# ADK Agent Builder

> **Build AI Agents Visually** - A no-code platform for creating, configuring, and testing AI agents using Google's Agent Development Kit (ADK) and Gemini models.

[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18.3-61dafb)](https://reactjs.org/)
[![Express](https://img.shields.io/badge/Express-4.21-green)](https://expressjs.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

## 🌟 Overview

ADK Agent Builder is a comprehensive web application that democratizes AI agent development. It provides a visual, developer-focused interface for building LLM agents, workflow agents (Sequential, Parallel, Loop), managing tools, testing with real Gemini API execution, and generating production-ready Python code.

**Key Highlights:**

- 🎨 **Visual Agent Builder** - Drag-and-drop interface for creating agents
- 🤖 **Multi-Agent Workflows** - Orchestrate complex agent interactions
- 🛠️ **Tool Integration** - Built-in tools (Google Search, Code Execution) + custom tools
- 🧪 **Live Testing** - Real-time agent testing with actual Gemini API execution
- 💻 **Python Code Generation** - Export agents as production-ready code using modern `uv` package manager
- 📦 **Export/Import** - Backup, share, and migrate agents as JSON files
- 🔐 **Authentication** - Secure login with Google, GitHub, Apple, X, and email/password

## ✨ Features

### Current Implementation

#### 🎯 Core Features

- **Agent Management**

  - Create, edit, and delete AI agents
  - Support for 5 agent types: LLM, Sequential, Parallel, Loop, and Custom
  - Configure agents with instructions, model selection, and tool integration
  - Real-time testing via chat interface
  - Export agents as Python code or JSON

- **Model Support**

  - Gemini 2.5 Pro (State-of-the-art thinking model)
  - Gemini 2.5 Flash (Best price-performance)
  - Gemini 2.5 Flash Lite (Lightweight and fast)
  - Gemini 2.0 Flash (Previous generation)

- **Tool Library**

  - **Google Services:** Google Search, Code Execution
  - **Database Tools:** BigQuery, Bigtable, Spanner
  - **Third-Party:** GitHub, Hugging Face
  - **Custom Tools:** Create your own Python-based tools with parameters

- **Visual Workflow Builder**

  - Drag-and-drop canvas using React Flow
  - Create multi-agent orchestration workflows
  - Connect agents in sequential, parallel, or custom flows
  - Visual representation of agent execution paths
  - Export workflows as JSON or Python code

- **Code Generation**

  - Modern Python code using `uv` package manager
  - Generates `pyproject.toml` instead of deprecated `requirements.txt`
  - Includes `.env.example`, `.gitignore`, and README
  - Production-ready code with proper error handling
  - Monaco Editor integration for syntax highlighting

- **Authentication & Security**

  - Multiple login providers: Google, GitHub, Apple, X, Email/Password
  - Session-based authentication with PostgreSQL
  - Secure session management with environment-based cookie settings

- **Landing Page**
  - Engaging marketing page with Agent SDK-inspired animations
  - Animated flowchart visualizations
  - Feature showcase and model information
  - Open source section with GitHub references

#### 🗄️ Data Persistence

- PostgreSQL database with Drizzle ORM
- All agents, tools, workflows, users, and sessions persist across restarts
- Type-safe database queries
- Auto-generated UUID primary keys

#### 🎨 UI/UX

- Developer-focused design inspired by Linear, VS Code, and Vercel
- Dark mode support
- Responsive design (desktop and mobile)
- Shadcn UI components with Radix primitives
- Real-time form validation with Zod
- Monaco Editor for code editing
- Framer Motion animations

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18+ (20 recommended)
- **PostgreSQL** database (local or hosted like Neon, Supabase)
- **Python** 3.10+ (for agent execution)
- **Google Gemini API Key** ([Get one here](https://aistudio.google.com/app/apikey))

### Installation

1. **Clone the repository**

   ```bash
   git clone <your-repo-url>
   cd adk-agent-builder
   ```

2. **Install Node.js dependencies**

   ```bash
   npm install
   ```

3. **Install Python dependencies**
   ```bash
   pip install google-genai
   # OR using uv (recommended)
   uv pip install google-genai
   ```

### Database Setup

1. **Provision a PostgreSQL database**

   - Local: Install PostgreSQL and create a database
   - Cloud: Use Neon, Supabase, or any PostgreSQL provider

2. **Set the DATABASE_URL**

   ```bash
   export DATABASE_URL="postgresql://user:password@host:port/database"
   ```

3. **Push the schema to your database**

   ```bash
   npm run db:push
   ```

   This will create all necessary tables:

   - `agents` - AI agent configurations
   - `custom_tools` - User-created tools
   - `workflows` - Multi-agent workflow definitions
   - `users` - User accounts
   - `sessions` - Authentication sessions

### Environment Variables

Create a `.env` file in the root directory:

```bash
# Database (Required)
DATABASE_URL="postgresql://user:password@host:port/database"

# Google Gemini API (Required for agent execution)
GOOGLE_API_KEY="your-gemini-api-key"

# Server Configuration (Optional)
NODE_ENV="development"  # or "production"
PORT="5000"            # Default: 5000
```

#### Getting Your API Keys

**Google Gemini API Key:**

1. Visit [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy the key and add it to your `.env` file

**Session Secret:**
Generate a secure random string (min 32 characters):

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Running the Application

#### Development Mode

```bash
npm run dev
```

This starts:

- Express backend on port 5000
- Vite frontend dev server (proxied through Express)
- Hot-reload for both frontend and backend

Open [http://localhost:5000](http://localhost:5000) in your browser.

#### Production Build

```bash
# Build the application
npm run build

# Start the production server
npm start
```

#### Database Migrations

```bash
# Push schema changes to the database
npm run db:push

# Force push (if data loss warnings occur)
npm run db:push -- --force
```

## 🛠️ Tech Stack

### Frontend

- **React 18** - UI library
- **TypeScript** - Type safety
- **Wouter** - Lightweight routing
- **TanStack Query** - Data fetching and caching
- **Tailwind CSS** - Utility-first styling
- **Shadcn UI** - Component library (Radix primitives)
- **React Hook Form + Zod** - Form handling and validation
- **Monaco Editor** - Code editor with syntax highlighting
- **React Flow** - Visual workflow builder
- **Framer Motion** - Animations
- **Lucide React** - Icons

### Backend

- **Express.js** - Web server
- **PostgreSQL** - Database
- **Drizzle ORM** - Type-safe database queries
- **Passport.js** - Authentication
- **OpenID Connect** - Authentication protocol
- **Python** - Agent execution runtime

### Development

- **Vite** - Build tool and dev server
- **TypeScript** - Type checking
- **ESBuild** - Fast builds
- **Drizzle Kit** - Database migrations

## 📚 API Reference

### Agents

| Endpoint                 | Method | Description                |
| ------------------------ | ------ | -------------------------- |
| `/api/agents`            | GET    | List all agents            |
| `/api/agents/:id`        | GET    | Get agent by ID            |
| `/api/agents`            | POST   | Create new agent           |
| `/api/agents/:id`        | PATCH  | Update agent               |
| `/api/agents/:id`        | DELETE | Delete agent               |
| `/api/agents/execute`    | POST   | Execute agent with message |
| `/api/agents/:id/export` | GET    | Export agent as JSON       |
| `/api/agents/import`     | POST   | Import agent from JSON     |

### Custom Tools

| Endpoint                       | Method | Description           |
| ------------------------------ | ------ | --------------------- |
| `/api/tools`                   | GET    | List all custom tools |
| `/api/tools`                   | POST   | Create custom tool    |
| `/api/tools/:id`               | DELETE | Delete custom tool    |
| `/api/custom-tools/:id/export` | GET    | Export tool as JSON   |
| `/api/custom-tools/import`     | POST   | Import tool from JSON |

### Workflows

| Endpoint                     | Method | Description               |
| ---------------------------- | ------ | ------------------------- |
| `/api/workflows`             | GET    | List all workflows        |
| `/api/workflows/:id`         | GET    | Get workflow by ID        |
| `/api/workflows`             | POST   | Create workflow           |
| `/api/workflows/:id`         | PATCH  | Update workflow           |
| `/api/workflows/:id`         | DELETE | Delete workflow           |
| `/api/workflows/:id/execute` | POST   | Execute workflow          |
| `/api/workflows/:id/export`  | GET    | Export workflow as JSON   |
| `/api/workflows/import`      | POST   | Import workflow from JSON |

### Code Generation

| Endpoint                | Method | Description                    |
| ----------------------- | ------ | ------------------------------ |
| `/api/codegen/:agentId` | GET    | Generate Python code for agent |

### Authentication

| Endpoint         | Method | Description         |
| ---------------- | ------ | ------------------- |
| `/api/login`     | GET    | Initiate login flow |
| `/api/callback`  | GET    | OAuth callback      |
| `/api/logout`    | POST   | Logout user         |
| `/api/auth/user` | GET    | Get current user    |

## ✅ What's Implemented

### Fully Functional

- ✅ Agent CRUD operations (Create, Read, Update, Delete)
- ✅ Custom tool creation with Python code editor
- ✅ Workflow builder with visual canvas
- ✅ Real-time agent testing with Gemini API
- ✅ Python code generation (modern `uv` + `pyproject.toml`)
- ✅ Export/Import system for agents, tools, and workflows
- ✅ Authentication with multiple providers
- ✅ Landing page with animations
- ✅ Database persistence (PostgreSQL + Drizzle ORM)
- ✅ Responsive UI with dark mode
- ✅ Form validation with Zod
- ✅ Monaco Editor for code editing
- ✅ Session management

### Partially Implemented

- ⚠️ **Agent Execution** - Works with `google-genai` library for LLM agents with tools (Google Search, Code Execution). Full ADK multi-agent orchestration requires additional setup.
- ⚠️ **Tool Support** - Google Search and Code Execution work. Database tools (BigQuery, Bigtable, Spanner) and third-party tools (GitHub, Hugging Face) are defined but require proper ADK implementation.
- ⚠️ **Workflow Execution** - Visual builder works, but execution engine needs full ADK integration for complex orchestration.

## 🚧 Known Limitations & What Needs to Be Done

### Critical Items

1. **Full Google ADK Integration**

   - Current implementation uses `google-genai` for basic LLM execution
   - Full ADK package (`google-adk`) requires system dependencies not available in all environments
   - Multi-agent orchestration (Sequential, Parallel, Loop agents) needs ADK runtime
   - **Solution:** Implement ADK runtime container or use ADK-compatible environment

2. **Database Tool Implementation**

   - BigQuery, Bigtable, and Spanner tools are defined but not connected
   - Need proper ADK tool implementations for each database service
   - Requires GCP project configuration and credentials
   - **Solution:** Implement ADK database tool adapters

3. **Third-Party Tool Integration**

   - GitHub and Hugging Face tools need API integration
   - Requires secure credential management for user tokens
   - **Solution:** Implement OAuth flows for third-party tools

4. **Workflow Execution Engine**

   - Visual workflow builder is complete
   - Execution engine needs full ADK orchestration support
   - Handle node execution order, data passing, error handling
   - **Solution:** Implement ADK workflow executor with proper state management

5. **Custom Tool Execution**
   - Custom tools can be created and saved
   - Actual execution of custom Python code needs sandboxed environment
   - Security concerns with running arbitrary code
   - **Solution:** Implement secure Python sandbox or use ADK's tool execution framework

### Nice-to-Have Improvements

6. **User-Specific Data**

   - Currently all users see all agents/tools/workflows
   - Need to filter data by user ID
   - Add user ownership to database schema
   - **Solution:** Add `userId` foreign key to agents, tools, workflows tables

7. **Conversation History**

   - Agent testing doesn't persist conversation history
   - Each test starts a fresh conversation
   - **Solution:** Add conversations table and store message history

8. **Real-time Collaboration**

   - Multiple users can't collaborate on the same agent/workflow
   - **Solution:** Implement WebSocket updates for real-time collaboration

9. **Agent Versioning**

   - No version control for agent configurations
   - Can't roll back to previous versions
   - **Solution:** Add version history table and rollback functionality

10. **Rate Limiting & Quota Management**

    - No rate limiting on API calls
    - No quota tracking for Gemini API usage
    - **Solution:** Implement rate limiting middleware and usage tracking

11. **Error Handling & Logging**

    - Basic error handling exists
    - No structured logging or error tracking
    - **Solution:** Add Winston/Pino logging and error monitoring (Sentry)

12. **Testing**

    - No unit tests or integration tests
    - End-to-end tests are minimal
    - **Solution:** Add Jest/Vitest for unit tests, Playwright for E2E

13. **Documentation**
    - API documentation is basic
    - No user guides or tutorials
    - **Solution:** Add Swagger/OpenAPI docs, create user documentation

## 🔮 Future Enhancement Ideas

### Features

- **Agent Marketplace** - Share and discover agents created by the community
- **Template Library** - Pre-built agent templates for common use cases
- **Agent Analytics** - Track usage, performance, and costs
- **Batch Processing** - Run agents on multiple inputs
- **Scheduled Agents** - Run agents on a schedule (cron jobs)
- **API Keys Management** - UI for managing third-party API credentials
- **Agent Deployment** - Deploy agents as standalone APIs
- **Monitoring Dashboard** - Real-time monitoring of agent execution
- **Cost Tracking** - Track Gemini API costs per agent
- **Team Collaboration** - Organizations, teams, and role-based access

### Technical Improvements

- **Caching Layer** - Redis for response caching
- **Queue System** - Bull/BullMQ for background jobs
- **File Storage** - S3/GCS for storing generated code and exports
- **Observability** - OpenTelemetry for distributed tracing
- **A/B Testing** - Test different agent configurations
- **Model Fine-tuning** - Upload datasets for fine-tuning Gemini models
- **Vector Database** - Add Pinecone/Weaviate for RAG capabilities
- **Multi-tenancy** - Isolated environments for enterprise customers

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

### Development Workflow

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Code Style

- Use TypeScript for all new code
- Follow existing code conventions
- Run `npm run check` to verify TypeScript types
- Use Prettier for code formatting
- Write meaningful commit messages

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- [Google Gemini](https://deepmind.google/technologies/gemini/) - LLM models
- [Google ADK](https://cloud.google.com/vertex-ai/generative-ai/docs/agent-builder) - Agent Development Kit
- [Shadcn UI](https://ui.shadcn.com/) - Beautiful UI components

## 🔗 Links

- **Demo:** [Add your deployment URL here]
- **Documentation:** [Add docs link]
- **Issues:** [GitHub Issues](your-repo-url/issues)
- **Discussions:** [GitHub Discussions](your-repo-url/discussions)

## 📧 Support

For support, email [your-email] or open an issue on GitHub.

---

Built with ❤️ using Google's Agent Development Kit and Gemini models.
