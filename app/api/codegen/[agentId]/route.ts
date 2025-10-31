import { NextRequest, NextResponse } from "next/server";
import { storage } from "../../../../lib/storage";
import type { GeneratedCode } from "../../../../shared/schema";

export async function GET(
  request: NextRequest,
  { params }: { params: { agentId: string } }
) {
  try {
    const agent = await storage.getAgent(params.agentId);
    if (!agent) {
      return NextResponse.json({ error: "Agent not found" }, { status: 404 });
    }

    const projectName = agent.name.toLowerCase().replace(/\s+/g, "_");
    const toolsImport = agent.tools && agent.tools.length > 0
      ? `\nfrom typing import Dict, Any\n# Import tools as needed\n# from .tools import tool1, tool2`
      : "";

    const toolsList = agent.tools && agent.tools.length > 0
      ? `[${agent.tools.map(t => t.name).join(", ")}]`
      : "[]";

    const agentPy = `"""${agent.name} - AI Agent using Google ADK"""
from google.adk.agents.llm_agent import Agent
from dotenv import load_dotenv
import os${toolsImport}

# Load environment variables
load_dotenv()


def get_current_time(city: str) -> Dict[str, Any]:
    """Returns the current time in a specified city.
    
    Args:
        city: Name of the city
        
    Returns:
        Dictionary with status, city, and time
    """
    # Implement your tool logic here
    return {"status": "success", "city": city, "time": "10:30 AM"}


# Initialize the agent
root_agent = Agent(
    model="${agent.model || "gemini-2.0-flash-exp"}",
    name="${agent.name}",
    description="${agent.description || ""}",
    instruction="""${agent.instruction || "You are a helpful assistant."}""",
    tools=${toolsList},
)


def main() -> None:
    """Main entry point for the agent."""
    api_key = os.getenv("GOOGLE_API_KEY")
    if not api_key:
        raise ValueError("GOOGLE_API_KEY environment variable is required")
    
    print(f"Agent '{root_agent.name}' initialized successfully")
    print(f"Model: {root_agent.model}")
    print(f"Tools: {len(root_agent.tools or [])}")


if __name__ == "__main__":
    main()
`;

    const pyprojectToml = `[project]
name = "${projectName}"
version = "0.1.0"
description = "${agent.description || "An AI agent built with Google's Agent Development Kit (ADK)"}"
readme = "README.md"
requires-python = ">=3.10"
dependencies = [
    "google-adk>=0.2.0",
    "python-dotenv>=1.0.0",
]

[project.optional-dependencies]
dev = [
    "pytest>=7.4.0",
    "pytest-asyncio>=0.21.0",
    "black>=23.0.0",
    "ruff>=0.1.0",
]

[build-system]
requires = ["hatchling"]
build-backend = "hatchling.build"

[tool.black]
line-length = 100
target-version = ["py310", "py311", "py312"]

[tool.ruff]
line-length = 100
target-version = "py310"
select = ["E", "F", "I", "N", "W", "UP"]
ignore = []

[tool.pytest.ini_options]
testpaths = ["tests"]
asyncio_mode = "auto"
`;

    const envExample = `# Google AI API Key (Required)
GOOGLE_API_KEY=your_api_key_here

# Optional: Google Cloud Project ID
# GOOGLE_CLOUD_PROJECT=your_project_id

# Optional: Log level
# LOG_LEVEL=INFO
`;

    const gitignore = `# Python
__pycache__/
*.py[cod]
*$py.class
*.so
.Python
build/
develop-eggs/
dist/
downloads/
eggs/
.eggs/
lib/
lib64/
parts/
sdist/
var/
wheels/
*.egg-info/
.installed.cfg
*.egg

# Virtual environments
.env
.venv
env/
venv/
ENV/
env.bak/
venv.bak/
.uv/

# IDEs
.vscode/
.idea/
*.swp
*.swo
*~

# OS
.DS_Store
Thumbs.db

# Testing
.pytest_cache/
.coverage
htmlcov/
`;

    const readme = `# ${agent.name}

${agent.description || "An AI agent built with Google's Agent Development Kit (ADK)"}

## Prerequisites

- Python 3.10 or higher
- [uv](https://docs.astral.sh/uv/) - Fast Python package installer

## Setup

### 1. Install uv (if not already installed)

\`\`\`bash
# macOS/Linux
curl -LsSf https://astral.sh/uv/install.sh | sh

# Windows
powershell -c "irm https://astral.sh/uv/install.ps1 | iex"
\`\`\`

### 2. Create virtual environment and install dependencies

\`\`\`bash
# Create virtual environment
uv venv

# Activate virtual environment
# On macOS/Linux:
source .venv/bin/activate
# On Windows:
.venv\\Scripts\\activate

# Install dependencies
uv pip install -e .

# Or install with dev dependencies
uv pip install -e ".[dev]"
\`\`\`

### 3. Configure environment variables

\`\`\`bash
cp .env.example .env
# Edit .env and add your GOOGLE_API_KEY
\`\`\`

### 4. Run the agent

\`\`\`bash
# Using Python directly
python ${projectName}.py

# Or using ADK CLI
adk run ${projectName}
\`\`\`

## Testing with ADK Web Interface

You can test your agent using the ADK web interface:

\`\`\`bash
adk web --port 8000
\`\`\`

Then visit http://localhost:8000 and select your agent.

## Development

### Code formatting

\`\`\`bash
# Format code with black
uv run black .

# Lint with ruff
uv run ruff check .
\`\`\`

### Running tests

\`\`\`bash
uv run pytest
\`\`\`

## Agent Configuration

- **Type**: ${agent.type}
- **Model**: ${agent.model || "gemini-2.0-flash-exp"}
- **Tools**: ${agent.tools?.length || 0} configured

## Project Structure

\`\`\`
.
├── ${projectName}.py       # Main agent file
├── pyproject.toml           # Project configuration
├── .env.example             # Environment variables template
├── .env                     # Your environment variables (not in git)
├── .gitignore              # Git ignore file
└── README.md               # This file
\`\`\`

## Learn More

- [ADK Documentation](https://google.github.io/adk-docs/)
- [uv Documentation](https://docs.astral.sh/uv/)
- [Agent Types](https://google.github.io/adk-docs/agents/)
- [Tools](https://google.github.io/adk-docs/tools/)
`;

    const generatedCode: GeneratedCode = {
      agentPy,
      requirements: [], // Deprecated in favor of pyproject.toml
      envExample,
      readme,
      pyprojectToml,
      gitignore,
    };

    return NextResponse.json(generatedCode);
  } catch (error) {
    console.error("Code generation error:", error);
    return NextResponse.json(
      { error: "Failed to generate code" },
      { status: 500 }
    );
  }
}