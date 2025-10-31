"""
ADK Agent Executor

This module executes AI agents using Google's Gemini API.
Implements ADK-style agent patterns using the google-genai library.

Note: Full Google ADK (google-adk package) support with multi-agent
orchestration requires additional system dependencies. This implementation
provides real Gemini execution with tool support using google-genai.
"""

import os
import sys
import json
import time
from typing import Dict, List, Any

def execute_agent(agent_config: Dict[str, Any], message: str, conversation_history: List[Dict[str, str]] = None) -> Dict[str, Any]:
    """
    Execute an AI agent with the given message using Google Gemini.
    
    Args:
        agent_config: Agent configuration
        message: User message to process
        conversation_history: Previous conversation messages
    
    Returns:
        Dict containing response and execution metadata
    """
    start_time = time.time()
    
    try:
        # Check if API key is available
        api_key = os.environ.get("GOOGLE_API_KEY")
        if not api_key:
            return {
                "error": "GOOGLE_API_KEY not configured",
                "response": "API key not set. Please configure GOOGLE_API_KEY environment variable to use real Gemini execution.",
                "simulated": True,
                "executionTime": int((time.time() - start_time) * 1000)
            }
        
        # Import google-genai library
        try:
            from google import genai
            from google.genai import types
        except ImportError as e:
            return {
                "error": f"Google GenAI library not available: {str(e)}",
                "response": "Google GenAI library not installed. Please run: pip install google-genai",
                "simulated": True,
                "executionTime": int((time.time() - start_time) * 1000)
            }
        
        # Get agent configuration
        agent_type = agent_config.get("type", "llm")
        model = agent_config.get("model", "gemini-2.5-flash")  # Default to best price-performance model
        instruction = agent_config.get("instruction", "You are a helpful AI assistant.")
        tool_configs = agent_config.get("tools", [])
        
        # Initialize client
        client = genai.Client(api_key=api_key)
        
        # Build tool configurations
        tool_objects = []
        for tool in tool_configs:
            tool_name = tool.get("name", "")
            try:
                if tool_name == "google_search":
                    tool_objects.append(types.Tool(google_search=types.GoogleSearch()))
                elif tool_name == "code_execution":
                    tool_objects.append(types.Tool(code_execution=types.CodeExecution()))
            except Exception:
                # Tool not available or error in configuration
                pass
        
        # Execute based on agent type
        if agent_type == "llm":
            # Build configuration
            config = {
                'system_instruction': instruction,
            }
            if tool_objects:
                config['tools'] = tool_objects
            
            # Build contents from conversation history if provided
            contents = []
            if conversation_history:
                for msg in conversation_history:
                    role = msg.get("role", "user")
                    content = msg.get("content", "")
                    # Map roles to Gemini format
                    gemini_role = "model" if role == "assistant" else "user"
                    contents.append(types.Content(role=gemini_role, parts=[types.Part(text=content)]))
            
            # Add current message
            contents.append(types.Content(role="user", parts=[types.Part(text=message)]))
            
            # Execute with Gemini
            response = client.models.generate_content(
                model=model,
                contents=contents,
                config=config
            )
            
            execution_time = int((time.time() - start_time) * 1000)
            
            # Extract tool calls from response
            tool_calls = []
            try:
                if response.function_calls:
                    for fc in response.function_calls:
                        tool_calls.append({
                            "tool": fc.name,
                            "input": dict(fc.args) if hasattr(fc, 'args') else {},
                            "output": None  # Output would require manual execution loop
                        })
            except AttributeError:
                # No function calls in response
                pass
            
            return {
                "response": response.text,
                "model": model,
                "toolCalls": tool_calls,
                "executionTime": execution_time,
                "simulated": False
            }
        else:
            # For non-LLM types (sequential, parallel, loop)
            # These require full ADK orchestration framework
            return {
                "response": f"Multi-agent workflows ('{agent_type}') require the full Google ADK framework. Currently supporting LLM agents with real Gemini execution. Create an LLM agent to test live AI responses.",
                "simulated": True,
                "executionTime": int((time.time() - start_time) * 1000)
            }
            
    except Exception as e:
        error_msg = str(e)
        execution_time = int((time.time() - start_time) * 1000)
        
        # Check for common errors
        if "API_KEY_INVALID" in error_msg or "INVALID_ARGUMENT" in error_msg:
            error_response = f"Invalid API key. Please check your GOOGLE_API_KEY configuration.\n\nError: {error_msg}"
        elif "PERMISSION_DENIED" in error_msg:
            error_response = f"Permission denied. Please check your API key has access to Gemini API.\n\nError: {error_msg}"
        else:
            error_response = f"Error executing agent: {error_msg}"
        
        return {
            "error": error_msg,
            "response": error_response,
            "simulated": True,
            "executionTime": execution_time
        }


if __name__ == "__main__":
    # CLI interface for testing
    if len(sys.argv) > 1:
        config_json = sys.argv[1]
        message = sys.argv[2] if len(sys.argv) > 2 else "Hello"
        history_json = sys.argv[3] if len(sys.argv) > 3 else "[]"
        
        config = json.loads(config_json)
        history = json.loads(history_json)
        result = execute_agent(config, message, history)
        print(json.dumps(result))
