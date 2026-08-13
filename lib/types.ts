// lib/types.ts
// Strict, shared domain types for the Developer Knowledge Graph.
// No `any` is used anywhere in this project.

export interface Developer {
  id: string;
  name: string;
  role: string;
  experience: number;
  location: string;
}

export interface Skill {
  name: string;
  category: string;
  level?: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  difficulty: string;
  year?: number;
}

export interface Technology {
  name: string;
  type: string;
}

export interface Company {
  name: string;
  industry: string;
  from?: number;
  to?: number;
}

export interface DeveloperListItem extends Developer {
  skillCount: number;
  projectCount: number;
}

export interface DeveloperDetail {
  developer: Developer;
  skills: Skill[];
  projects: Project[];
  technologies: Technology[];
  companies: Company[];
  connections: ConnectedDeveloper[];
}

export interface ConnectedDeveloper {
  id: string;
  name: string;
  role: string;
  strength: number;
}

export interface Recommendation {
  id: string;
  name: string;
  role: string;
  sharedSkills: number;
}

export interface DashboardStats {
  developerCount: number;
  skillCount: number;
  projectCount: number;
  technologyCount: number;
  companyCount: number;
  connectionCount: number;
}

export interface ApiError {
  error: string;
  detail?: string;
}
