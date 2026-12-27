export const pages = [
    {
        path: "/ai-native/overview",
        caption: "Overview",
        icon: "stars",
        description:
            "Use versioned BBR.Components documentation, working examples and local tools with your coding agent.",
        keywords: ["AI Native", "agents", "getting started"]
    },
    {
        path: "/ai-native/llms",
        caption: "LLMs documentation",
        icon: "file-earmark-text",
        description: "Read and copy the documentation index, full reference or a single component or hook.",
        keywords: ["llms.txt", "llms-full.txt", "markdown", "context"]
    },
    {
        path: "/ai-native/patterns",
        caption: "Usage patterns",
        icon: "window-stack",
        description:
            "Try a working example, inspect the TSX and see how to handle loading, empty and error states.",
        keywords: ["patterns", "examples", "recipes", "TSX", "upload", "forms", "pagination"]
    },
    {
        path: "/ai-native/mcp",
        caption: "MCP Server",
        icon: "plug",
        description: "Connect a coding agent to the local documentation with the Model Context Protocol.",
        keywords: ["stdio", "tools", "model context protocol", "configuration"]
    },
    {
        path: "/ai-native/validator",
        caption: "API Validator",
        icon: "braces",
        description: "Check a JSON object against the installed component API. Your input stays in this browser.",
        keywords: ["validate_props", "props", "json", "errors", "validation"]
    }
] as const;
export type AiRoute = (typeof pages)[number];
