import { FactoryConfig, DemandConfig } from '../types';
import Latex from './Latex';
import { Sigma, Minimize2 } from 'lucide-react';

interface MathDisplayProps {
  manaus: FactoryConfig;
  sul: FactoryConfig;
  demand: DemandConfig;
}

export default function MathDisplay({ manaus, sul, demand }: MathDisplayProps) {
  const c1 = manaus.costPerDay;
  const c2 = sul.costPerDay;

  const a11 = manaus.capacities.desktops;
  const a12 = sul.capacities.desktops;
  const d1 = demand.desktops;

  const a21 = manaus.capacities.notebooks;
  const a22 = sul.capacities.notebooks;
  const d2 = demand.notebooks;

  const a31 = manaus.capacities.netbooks;
  const a32 = sul.capacities.netbooks;
  const d3 = demand.netbooks;

  // Formatting math representations dynamically
  const formatNumber = (val: number) => {
    return (val * 1000).toLocaleString('pt-BR');
  };

  const objFunctionLaTeX = `\\text{Min } Z = ${c1.toLocaleString('pt-BR')} x_1 + ${c2.toLocaleString('pt-BR')} x_2`;

  const constraintDesktopsLaTeX = `${a11.toLocaleString('pt-BR')}x_1 + ${a12.toLocaleString('pt-BR')}x_2 \\ge ${d1.toLocaleString('pt-BR')} \\quad \\text{(Desktops)}`;
  const constraintNotebooksLaTeX = `${a21.toLocaleString('pt-BR')}x_1 + ${a22.toLocaleString('pt-BR')}x_2 \\ge ${d2.toLocaleString('pt-BR')} \\quad \\text{(Notebooks)}`;
  const constraintNetbooksLaTeX = `${a31.toLocaleString('pt-BR')}x_1 + ${a32.toLocaleString('pt-BR')}x_2 \\ge ${d3.toLocaleString('pt-BR')} \\quad \\text{(Netbooks)}`;

  const nonNegativityLaTeX = `x_1, x_2 \\ge 0`;

  return (
    <div id="math-display-section" className="bg-[#1e293b] text-white rounded-3xl p-6 md:p-8 shadow-xl border-t-4 border-[#4f46e5]/90 space-y-8 mt-10 transition-all duration-300">
      <div className="border-b border-slate-800 pb-5">
        <div>
          <h2 className="text-xl md:text-2xl font-display font-bold text-slate-100">
            Representação Formal do Problema de Otimização Linear
          </h2>
        </div>
      </div>

      <div className="space-y-6">
        {/* Dynamic Formulas */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Objective Function */}
          <div className="bg-[#0f172a] rounded-2xl p-5 border border-slate-800 flex flex-col justify-between">
            <div>
              <h4 className="text-[11px] font-mono text-indigo-400 uppercase tracking-widest mb-3 flex items-center gap-1.5 font-bold">
                <Minimize2 className="w-3.5 h-3.5" />
                FUNÇÃO OBJETIVO (MINIMIZAÇÃO DE CUSTO)
              </h4>
              <div className="py-4 px-3 bg-[#1e293b]/75 rounded-xl border border-slate-800 flex justify-center text-lg md:text-xl font-mono text-slate-100 overflow-x-auto my-3">
                <Latex math={objFunctionLaTeX} block={true} />
              </div>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Minimizar o custo de operação acumulado. x₁ e x₂ representam o número de dias que as fábricas de Manaus e do Sul devem operar, respectivamente.
            </p>
          </div>

          {/* Inequalities Constraints */}
          <div className="bg-[#0f172a] rounded-2xl p-5 border border-slate-800 space-y-4">
            <h4 className="text-[11px] font-mono text-indigo-400 uppercase tracking-widest flex items-center gap-1.5 font-bold">
              <Sigma className="w-3.5 h-3.5" />
              SUJEITO ÀS RESTRIÇÕES DE DEMANDA MÍNIMA
            </h4>
            
            <div className="space-y-3">
              <div className="p-3 bg-[#1e293b]/50 rounded-xl border border-slate-800 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 overflow-x-auto">
                <span className="text-[10px] font-mono text-slate-500 font-bold uppercase tracking-wider">Desktops (Demanda ≥ {d1.toLocaleString('pt-BR')} un.)</span>
                <div className="font-mono text-sm text-slate-200">
                  <Latex math={constraintDesktopsLaTeX} />
                </div>
              </div>

              <div className="p-3 bg-[#1e293b]/50 rounded-xl border border-slate-800 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 overflow-x-auto">
                <span className="text-[10px] font-mono text-slate-500 font-bold uppercase tracking-wider">Notebooks (Demanda ≥ {d2.toLocaleString('pt-BR')} un.)</span>
                <div className="font-mono text-sm text-slate-200">
                  <Latex math={constraintNotebooksLaTeX} />
                </div>
              </div>

              <div className="p-3 bg-[#1e293b]/50 rounded-xl border border-slate-800 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 overflow-x-auto">
                <span className="text-[10px] font-mono text-slate-500 font-bold uppercase tracking-wider">Netbooks (Demanda ≥ {d3.toLocaleString('pt-BR')} un.)</span>
                <div className="font-mono text-sm text-slate-200">
                  <Latex math={constraintNetbooksLaTeX} />
                </div>
              </div>

              <div className="p-2.5 bg-[#1e293b]/20 rounded-xl border border-dashed border-slate-800 flex sm:justify-between sm:items-center justify-between">
                <span className="text-[10px] font-mono text-slate-500 font-bold uppercase tracking-wider">Não-Negatividade</span>
                <div className="font-mono text-sm text-slate-300">
                  <Latex math={nonNegativityLaTeX} />
                </div>
              </div>
            </div>
          </div>

        </div>

        <div className="pt-4 border-t border-slate-800/80 text-[10px] text-slate-500 font-mono flex justify-between items-center">
          <span>Modelagem P.O. Padrão</span>
          <span>Unidades: unidades exatas / R$ Real</span>
        </div>
      </div>
    </div>
  );
}
