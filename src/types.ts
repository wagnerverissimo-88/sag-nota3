export interface FactoryConfig {
  id: 'manaus' | 'sul';
  name: string;
  costPerDay: number;
  capacities: {
    desktops: number;
    notebooks: number;
    netbooks: number;
  };
}

export interface DemandConfig {
  desktops: number;
  notebooks: number;
  netbooks: number;
}

export interface Vertex {
  x1: number;
  x2: number;
  cost: number;
  isFeasible: boolean;
  source: string; // Describes how this vertex was found (e.g., "Interseção Desk & Note", "Intercepto Manaus (Sul=0)")
  constraintsExceeded?: {
    desktops: boolean;
    notebooks: boolean;
    netbooks: boolean;
  };
}

export interface OptimizationResult {
  optimalVertex: Vertex | null;
  vertices: Vertex[];
  allPointsEvaluated: Vertex[];
  status: 'optimal' | 'infeasible' | 'unbounded';
}
