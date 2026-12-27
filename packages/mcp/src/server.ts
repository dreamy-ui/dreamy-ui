import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import packageJson from "../package.json" with { type: "json" };

export const server = new McpServer({
    name: "dreamy-ui",
    version: packageJson.version
});
