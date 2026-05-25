export interface KnowledgePoint {
  id: string;
  category: string;
  subcategory: string;
  name: string;
  grade: string;
}

export interface ProgressSummary {
  total: number;
  completed: number;
  percentage: number;
}

export type CourseRoute = "dashboard" | "learning";
