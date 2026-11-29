feat: Implement AI Agent with MCP Tools, Custom Tools, and Email Integration

This PR adds comprehensive MCP (Model Context Protocol) support to the AI assistant, enabling:
- Connection to external MCP servers (Jira, GitHub, custom servers)
- Custom tool framework for the AI agent
- Email notifications for agent output
- MCP connection management UI in Settings

## Backend Changes (pod-mac-vite/pod-backend/)

### New Files:
- src/types/mcp.types.ts - Complete MCP type definitions (tools, resources, prompts, connections)
- src/services/mcpClient.ts - MCP client supporting HTTP/SSE/STDIO transports
- src/services/mcpToolRegistry.ts - Registry for managing multiple MCP server connections
- src/services/agentService.ts - Agent orchestration with local + MCP tools
- src/routes/mcp.ts - REST API endpoints for MCP management
- src/config/constants.ts - Project constants for local tools

### Modified Files:
- src/config/env.ts - Added MCP_CONNECTIONS env var parsing
- src/index.ts - Auto-connect MCP servers on startup, graceful shutdown
- src/routes/index.ts - Mount MCP routes at /api/mcp
- src/services/emailService.ts - Added sendAgentOutput() for email notifications
- .env.example - Added MCP_CONNECTIONS configuration example

## Frontend Changes (pod-mac-vite/pod/)

### New Files:
- src/types/mcp.types.ts - MCP type definitions for frontend
- src/services/mcpService.ts - Frontend API client for MCP endpoints
- src/components/MCPManager.tsx - Full-featured MCP connection management UI

### Modified Files:
- src/config/api.config.ts - Added MCP API endpoints
- src/services/chatService.ts - Fetches MCP tools, combines with local tools
- src/services/api.ts - Fixed type safety for error handling
- src/App.tsx - Fixed storage type safety
- components/apps/Settings.tsx - Added MCP Tools tab with MCPManager
- components/apps/Browser.tsx - Fixed optional chaining for techStack
- components/apps/PongGame.tsx - Fixed mobile detection type safety
- vite.config.ts - Fixed manualChunks and __dirname usage

## Package Updates:
- Added @modelcontextprotocol/sdk to both frontend and backend
- Updated all packages to latest versions via npm-check-updates

## Testing:
- All TypeScript type checks pass
- All builds pass
- All 15 tests pass (9 frontend + 6 backend)
- Verified server starts and health endpoint works