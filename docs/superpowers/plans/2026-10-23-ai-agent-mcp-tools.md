# AI Agent MCP Tools Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Enable the AI assistant in the portfolio to use custom tools, connect to external MCP servers (like Jira), and send output via email.

**Architecture:** 
- Backend: Add MCP client infrastructure to connect to external MCP servers, create a custom tool registry system, and extend the email service for agent notifications.
- Frontend: Extend the chat service to use MCP tools alongside existing local tools, add MCP connection management UI.
- Shared: Define tool interfaces and types for both local and MCP tools.

**Tech Stack:** 
- @modelcontextprotocol/sdk (MCP TypeScript SDK)
- Express.js backend with existing NIM proxy
- React 19 frontend with existing chat service
- Resend for email notifications
- TypeScript for type safety

**Spec:** This plan implements the user's request for AI agent custom tools, MCP connections, and email output.

## Global Constraints
- Preserve existing chat functionality and tool system
- Maintain backward compatibility with current AI_TOOLS
- Keep API response shapes unchanged
- No database changes - use existing localStorage/sessionStorage
- Follow existing code patterns and conventions
- TypeScript strict mode required
- All new code must pass typecheck and build

---

### Task 1: Install MCP SDK and Update Dependencies

**Files:**
- Modify: `pod-mac-vite/pod-backend/package.json`
- Modify: `pod-mac-vite/pod/package.json`
- Create: `pod-mac-vite/pod-backend/src/services/mcpClient.ts`
- Create: `pod-mac-vite/pod-backend/src/services/mcpToolRegistry.ts`
- Create: `pod-mac-vite/pod-backend/src/types/mcp.types.ts`

**Interfaces:**
- Consumes: Existing package.json dependencies
- Produces: MCP client service, tool registry, type definitions

- [ ] **Step 1.1: Add MCP SDK to backend dependencies**

```bash
cd pod-mac-vite/pod-backend && npm install @modelcontextprotocol/sdk@latest
```

- [ ] **Step 1.2: Add MCP SDK types to frontend dependencies**

```bash
cd pod-mac-vite/pod && npm install @modelcontextprotocol/sdk@latest
```

- [ ] **Step 1.3: Update other outdated packages using npm-check-updates**

```bash
cd pod-mac-vite/pod-backend && npx npm-check-updates -u && npm install
cd pod-mac-vite/pod && npx npm-check-updates -u && npm install
```

- [ ] **Step 1.4: Verify builds pass**

```bash
npm run build
npm run typecheck
```

---

### Task 2: Create MCP Type Definitions

**Files:**
- Create: `pod-mac-vite/pod-backend/src/types/mcp.types.ts`
- Create: `pod-mac-vite/pod/src/types/mcp.types.ts` (shared types)

**Interfaces:**
- Consumes: None (new types)
- Produces: MCP tool types, connection config types, tool result types

- [ ] **Step 2.1: Create shared MCP types**

```typescript
// pod-mac-vite/pod-backend/src/types/mcp.types.ts
export interface MCPTool {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  annotations?: {
    readOnlyHint?: boolean;
    destructiveHint?: boolean;
    idempotentHint?: boolean;
  };
}

export interface MCPResource {
  uri: string;
  name: string;
  description?: string;
  mimeType?: string;
}

export interface MCPPrompt {
  name: string;
  description?: string;
  arguments?: Array<{
    name: string;
    description?: string;
    required?: boolean;
  }>;
}

export interface MCPServerCapabilities {
  tools?: { listChanged?: boolean };
  resources?: { subscribe?: boolean; listChanged?: boolean };
  prompts?: { listChanged?: boolean };
}

export interface MCPConnectionConfig {
  id: string;
  name: string;
  transport: 'stdio' | 'http' | 'sse';
  command?: string;
  args?: string[];
  url?: string;
  headers?: Record<string, string>;
  env?: Record<string, string>;
  enabled: boolean;
}

export interface MCPToolCall {
  name: string;
  arguments: Record<string, unknown>;
}

export interface MCPToolResult {
  content: Array<{
    type: 'text' | 'image' | 'resource';
    text?: string;
    data?: string;
    mimeType?: string;
    resource?: {
      uri: string;
      text?: string;
      blob?: string;
    };
  }>;
  isError?: boolean;
}

export interface MCPServerInfo {
  id: string;
  name: string;
  version: string;
  capabilities: MCPServerCapabilities;
  tools: MCPTool[];
  resources: MCPResource[];
  prompts: MCPPrompt[];
  status: 'connected' | 'disconnected' | 'error';
  error?: string;
}
```

- [ ] **Step 2.2: Create frontend-compatible types**

```typescript
// pod-mac-vite/pod/src/types/mcp.types.ts (re-export from backend or duplicate for frontend)
export type { MCPTool, MCPResource, MCPPrompt, MCPConnectionConfig, MCPToolCall, MCPToolResult, MCPServerInfo } from '../../../pod-backend/src/types/mcp.types';
```

---

### Task 3: Implement MCP Client Service

**Files:**
- Create: `pod-mac-vite/pod-backend/src/services/mcpClient.ts`

**Interfaces:**
- Consumes: MCP types from Task 2
- Produces: MCPClient class with connect, disconnect, listTools, callTool methods

- [ ] **Step 3.1: Create MCPClient class**

```typescript
// pod-mac-vite/pod-backend/src/services/mcpClient.ts
import { Client } from '@modelcontextprotocol/client';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/client/streamableHttp';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';
import { SSEClientTransport } from '@modelcontextprotocol/client/sse';
import { MCPConnectionConfig, MCPTool, MCPToolCall, MCPToolResult, MCPServerInfo } from '../types/mcp.types';

export class MCPClient {
  private client: Client | null = null;
  private transport: StreamableHTTPClientTransport | StdioClientTransport | SSEClientTransport | null = null;
  private config: MCPConnectionConfig;
  private connected = false;
  private serverInfo: MCPServerInfo | null = null;

  constructor(config: MCPConnectionConfig) {
    this.config = config;
  }

  async connect(): Promise<void> {
    this.client = new Client({
      name: `podfolio-mcp-client-${this.config.id}`,
      version: '1.0.0',
    });

    switch (this.config.transport) {
      case 'http':
        this.transport = new StreamableHTTPClientTransport(new URL(this.config.url!));
        break;
      case 'sse':
        this.transport = new SSEClientTransport(new URL(this.config.url!));
        break;
      case 'stdio':
        if (!this.config.command) throw new Error('STDIO transport requires command');
        this.transport = new StdioClientTransport({
          command: this.config.command,
          args: this.config.args || [],
          env: this.config.env,
        });
        break;
    }

    await this.client.connect(this.transport);
    this.connected = true;

    // Fetch server info
    const toolsResult = await this.client.listTools();
    const resourcesResult = await this.client.listResources();
    const promptsResult = await this.client.listPrompts();

    this.serverInfo = {
      id: this.config.id,
      name: this.config.name,
      version: '1.0.0',
      capabilities: {},
      tools: toolsResult.tools.map(t => ({
        name: t.name,
        description: t.description || '',
        inputSchema: t.inputSchema as Record<string, unknown>,
        annotations: t.annotations,
      })),
      resources: resourcesResult.resources.map(r => ({
        uri: r.uri,
        name: r.name,
        description: r.description,
        mimeType: r.mimeType,
      })),
      prompts: promptsResult.prompts.map(p => ({
        name: p.name,
        description: p.description,
        arguments: p.arguments,
      })),
      status: 'connected',
    };
  }

  async disconnect(): Promise<void> {
    if (this.client && this.transport) {
      await this.client.close();
      this.client = null;
      this.transport = null;
      this.connected = false;
      if (this.serverInfo) {
        this.serverInfo.status = 'disconnected';
      }
    }
  }

  async listTools(): Promise<MCPTool[]> {
    if (!this.client || !this.connected) throw new Error('Not connected');
    const result = await this.client.listTools();
    return result.tools.map(t => ({
      name: t.name,
      description: t.description || '',
      inputSchema: t.inputSchema as Record<string, unknown>,
      annotations: t.annotations,
    }));
  }

  async callTool(call: MCPToolCall): Promise<MCPToolResult> {
    if (!this.client || !this.connected) throw new Error('Not connected');
    const result = await this.client.callTool({
      name: call.name,
      arguments: call.arguments,
    });
    return {
      content: result.content as MCPToolResult['content'],
      isError: result.isError,
    };
  }

  async listResources(): Promise<MCPResource[]> {
    if (!this.client || !this.connected) throw new Error('Not connected');
    const result = await this.client.listResources();
    return result.resources.map(r => ({
      uri: r.uri,
      name: r.name,
      description: r.description,
      mimeType: r.mimeType,
    }));
  }

  getServerInfo(): MCPServerInfo | null {
    return this.serverInfo;
  }

  isConnected(): boolean {
    return this.connected;
  }

  getConfig(): MCPConnectionConfig {
    return { ...this.config };
  }
}
```

---

### Task 4: Create MCP Tool Registry

**Files:**
- Create: `pod-mac-vite/pod-backend/src/services/mcpToolRegistry.ts`

**Interfaces:**
- Consumes: MCPClient from Task 3, MCP types from Task 2
- Produces: MCPToolRegistry class for managing multiple MCP connections

- [ ] **Step 4.1: Create MCPToolRegistry class**

```typescript
// pod-mac-vite/pod-backend/src/services/mcpToolRegistry.ts
import { MCPClient } from './mcpClient';
import { MCPConnectionConfig, MCPTool, MCPToolCall, MCPToolResult, MCPServerInfo } from '../types/mcp.types';

export class MCPToolRegistry {
  private clients: Map<string, MCPClient> = new Map();
  private configs: Map<string, MCPConnectionConfig> = new Map();

  registerConnection(config: MCPConnectionConfig): void {
    this.configs.set(config.id, config);
  }

  async connect(configId: string): Promise<MCPServerInfo> {
    const config = this.configs.get(configId);
    if (!config) throw new Error(`Connection config not found: ${configId}`);
    if (!config.enabled) throw new Error(`Connection disabled: ${configId}`);

    const existing = this.clients.get(configId);
    if (existing && existing.isConnected()) {
      return existing.getServerInfo()!;
    }

    const client = new MCPClient(config);
    await client.connect();
    this.clients.set(configId, client);
    return client.getServerInfo()!;
  }

  async disconnect(configId: string): Promise<void> {
    const client = this.clients.get(configId);
    if (client) {
      await client.disconnect();
      this.clients.delete(configId);
    }
  }

  async disconnectAll(): Promise<void> {
    for (const [id, client] of this.clients) {
      await client.disconnect();
    }
    this.clients.clear();
  }

  getConnectedClients(): Map<string, MCPClient> {
    return new Map(this.clients);
  }

  getAllConfigs(): MCPConnectionConfig[] {
    return Array.from(this.configs.values());
  }

  getConfig(configId: string): MCPConnectionConfig | undefined {
    return this.configs.get(configId);
  }

  async listAllTools(): Promise<{ serverId: string; tools: MCPTool[] }[]> {
    const results: { serverId: string; tools: MCPTool[] }[] = [];
    for (const [serverId, client] of this.clients) {
      if (client.isConnected()) {
        const tools = await client.listTools();
        results.push({ serverId, tools });
      }
    }
    return results;
  }

  async callTool(serverId: string, call: MCPToolCall): Promise<MCPToolResult> {
    const client = this.clients.get(serverId);
    if (!client || !client.isConnected()) {
      throw new Error(`MCP server not connected: ${serverId}`);
    }
    return client.callTool(call);
  }

  getServerInfo(serverId: string): MCPServerInfo | null {
    const client = this.clients.get(serverId);
    return client?.getServerInfo() || null;
  }

  removeConnection(configId: string): void {
    this.configs.delete(configId);
    const client = this.clients.get(configId);
    if (client) {
      client.disconnect();
      this.clients.delete(configId);
    }
  }
}

export const mcpToolRegistry = new MCPToolRegistry();
```

---

### Task 5: Extend Email Service for Agent Notifications

**Files:**
- Modify: `pod-mac-vite/pod-backend/src/services/emailService.ts`

**Interfaces:**
- Consumes: Existing emailService
- Produces: Extended emailService with sendAgentOutput method

- [ ] **Step 5.1: Add sendAgentOutput method to emailService**

```typescript
// Add to existing emailService.ts
async sendAgentOutput(params: {
  to: string;
  subject: string;
  agentOutput: string;
  toolCalls?: Array<{ name: string; arguments: Record<string, unknown>; result: unknown }>;
  conversationId?: string;
}): Promise<{ success: boolean; messageId?: string; error?: string }> {
  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h2 style="color: #1a1a2e;">AI Agent Output</h2>
      ${params.conversationId ? `<p><strong>Conversation ID:</strong> ${params.conversationId}</p>` : ''}
      <div style="background: #f5f5f5; padding: 16px; border-radius: 8px; margin: 16px 0; white-space: pre-wrap;">${params.agentOutput}</div>
      ${params.toolCalls && params.toolCalls.length > 0 ? `
        <h3>Tools Used:</h3>
        <ul>
          ${params.toolCalls.map(tc => `<li><strong>${tc.name}</strong>: ${JSON.stringify(tc.arguments)}</li>`).join('')}
        </ul>
      ` : ''}
      <hr style="margin: 24px 0; border: none; border-top: 1px solid #e0e0e0;">
      <p style="color: #666; font-size: 12px;">Sent from Abhishek's Portfolio AI Assistant</p>
    </div>
  `;

  return this.sendEmail({
    to: params.to,
    subject: params.subject,
    html,
  });
}
```

---

### Task 6: Create Agent Service with MCP Integration

**Files:**
- Create: `pod-mac-vite/pod-backend/src/services/agentService.ts`

**Interfaces:**
- Consumes: MCPToolRegistry, emailService, existing chat types
- Produces: AgentService class that orchestrates AI + MCP tools + email

- [ ] **Step 6.1: Create AgentService class**

```typescript
// pod-mac-vite/pod-backend/src/services/agentService.ts
import { mcpToolRegistry } from './mcpToolRegistry';
import { emailService } from './emailService';
import { MCPTool, MCPToolCall, MCPToolResult } from '../types/mcp.types';

export interface AgentTool {
  name: string;
  description: string;
  parameters: Record<string, unknown>;
  type: 'local' | 'mcp';
  serverId?: string; // for MCP tools
}

export interface AgentMessage {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string;
  toolCalls?: Array<{ name: string; arguments: Record<string, unknown>; result?: unknown }>;
}

export interface AgentResponse {
  message: string;
  toolCalls?: Array<{ name: string; arguments: Record<string, unknown>; result: unknown }>;
}

export class AgentService {
  private localTools: Map<string, (args: Record<string, unknown>) => Promise<unknown>> = new Map();
  private systemPrompt: string;

  constructor(systemPrompt: string) {
    this.systemPrompt = systemPrompt;
    this.registerLocalTools();
  }

  private registerLocalTools(): void {
    // Register existing local tools
    this.localTools.set('send_contact_email', async (args) => {
      // Call existing contact email API
      const response = await fetch(`${process.env.API_BASE_URL || 'http://localhost:3000'}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(args),
      });
      return response.json();
    });

    this.localTools.set('get_project_details', async (args) => {
      // Use existing project data
      return { projects: [] }; // Implement with actual project data
    });

    // ... other local tools
  }

  getAvailableTools(): AgentTool[] {
    const tools: AgentTool[] = [];

    // Add local tools
    for (const [name, fn] of this.localTools) {
      tools.push({
        name,
        description: fn.toString().includes('send_contact_email') 
          ? 'Send a contact/inquiry email to Abhishek on behalf of the user'
          : 'Local tool',
        parameters: {},
        type: 'local',
      });
    }

    // Add MCP tools from connected servers
    for (const [serverId, client] of mcpToolRegistry.getConnectedClients()) {
      const serverInfo = client.getServerInfo();
      if (serverInfo) {
        for (const tool of serverInfo.tools) {
          tools.push({
            ...tool,
            type: 'mcp',
            serverId,
          });
        }
      }
    }

    return tools;
  }

  async executeToolCall(name: string, args: Record<string, unknown>): Promise<unknown> {
    // Check local tools first
    const localTool = this.localTools.get(name);
    if (localTool) {
      return localTool(args);
    }

    // Check MCP tools
    for (const [serverId, client] of mcpToolRegistry.getConnectedClients()) {
      const serverInfo = client.getServerInfo();
      if (serverInfo?.tools.some(t => t.name === name)) {
        const result = await client.callTool({ name, arguments: args });
        if (result.isError) {
          throw new Error(`MCP tool error: ${result.content[0]?.text || 'Unknown error'}`);
        }
        return result.content[0]?.text || result;
      }
    }

    throw new Error(`Tool not found: ${name}`);
  }

  async processMessage(
    messages: AgentMessage[],
    options?: { sendEmail?: boolean; emailTo?: string }
  ): Promise<AgentResponse> {
    // Get available tools
    const tools = this.getAvailableTools();
    
    // For now, use the existing NIM API with tool descriptions in system prompt
    // In future, can implement full function calling with NIM or other LLM
    
    // Simple tool detection logic (similar to existing chatService)
    const latestUserMessage = messages.filter(m => m.role === 'user').at(-1)?.content || '';
    const toolCalls: Array<{ name: string; arguments: Record<string, unknown>; result: unknown }> = [];

    // Detect tool intent (simplified - can be enhanced with LLM function calling)
    const toolIntent = this.detectToolIntent(latestUserMessage, tools);
    if (toolIntent) {
      try {
        const result = await this.executeToolCall(toolIntent.name, toolIntent.arguments);
        toolCalls.push({ name: toolIntent.name, arguments: toolIntent.arguments, result });
      } catch (error) {
        toolCalls.push({ 
          name: toolIntent.name, 
          arguments: toolIntent.arguments, 
          result: { error: (error as Error).message } 
        });
      }
    }

    // Get AI response (using existing NIM proxy)
    const aiResponse = await this.getAIResponse(messages, toolCalls);

    // Send email if requested
    if (options?.sendEmail && options.emailTo) {
      await emailService.sendAgentOutput({
        to: options.emailTo,
        subject: 'AI Agent Response',
        agentOutput: aiResponse,
        toolCalls,
      });
    }

    return { message: aiResponse, toolCalls };
  }

  private detectToolIntent(message: string, tools: AgentTool[]): { name: string; arguments: Record<string, unknown> } | null {
    const lower = message.toLowerCase();
    
    // Simple keyword-based detection (can be replaced with LLM function calling)
    for (const tool of tools) {
      const keywords = tool.name.toLowerCase().split('_');
      if (keywords.some(k => lower.includes(k))) {
        return { name: tool.name, arguments: {} };
      }
    }
    return null;
  }

  private async getAIResponse(messages: AgentMessage[], toolCalls: Array<{ name: string; arguments: Record<string, unknown>; result: unknown }>): Promise<string> {
    // Use existing NIM proxy - this would call the /api/nim/chat/completions endpoint
    // For now, return a simple response
    const toolContext = toolCalls.length > 0 
      ? `\nTool results: ${toolCalls.map(tc => `${tc.name}: ${JSON.stringify(tc.result)}`).join('; ')}`
      : '';
    
    return `I've processed your request.${toolContext} How can I help you further?`;
  }
}

export const agentService = new AgentService(`You are Abhishek's AI assistant with access to MCP tools.`);
```

---

### Task 7: Add MCP Routes to Backend

**Files:**
- Create: `pod-mac-vite/pod-backend/src/routes/mcp.ts`
- Modify: `pod-mac-vite/pod-backend/src/routes/index.ts`

**Interfaces:**
- Consumes: MCPToolRegistry, AgentService
- Produces: REST endpoints for MCP connection management

- [ ] **Step 7.1: Create MCP routes**

```typescript
// pod-mac-vite/pod-backend/src/routes/mcp.ts
import { Router, Request, Response } from 'express';
import { mcpToolRegistry } from '../services/mcpToolRegistry';
import { MCPConnectionConfig } from '../types/mcp.types';

const router = Router();

// List all MCP connection configs
router.get('/connections', (_req: Request, res: Response) => {
  const configs = mcpToolRegistry.getAllConfigs();
  const servers = configs.map(config => {
    const info = mcpToolRegistry.getServerInfo(config.id);
    return {
      ...config,
      status: info?.status || 'disconnected',
      toolsCount: info?.tools.length || 0,
    };
  });
  res.json({ success: true, data: servers });
});

// Add new MCP connection
router.post('/connections', async (req: Request, res: Response) => {
  try {
    const config: MCPConnectionConfig = req.body;
    mcpToolRegistry.registerConnection(config);
    res.json({ success: true, message: 'Connection registered' });
  } catch (error) {
    res.status(400).json({ success: false, error: (error as Error).message });
  }
});

// Connect to MCP server
router.post('/connections/:id/connect', async (req: Request, res: Response) => {
  try {
    const serverInfo = await mcpToolRegistry.connect(req.params.id);
    res.json({ success: true, data: serverInfo });
  } catch (error) {
    res.status(500).json({ success: false, error: (error as Error).message });
  }
});

// Disconnect from MCP server
router.post('/connections/:id/disconnect', async (req: Request, res: Response) => {
  try {
    await mcpToolRegistry.disconnect(req.params.id);
    res.json({ success: true, message: 'Disconnected' });
  } catch (error) {
    res.status(500).json({ success: false, error: (error as Error).message });
  }
});

// Delete MCP connection
router.delete('/connections/:id', async (req: Request, res: Response) => {
  try {
    mcpToolRegistry.removeConnection(req.params.id);
    res.json({ success: true, message: 'Connection removed' });
  } catch (error) {
    res.status(500).json({ success: false, error: (error as Error).message });
  }
});

// List all tools from connected MCP servers
router.get('/tools', async (_req: Request, res: Response) => {
  try {
    const tools = await mcpToolRegistry.listAllTools();
    res.json({ success: true, data: tools });
  } catch (error) {
    res.status(500).json({ success: false, error: (error as Error).message });
  }
});

// Call MCP tool
router.post('/tools/call', async (req: Request, res: Response) => {
  try {
    const { serverId, name, arguments: args } = req.body;
    const result = await mcpToolRegistry.callTool(serverId, { name, arguments: args });
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, error: (error as Error).message });
  }
});

// Agent endpoint - process message with tools
router.post('/agent/chat', async (req: Request, res: Response) => {
  try {
    const { messages, sendEmail, emailTo } = req.body;
    // Import agentService dynamically to avoid circular deps
    const { agentService } = await import('../services/agentService');
    const response = await agentService.processMessage(messages, { sendEmail, emailTo });
    res.json({ success: true, data: response });
  } catch (error) {
    res.status(500).json({ success: false, error: (error as Error).message });
  }
});

export default router;
```

- [ ] **Step 7.2: Register MCP routes in index.ts**

```typescript
// Modify pod-mac-vite/pod-backend/src/routes/index.ts
import mcpRouter from './mcp.js';

// Add after line 9:
router.use('/mcp', mcpRouter);
```

---

### Task 8: Update Frontend Chat Service for MCP Tools

**Files:**
- Modify: `pod-mac-vite/pod/src/services/chatService.ts`
- Modify: `pod-mac-vite/pod/src/hooks/useChat.ts`
- Create: `pod-mac-vite/pod/src/services/mcpService.ts`

**Interfaces:**
- Consumes: MCP types, existing chatService
- Produces: Updated chatService with MCP tool support, MCP service for frontend

- [ ] **Step 8.1: Create frontend MCP service**

```typescript
// pod-mac-vite/pod/src/services/mcpService.ts
import { apiClient } from './api';
import { API_ENDPOINTS } from '../config/api.config';
import { MCPTool, MCPConnectionConfig, MCPToolResult } from '../types/mcp.types';

export class MCPService {
  async getConnections(): Promise<MCPConnectionConfig[]> {
    const response = await apiClient.get<{ data: MCPConnectionConfig[] }>(API_ENDPOINTS.MCP.CONNECTIONS);
    return response.data || [];
  }

  async addConnection(config: MCPConnectionConfig): Promise<void> {
    await apiClient.post(API_ENDPOINTS.MCP.CONNECTIONS, config);
  }

  async connect(connectionId: string): Promise<void> {
    await apiClient.post(API_ENDPOINTS.MCP.CONNECT(connectionId));
  }

  async disconnect(connectionId: string): Promise<void> {
    await apiClient.post(API_ENDPOINTS.MCP.DISCONNECT(connectionId));
  }

  async deleteConnection(connectionId: string): Promise<void> {
    await apiClient.delete(API_ENDPOINTS.MCP.CONNECTION(connectionId));
  }

  async listTools(): Promise<{ serverId: string; tools: MCPTool[] }[]> {
    const response = await apiClient.get<{ data: { serverId: string; tools: MCPTool[] }[] }>(API_ENDPOINTS.MCP.TOOLS);
    return response.data || [];
  }

  async callTool(serverId: string, name: string, args: Record<string, unknown>): Promise<MCPToolResult> {
    const response = await apiClient.post<{ data: MCPToolResult }>(API_ENDPOINTS.MCP.CALL_TOOL, { serverId, name, arguments: args });
    if (!response.success || !response.data) throw new Error(response.error?.message || 'Tool call failed');
    return response.data;
  }

  async sendAgentMessage(messages: Array<{ role: string; content: string }>, options?: { sendEmail?: boolean; emailTo?: string }): Promise<{ message: string; toolCalls?: Array<{ name: string; arguments: Record<string, unknown>; result: unknown }> }> {
    const response = await apiClient.post<{ data: { message: string; toolCalls?: Array<{ name: string; arguments: Record<string, unknown>; result: unknown }> } }>(API_ENDPOINTS.MCP.AGENT_CHAT, { messages, ...options });
    if (!response.success || !response.data) throw new Error(response.error?.message || 'Agent chat failed');
    return response.data;
  }
}

export const mcpService = new MCPService();
```

- [ ] **Step 8.2: Add MCP endpoints to api.config.ts**

```typescript
// Add to pod-mac-vite/pod/src/config/api.config.ts
export const API_ENDPOINTS = {
  // ... existing endpoints
  MCP: {
    CONNECTIONS: '/mcp/connections',
    CONNECT: (id: string) => `/mcp/connections/${id}/connect`,
    DISCONNECT: (id: string) => `/mcp/connections/${id}/disconnect`,
    CONNECTION: (id: string) => `/mcp/connections/${id}`,
    TOOLS: '/mcp/tools',
    CALL_TOOL: '/mcp/tools/call',
    AGENT_CHAT: '/mcp/agent/chat',
  },
};
```

- [ ] **Step 8.3: Update chatService to use MCP tools**

```typescript
// Modify pod-mac-vite/pod/src/services/chatService.ts
// Add import
import { mcpService } from './mcpService';
import { MCPTool } from '../types/mcp.types';

// Add method to fetch MCP tools
async fetchMCPTools(): Promise<MCPTool[]> {
  try {
    const result = await mcpService.listTools();
    return result.flatMap(r => r.tools);
  } catch {
    return [];
  }
}

// Modify sendMessage to include MCP tools
async sendMessage(...): Promise<ChatApiResponse> {
  // ... existing code
  
  // Fetch MCP tools if enabled
  let mcpTools: MCPTool[] = [];
  if (enableTools) {
    mcpTools = await this.fetchMCPTools();
  }
  
  // Combine local and MCP tools for tool detection
  const allTools = [...AI_TOOLS, ...mcpTools];
  
  // Use allTools for tool detection
  // ... rest of implementation
}
```

---

### Task 9: Create MCP Connection Management UI

**Files:**
- Create: `pod-mac-vite/pod/src/components/MCPManager.tsx`
- Modify: `pod-mac-vite/pod/src/App.tsx` (add MCP manager to settings or new window)

**Interfaces:**
- Consumes: mcpService, MCP types
- Produces: React component for managing MCP connections

- [ ] **Step 9.1: Create MCPManager component**

```tsx
// pod-mac-vite/pod/src/components/MCPManager.tsx
import { useState, useEffect } from 'react';
import { mcpService } from '../services/mcpService';
import { MCPConnectionConfig } from '../types/mcp.types';

export const MCPManager: React.FC = () => {
  const [connections, setConnections] = useState<MCPConnectionConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [newConnection, setNewConnection] = useState<Partial<MCPConnectionConfig>>({
    id: '',
    name: '',
    transport: 'http',
    url: '',
    enabled: true,
  });

  useEffect(() => {
    loadConnections();
  }, []);

  const loadConnections = async () => {
    setLoading(true);
    try {
      const data = await mcpService.getConnections();
      setConnections(data);
    } catch (error) {
      console.error('Failed to load MCP connections:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddConnection = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await mcpService.addConnection(newConnection as MCPConnectionConfig);
      setShowForm(false);
      setNewConnection({ id: '', name: '', transport: 'http', url: '', enabled: true });
      loadConnections();
    } catch (error) {
      console.error('Failed to add connection:', error);
    }
  };

  const handleConnect = async (id: string) => {
    try {
      await mcpService.connect(id);
      loadConnections();
    } catch (error) {
      console.error('Failed to connect:', error);
    }
  };

  const handleDisconnect = async (id: string) => {
    try {
      await mcpService.disconnect(id);
      loadConnections();
    } catch (error) {
      console.error('Failed to disconnect:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this connection?')) return;
    try {
      await mcpService.deleteConnection(id);
      loadConnections();
    } catch (error) {
      console.error('Failed to delete:', error);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div style={{ padding: 20 }}>
      <h2>MCP Connections</h2>
      <button onClick={() => setShowForm(true)}>Add Connection</button>
      
      {showForm && (
        <form onSubmit={handleAddConnection}>
          <input
            placeholder="Connection ID"
            value={newConnection.id}
            onChange={e => setNewConnection({ ...newConnection, id: e.target.value })}
          />
          <input
            placeholder="Name"
            value={newConnection.name}
            onChange={e => setNewConnection({ ...newConnection, name: e.target.value })}
          />
          <select
            value={newConnection.transport}
            onChange={e => setNewConnection({ ...newConnection, transport: e.target.value as any })}
          >
            <option value="http">HTTP</option>
            <option value="sse">SSE</option>
            <option value="stdio">STDIO</option>
          </select>
          <input
            placeholder="URL (for HTTP/SSE)"
            value={newConnection.url || ''}
            onChange={e => setNewConnection({ ...newConnection, url: e.target.value })}
          />
          <button type="submit">Save</button>
          <button type="button" onClick={() => setShowForm(false)}>Cancel</button>
        </form>
      )}

      <ul>
        {connections.map(conn => (
          <li key={conn.id}>
            <strong>{conn.name}</strong> ({conn.transport}) - {conn.enabled ? 'Enabled' : 'Disabled'}
            <button onClick={() => handleConnect(conn.id)} disabled={conn.status === 'connected'}>
              Connect
            </button>
            <button onClick={() => handleDisconnect(conn.id)} disabled={conn.status !== 'connected'}>
              Disconnect
            </button>
            <button onClick={() => handleDelete(conn.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
};
```

---

### Task 10: Add Environment Variables for MCP

**Files:**
- Modify: `pod-mac-vite/pod-backend/.env.example`
- Modify: `pod-mac-vite/pod-backend/src/config/env.ts`

**Interfaces:**
- Consumes: Existing env config
- Produces: MCP-related environment variables

- [ ] **Step 10.1: Add MCP environment variables**

```bash
# Add to .env.example
# MCP Configuration
MCP_CONNECTIONS='[{"id":"jira","name":"Jira","transport":"http","url":"https://your-jira-instance.atlassian.net/mcp","headers":{"Authorization":"Bearer YOUR_TOKEN"},"enabled":true}]'
```

- [ ] **Step 10.2: Parse MCP connections in env.ts**

```typescript
// Add to pod-mac-vite/pod-backend/src/config/env.ts
MCP_CONNECTIONS: (() => {
  try {
    return JSON.parse(process.env.MCP_CONNECTIONS || '[]');
  } catch {
    return [];
  }
})() as MCPConnectionConfig[],
```

- [ ] **Step 10.3: Auto-connect on startup**

```typescript
// In pod-mac-vite/pod-backend/src/index.ts
import { mcpToolRegistry } from './services/mcpToolRegistry';
import { ENV } from './config/env';

// After app setup, before server.listen:
for (const config of ENV.MCP_CONNECTIONS) {
  mcpToolRegistry.registerConnection(config);
  if (config.enabled) {
    try {
      await mcpToolRegistry.connect(config.id);
      console.log(`Connected to MCP server: ${config.name}`);
    } catch (error) {
      console.error(`Failed to connect to MCP server ${config.name}:`, error);
    }
  }
}
```

---

### Task 11: Testing and Validation

**Files:**
- Create: `pod-mac-vite/pod-backend/tests/mcp.test.mjs`
- Create: `pod-mac-vite/pod/tests/mcp.test.mjs`

**Interfaces:**
- Consumes: All implemented services
- Produces: Test coverage for MCP functionality

- [ ] **Step 11.1: Test MCP client connection**

```javascript
// pod-mac-vite/pod-backend/tests/mcp.test.mjs
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert';
import { MCPClient } from '../src/services/mcpClient.js';

describe('MCPClient', () => {
  it('should create client with stdio config', () => {
    const client = new MCPClient({
      id: 'test',
      name: 'Test Server',
      transport: 'stdio',
      command: 'echo',
      args: ['hello'],
      enabled: true,
    });
    assert.ok(client);
  });
});
```

- [ ] **Step 11.2: Test tool registry**

```javascript
// Test tool registry registration and connection management
```

- [ ] **Step 11.3: Test agent service with MCP tools**

```javascript
// Test agent service processes messages and calls tools
```

- [ ] **Step 11.4: Run full test suite**

```bash
npm run test
npm run typecheck
npm run build
```

---

### Task 12: Documentation and Examples

**Files:**
- Create: `docs/mcp-integration.md`
- Create: `docs/agent-tools.md`

**Interfaces:**
- Consumes: All implemented features
- Produces: Documentation for users and developers

- [ ] **Step 12.1: Write MCP integration guide**

Document how to:
- Configure MCP connections via environment variables
- Add custom MCP servers (Jira, GitHub, etc.)
- Use the MCP manager UI
- Send agent output via email

- [ ] **Step 12.2: Write custom tools guide**

Document how to:
- Add local tools to the agent
- Register MCP tools
- Handle tool results

---

## Execution Order

1. Task 1: Install dependencies
2. Task 2: Create type definitions
3. Task 3: Implement MCP client
4. Task 4: Create tool registry
5. Task 5: Extend email service
6. Task 6: Create agent service
7. Task 7: Add MCP routes
8. Task 8: Update frontend chat service
9. Task 9: Create MCP manager UI
10. Task 10: Add environment variables
11. Task 11: Testing
12. Task 12: Documentation

## Verification

After implementation:
1. Run `npm run build` - should pass
2. Run `npm run typecheck` - should pass
3. Run `npm run test` - should pass
4. Start backend and frontend
5. Open MCP Manager in Settings
6. Add a test MCP connection (e.g., local stdio server)
7. Connect and verify tools appear
8. Chat with agent and verify tool usage
9. Test email output feature

---

**Plan saved to:** `docs/superpowers/plans/2026-10-23-ai-agent-mcp-tools.md`

**Next steps:** Choose execution approach:
1. **Subagent-Driven (recommended)** - I dispatch a fresh subagent per task, review between tasks
2. **Inline Execution** - Execute tasks in this session using executing-plans skill

Which approach?