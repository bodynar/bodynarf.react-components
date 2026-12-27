import { lazy } from "react";
import type { MenuItem } from "../routing";
import { pages } from "./pages";

const AiPage = lazy(() => import("./page"));
const aiNative: MenuItem = {
    name: "ai-native-group",
    caption: "AI Native",
    path: "/ai-native",
    description: "Documentation, working examples and local tools for coding agents",
    icon: "bi-stars",
    defaultCollapsed: true,
    keywords: ["agents", "ai", "LLM", "MCP"],
    children: pages.map((page) => ({
        ...page,
        component: <AiPage page={page} />
    }))
};
export default aiNative;
