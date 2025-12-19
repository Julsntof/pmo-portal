export type Stream = 'PRD' | 'PCO' | 'OSS' | 'EIS' | 'FMIS' | 'HRMS' | 'PRMS' | 'PORTAL' | 'LIS' |
'OTHERS' | '';
export type View = 'home' | 'kanban' | 'scrum' | 'history';

export interface User {
  id: string;
  username: string;
  email: string;
  createdAt: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}

export interface StreamBlocker {
total: number;
versions: Record<string, number>;
}

export interface StreamHealth {
todo: number;
inProgress: number;
done: number;
}

export interface DeliveryStatus {
onTime: number;
delayed: number;
}

export interface HomeData {
  buildsPerStream: Record<Stream, { withCAIF: number; withoutCAIF: number }>;
  streamHealthStatus: Record<Stream, StreamHealth>;
  deliveryStatus: Record<Stream, DeliveryStatus>;
  blockersByStream: Record<Stream, number>;
}

export interface KanbanTask {
  id: string;
  title: string;
  dates: string;
  description: string;
  startDate: string;
  endDate: string;
  team: string;
  status: 'todo' | 'inProgress' | 'done';
}

export interface TeamData {
  todo: KanbanTask[];
  inProgress: KanbanTask[];
  done: KanbanTask[];
}

export interface ProjectIssue {
  department: string;
  blockers: string;
  risks: string;
  mitigation: string;
  helpNeeded: string;
}

export interface KanbanProjectData {
  teams: Record<string, TeamData>;
  issues: ProjectIssue[];
}
