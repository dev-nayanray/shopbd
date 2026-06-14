export interface Workflow {
  id: string;
  name: string;
  description: string | null;
  trigger: string;
  isActive: boolean;
  executionCount: number;
  lastExecutedAt: string | null;
  createdBy: string | null;
  steps: WorkflowStep[];
  _count?: { executions: number };
  createdAt: string;
  updatedAt: string;
}

export interface WorkflowStep {
  id: string;
  workflowId: string;
  type: string;
  name: string;
  config: string;
  order: number;
  nextStepId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface WorkflowExecution {
  id: string;
  workflowId: string;
  status: string;
  triggerData: string | null;
  currentStep: number;
  result: string | null;
  error: string | null;
  startedAt: string;
  completedAt: string | null;
  createdAt: string;
}

export type WorkflowSection =
  | 'workflow'
  | 'workflow-list'
  | 'workflow-builder'
  | 'workflow-executions'
  | 'workflow-templates';
