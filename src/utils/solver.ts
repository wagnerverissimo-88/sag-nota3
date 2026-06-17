import { FactoryConfig, DemandConfig, Vertex, OptimizationResult } from '../types';

export function solveLP(
  manaus: FactoryConfig,
  sul: FactoryConfig,
  demand: DemandConfig
): OptimizationResult {
  const c1 = manaus.costPerDay;
  const c2 = sul.costPerDay;

  // Define inequality constraints: a*x1 + b*x2 >= d
  const constraints = [
    {
      name: 'Desktops',
      a: manaus.capacities.desktops,
      b: sul.capacities.desktops,
      d: demand.desktops,
    },
    {
      name: 'Notebooks',
      a: manaus.capacities.notebooks,
      b: sul.capacities.notebooks,
      d: demand.notebooks,
    },
    {
      name: 'Netbooks',
      a: manaus.capacities.netbooks,
      b: sul.capacities.netbooks,
      d: demand.netbooks,
    },
  ];

  // Boundaries are the 3 constraint lines, plus x1 = 0 and x2 = 0
  // Each line is of the form: A*x1 + B*x2 = C
  const lines = [
    ...constraints.map((c) => ({ A: c.a, B: c.b, C: c.d, name: c.name })),
    { A: 1, B: 0, C: 0, name: 'x1 = 0 (Eixo Y - Fábrica Sul)' },
    { A: 0, B: 1, C: 0, name: 'x2 = 0 (Eixo X - Fábrica Manaus)' },
  ];

  const epsilon = 1e-4;
  const allPointsEvaluated: Vertex[] = [];

  // Helper to check if a point is feasible
  const checkFeasibility = (x1: number, x2: number) => {
    if (x1 < -epsilon || x2 < -epsilon) return false;
    for (const c of constraints) {
      if (c.a * x1 + c.b * x2 < c.d - epsilon) {
        return false;
      }
    }
    return true;
  };

  // Helper to get descriptive source name
  const getSourceName = (l1Name: string, l2Name: string) => {
    return `${l1Name} & ${l2Name}`;
  };

  // Find all intersections of pairs of lines
  for (let i = 0; i < lines.length; i++) {
    for (let j = i + 1; j < lines.length; j++) {
      const l1 = lines[i];
      const l2 = lines[j];

      // Solve system of 2 linear equations:
      // A1 * x1 + B1 * x2 = C1
      // A2 * x1 + B2 * x2 = C2
      const det = l1.A * l2.B - l2.A * l1.B;

      if (Math.abs(det) > 1e-9) {
        const x1 = (l1.C * l2.B - l2.C * l1.B) / det;
        const x2 = (l1.A * l2.C - l2.A * l1.C) / det;

        // Skip negative solutions or extremely high numbers (unbounded checks)
        if (!isNaN(x1) && !isNaN(x2) && Number.isFinite(x1) && Number.isFinite(x2)) {
          // Clean up floating point errors very close to 0
          const cx1 = Math.abs(x1) < 1e-9 ? 0 : x1;
          const cx2 = Math.abs(x2) < 1e-9 ? 0 : x2;

          const isFeasible = checkFeasibility(cx1, cx2);
          const cost = c1 * cx1 + c2 * cx2;

          // Check if this point already exists in our list (avoid duplicate vertices)
          const isDuplicate = allPointsEvaluated.some(
            (p) => Math.abs(p.x1 - cx1) < 1e-4 && Math.abs(p.x2 - cx2) < 1e-4
          );

          if (!isDuplicate) {
            allPointsEvaluated.push({
              x1: cx1,
              x2: cx2,
              cost,
              isFeasible,
              source: getSourceName(l1.name, l2.name),
            });
          }
        }
      }
    }
  }

  // Filter feasible vertices
  const feasibleVertices = allPointsEvaluated.filter((p) => p.isFeasible);

  if (feasibleVertices.length === 0) {
    return {
      optimalVertex: null,
      vertices: [],
      allPointsEvaluated,
      status: 'infeasible',
    };
  }

  // Find the optimal vertex (Minimization)
  let optimalVertex: Vertex = feasibleVertices[0];
  for (const v of feasibleVertices) {
    if (v.cost < optimalVertex.cost) {
      optimalVertex = v;
    }
  }

  // Check if it's unbounded (if costs are non-positive it could be, but here costs are positive)
  // With positive costs and minimization of >= constraints, we will always find a minimum boundary vertex.
  const isUnbounded = c1 <= 0 && c2 <= 0;

  return {
    optimalVertex,
    vertices: feasibleVertices,
    allPointsEvaluated,
    status: isUnbounded ? 'unbounded' : 'optimal',
  };
}
