import type { ComponentType } from "react";

export type ToolCategoryId = "pdf" | "image" | "developer" | "text" | "productivity" | "utility";

export type ToolStatus = "live" | "coming-soon";

export interface Tool {
  id: string;
  slug: string;
  name: string;
  category: ToolCategoryId;
  description: string;
  keywords: string[];
  icon: string;
  phase: number;
  status: ToolStatus;
  popular?: boolean;
  component?: () => Promise<{ default: ComponentType }>;
  faqs?: { question: string; answer: string }[];
  longDescription?: string;
}

export type ToolCardData = Omit<Tool, "component">;

export interface Category {
  id: ToolCategoryId;
  name: string;
  description: string;
}
