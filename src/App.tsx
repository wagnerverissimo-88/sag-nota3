import { useState, useMemo } from 'react';
import { solveLP } from './utils/solver';
import MathDisplay from './components/MathDisplay';
import { FactoryConfig, DemandConfig } from './types';
import {
  RotateCcw,
  Info,
  Sun,
  Moon
} from 'lucide-react';

export default function App() {
  // --- Theme state ---
  const [isDark, setIsDark] = useState<boolean>(false);

  // --- Editable States with standard default values ---
  const [costManaus, setCostManaus] = useState<number | ''>(150000);
  const [costSul, setCostSul] = useState<number | ''>(210000);

  const [capsManaus, setCapsManaus] = useState({
    desktops: 8000,
    notebooks: 1000,
    netbooks: 2000,
  });

  const [capsSul, setCapsSul] = useState({
    desktops: 2000,
    notebooks: 1000,
    netbooks: 7000,
  });

  const [demands, setDemands] = useState<{
    desktops: number | '';
    notebooks: number | '';
    netbooks: number | '';
  }>({
    desktops: 16000,
    notebooks: 6000,
    netbooks: 28000,
  });

  // Safe parsed values for calculations
  const parsedCostManaus = costManaus === '' ? 0 : costManaus;
  const parsedCostSul = costSul === '' ? 0 : costSul;
  const parsedDemands = useMemo<DemandConfig>(() => {
    return {
      desktops: demands.desktops === '' ? 0 : demands.desktops,
      notebooks: demands.notebooks === '' ? 0 : demands.notebooks,
      netbooks: demands.netbooks === '' ? 0 : demands.netbooks,
    };
  }, [demands]);

  // Build current structures using parsed values
  const factoryManaus = useMemo<FactoryConfig>(() => {
    return {
      id: 'manaus',
      name: 'Fábrica Manaus',
      costPerDay: parsedCostManaus,
      capacities: capsManaus,
    };
  }, [parsedCostManaus, capsManaus]);

  const factorySul = useMemo<FactoryConfig>(() => {
    return {
      id: 'sul',
      name: 'Fábrica Sul',
      costPerDay: parsedCostSul,
      capacities: capsSul,
    };
  }, [parsedCostSul, capsSul]);

  // --- Real-time Recalculation using useMemo ---
  const optimizationResult = useMemo(() => {
    return solveLP(factoryManaus, factorySul, parsedDemands);
  }, [factoryManaus, factorySul, parsedDemands]);

  const { optimalVertex, vertices, allPointsEvaluated, status } = optimizationResult;

  // Real-time calculation of dynamic shadow prices
  // Sensivity Analysis: increase each demand by 1 unit and check cost difference
  const shadowPrices = useMemo(() => {
    if (status !== 'optimal' || !optimalVertex) {
      return { desktops: 0, notebooks: 0, netbooks: 0 };
    }

    const currentCost = optimalVertex.cost;

    // 1. Shadow Price Desktops
    const lpDesk = solveLP(factoryManaus, factorySul, { ...parsedDemands, desktops: parsedDemands.desktops + 1 });
    const spDesk = lpDesk.optimalVertex ? Math.max(0, lpDesk.optimalVertex.cost - currentCost) : 0;

    // 2. Shadow Price Notebooks
    const lpNote = solveLP(factoryManaus, factorySul, { ...parsedDemands, notebooks: parsedDemands.notebooks + 1 });
    const spNote = lpNote.optimalVertex ? Math.max(0, lpNote.optimalVertex.cost - currentCost) : 0;

    // 3. Shadow Price Netbooks
    const lpNet = solveLP(factoryManaus, factorySul, { ...parsedDemands, netbooks: parsedDemands.netbooks + 1 });
    const spNet = lpNet.optimalVertex ? Math.max(0, lpNet.optimalVertex.cost - currentCost) : 0;

    return {
      desktops: spDesk,
      notebooks: spNote,
      netbooks: spNet,
    };
  }, [factoryManaus, factorySul, parsedDemands, optimalVertex, status]);

  // Calculate actual production of the optimal solution for surplus breakdown
  const actualProduction = useMemo(() => {
    if (!optimalVertex) return { desktops: 0, notebooks: 0, netbooks: 0 };
    const x1 = optimalVertex.x1;
    const x2 = optimalVertex.x2;

    return {
      desktops: capsManaus.desktops * x1 + capsSul.desktops * x2,
      notebooks: capsManaus.notebooks * x1 + capsSul.notebooks * x2,
      netbooks: capsManaus.netbooks * x1 + capsSul.netbooks * x2,
    };
  }, [optimalVertex, capsManaus, capsSul]);

  // Format money
  const formatCostInReais = (cost: number) => {
    return `R$ ${cost.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  // Reset inputs to original values
  const handleReset = () => {
    setCostManaus(150000);
    setCostSul(210000);
    setCapsManaus({ desktops: 8000, notebooks: 1000, netbooks: 2000 });
    setCapsSul({ desktops: 2000, notebooks: 1000, netbooks: 7000 });
    setDemands({ desktops: 16000, notebooks: 6000, netbooks: 28000 });
  };

  return (
    <div className={`min-h-screen font-sans antialiased selection:bg-[#4f46e5] selection:text-white flex flex-col transition-colors duration-300 ${isDark ? 'bg-[#0b0f19] text-slate-100' : 'bg-[#f8fafc] text-[#0f172a]'}`}>
      
      {/* Header Sleek Design */}
      <header className={`border-b sticky top-0 z-50 transition-all ${isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-[#e2e8f0]'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div>
              <h1 className={`text-base font-bold tracking-tight flex items-center gap-1.5 font-display ${isDark ? 'text-white' : 'text-[#0f172a]'}`}>
                OptimPlus
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleReset}
              className={`flex items-center gap-1 px-3.5 py-1.5 border rounded-lg text-xs font-semibold transition-all cursor-pointer shadow-xxs ${
                isDark 
                  ? 'border-slate-800 bg-[#1f2937] text-slate-300 hover:bg-slate-800 hover:text-white' 
                  : 'border-[#e2e8f0] bg-white text-[#64748b] hover:bg-slate-50'
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Restaurar Original
            </button>

            <button
              onClick={() => setIsDark(!isDark)}
              className={`flex items-center gap-1.5 px-3 py-1.5 border rounded-lg text-xs font-semibold transition-all cursor-pointer shadow-xxs ${
                isDark
                  ? 'border-slate-800 bg-[#1f2937] text-amber-400 hover:bg-slate-800'
                  : 'border-[#e2e8f0] bg-white text-indigo-600 hover:bg-slate-50'
              }`}
              title="Trocar de Tema"
            >
              {isDark ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden sm:inline">Tema Claro</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-indigo-500" />
                  <span className="hidden sm:inline">Tema Escuro</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main dashboard space with 320px Sidebar + 1fr Content structure, simulated on standard grid */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col lg:flex-row gap-8">
        
        {/* Sidebar Left Column (320px equivalents) */}
        <aside className="w-full lg:w-[320px] shrink-0 space-y-6">
          <div className={`border rounded-xl p-5 shadow-xxs space-y-5 transition-colors ${isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-[#e2e8f0]'}`}>
            <div>
              <h3 className={`text-xs font-bold uppercase tracking-wider ${isDark ? 'text-slate-400' : 'text-[#64748b]'}`}>Parâmetros de Entrada</h3>
              <p className={`text-[11px] mt-0.5 ${isDark ? 'text-slate-500' : 'text-[#64748b]'}`}>Customize capacidades e demandas técnicas</p>
            </div>

            {/* Custo Manaus Input */}
            <div className="flex flex-col gap-1.5">
              <label className={`text-[10px] font-bold uppercase tracking-wider ${isDark ? 'text-slate-400' : 'text-[#64748b]'}`}>Custo Diário Manaus (R$)</label>
              <div className={`flex rounded-lg border overflow-hidden ${isDark ? 'bg-[#1f2937] border-slate-700' : 'bg-[#f1f5f9] border-[#e2e8f0]'}`}>
                <span className={`px-2.5 py-1.5 text-xs font-medium select-none flex items-center justify-center ${isDark ? 'bg-slate-800 text-slate-400' : 'bg-[#e2e8f0] text-slate-500'}`}>R$</span>
                <input
                  type="number"
                  value={costManaus}
                  onChange={(e) => {
                    const val = e.target.value;
                    setCostManaus(val === '' ? '' : Math.max(0, Number(val)));
                  }}
                  className={`w-full px-3 py-1 bg-transparent border-none outline-none font-mono text-sm font-semibold select-all text-right focus:ring-0 ${isDark ? 'text-white' : 'text-slate-900'}`}
                />
              </div>
            </div>

            {/* Custo Sul Input */}
            <div className="flex flex-col gap-1.5">
              <label className={`text-[10px] font-bold uppercase tracking-wider ${isDark ? 'text-slate-400' : 'text-[#64748b]'}`}>Custo Diário Sul (R$)</label>
              <div className={`flex rounded-lg border overflow-hidden ${isDark ? 'bg-[#1f2937] border-slate-700' : 'bg-[#f1f5f9] border-[#e2e8f0]'}`}>
                <span className={`px-2.5 py-1.5 text-xs font-medium select-none flex items-center justify-center ${isDark ? 'bg-slate-800 text-slate-400' : 'bg-[#e2e8f0] text-slate-500'}`}>R$</span>
                <input
                  type="number"
                  value={costSul}
                  onChange={(e) => {
                    const val = e.target.value;
                    setCostSul(val === '' ? '' : Math.max(0, Number(val)));
                  }}
                  className={`w-full px-3 py-1 bg-transparent border-none outline-none font-mono text-sm font-semibold select-all text-right focus:ring-0 ${isDark ? 'text-white' : 'text-slate-900'}`}
                />
              </div>
            </div>

            <div className={`h-[1px] ${isDark ? 'bg-slate-800' : 'bg-[#e2e8f0]'}`} />

            {/* Demanda Desktops */}
            <div className="flex flex-col gap-1.5">
              <label className={`text-[10px] font-bold uppercase tracking-wider ${isDark ? 'text-slate-400' : 'text-[#64748b]'}`}>Demanda Desktops (unidades)</label>
              <div className={`flex rounded-lg border overflow-hidden ${isDark ? 'bg-[#1f2937] border-slate-700' : 'bg-[#f1f5f9] border-[#e2e8f0]'}`}>
                <input
                  type="number"
                  value={demands.desktops}
                  onChange={(e) => {
                    const val = e.target.value;
                    setDemands({ ...demands, desktops: val === '' ? '' : Math.max(0, Number(val)) });
                  }}
                  className={`w-full px-3 py-1.5 bg-transparent border-none outline-none font-mono text-sm font-semibold select-all ${isDark ? 'text-white' : 'text-slate-900'}`}
                />
                <span className={`bg-transparent px-2.5 py-1.5 text-xs font-mono flex items-center select-none ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>un.</span>
              </div>
            </div>

            {/* Demanda Notebooks */}
            <div className="flex flex-col gap-1.5">
              <label className={`text-[10px] font-bold uppercase tracking-wider ${isDark ? 'text-slate-400' : 'text-[#64748b]'}`}>Demanda Notebooks (unidades)</label>
              <div className={`flex rounded-lg border overflow-hidden ${isDark ? 'bg-[#1f2937] border-slate-700' : 'bg-[#f1f5f9] border-[#e2e8f0]'}`}>
                <input
                  type="number"
                  value={demands.notebooks}
                  onChange={(e) => {
                    const val = e.target.value;
                    setDemands({ ...demands, notebooks: val === '' ? '' : Math.max(0, Number(val)) });
                  }}
                  className={`w-full px-3 py-1.5 bg-transparent border-none outline-none font-mono text-sm font-semibold select-all ${isDark ? 'text-white' : 'text-slate-900'}`}
                />
                <span className={`bg-transparent px-2.5 py-1.5 text-xs font-mono flex items-center select-none ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>un.</span>
              </div>
            </div>

            {/* Demanda Netbooks */}
            <div className="flex flex-col gap-1.5">
              <label className={`text-[10px] font-bold uppercase tracking-wider ${isDark ? 'text-slate-400' : 'text-[#64748b]'}`}>Demanda Netbooks (unidades)</label>
              <div className={`flex rounded-lg border overflow-hidden ${isDark ? 'bg-[#1f2937] border-slate-700' : 'bg-[#f1f5f9] border-[#e2e8f0]'}`}>
                <input
                  type="number"
                  value={demands.netbooks}
                  onChange={(e) => {
                    const val = e.target.value;
                    setDemands({ ...demands, netbooks: val === '' ? '' : Math.max(0, Number(val)) });
                  }}
                  className={`w-full px-3 py-1.5 bg-transparent border-none outline-none font-mono text-sm font-semibold select-all ${isDark ? 'text-white' : 'text-slate-900'}`}
                />
                <span className={`bg-transparent px-2.5 py-1.5 text-xs font-mono flex items-center select-none ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>un.</span>
              </div>
            </div>


          </div>

          {/* Quick Technical parameters list card */}
          <div className={`border rounded-xl p-4 shadow-xxs space-y-3 transition-colors ${isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-[#e2e8f0]'}`}>
            <h4 className="text-[11px] font-bold uppercase tracking-wider flex items-center gap-1">
              <Info className="w-3.5 h-3.5 text-[#4f46e5]" />
              <span className={isDark ? 'text-slate-300' : 'text-[#64748b]'}>Coeficientes Técnicos Diários</span>
            </h4>
            <div className={`space-y-2 text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              <div className={`p-2.5 rounded-lg border transition-all ${isDark ? 'bg-slate-900/60 border-slate-800/80' : 'bg-slate-50 border-slate-100'}`}>
                <span className={`font-semibold block mb-1 ${isDark ? 'text-slate-200' : 'text-[#0f172a]'}`}>Manaus (x1):</span>
                <span className="font-mono block">
                  {capsManaus.desktops.toLocaleString('pt-BR')} Desk • {capsManaus.notebooks.toLocaleString('pt-BR')} Note • {capsManaus.netbooks.toLocaleString('pt-BR')} Net
                </span>
              </div>
              <div className={`p-2.5 rounded-lg border transition-all ${isDark ? 'bg-slate-900/60 border-slate-800/80' : 'bg-slate-50 border-slate-100'}`}>
                <span className={`font-semibold block mb-1 ${isDark ? 'text-slate-200' : 'text-[#0f172a]'}`}>Sul (x2):</span>
                <span className="font-mono block">
                  {capsSul.desktops.toLocaleString('pt-BR')} Desk • {capsSul.notebooks.toLocaleString('pt-BR')} Note • {capsSul.netbooks.toLocaleString('pt-BR')} Net
                </span>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content Area (Dynamic Resizing) */}
        <main className="flex-1 space-y-6">
          
          {/* Top Level Unified Solution Card of the Design */}
          <div className={`rounded-xl p-6 border shadow-sm transition-all ${isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-[#e2e8f0]'}`}>
            <div>
              <div className={`text-[11px] font-semibold uppercase tracking-wider ${isDark ? 'text-slate-400' : 'text-[#64748b]'}`}>SOLUÇÃO ÓTIMA ENCONTRADA</div>
              <div className="text-3xl sm:text-4xl font-extrabold text-[#4f46e5] font-display tracking-tight mt-1">
                {status === 'optimal' && optimalVertex 
                  ? formatCostInReais(optimalVertex.cost)
                  : 'N/A'
                }
              </div>
            </div>
          </div>

          {status === 'infeasible' && (
            <div className={`p-4 border rounded-xl flex items-start gap-3 transition-all ${
              isDark 
                ? 'bg-[#1e131d] border-red-950 text-red-300' 
                : 'bg-red-50 border-red-200 text-red-800'
            }`}>
              <Info className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-sm">Sem Solução Viável</h4>
                <p className="text-xs mt-1 leading-normal">
                  Não há combinação viável de dias de operação que satisfaça todos os níveis de demanda requeridos sob as capacidades técnicas atuais. Tente reduzir as demandas ou otimizar as capacidades de produção no cabeçalho ou restaurar os valores originais.
                </p>
              </div>
            </div>
          )}

          {/* Allocation Breakdown Cards of each Factory */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Manaus results card */}
            <div className={`rounded-xl p-5 border shadow-sm space-y-3 flex flex-col justify-between transition-all ${isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-[#e2e8f0]'}`}>
              <div>
                <span className={`text-[10px] font-bold uppercase tracking-wider ${isDark ? 'text-slate-400' : 'text-[#64748b]'}`}>FÁBRICA MANAUS (X1)</span>
                <div className="text-3xl font-bold text-[#4f46e5] mt-1">
                  {status === 'optimal' && optimalVertex ? (
                    <>
                      {optimalVertex.x1.toFixed(1)} <span className="text-xs font-normal text-[#64748b]">dias</span>
                    </>
                  ) : '—'}
                </div>
              </div>
              <p className={`text-xs leading-relaxed border-t pt-3 font-mono transition-colors ${isDark ? 'text-slate-400 border-slate-800' : 'text-[#64748b] border-slate-100'}`}>
                Produção: {(capsManaus.desktops * (optimalVertex?.x1 || 0)).toLocaleString('pt-BR', { maximumFractionDigits: 0 })} Desk • {(capsManaus.notebooks * (optimalVertex?.x1 || 0)).toLocaleString('pt-BR', { maximumFractionDigits: 0 })} Note • {(capsManaus.netbooks * (optimalVertex?.x1 || 0)).toLocaleString('pt-BR', { maximumFractionDigits: 0 })} Net
              </p>
            </div>

            {/* Sul results card */}
            <div className={`rounded-xl p-5 border shadow-sm space-y-3 flex flex-col justify-between transition-all ${isDark ? 'bg-[#111827] border-slate-800' : 'bg-white border-[#e2e8f0]'}`}>
              <div>
                <span className={`text-[10px] font-bold uppercase tracking-wider ${isDark ? 'text-slate-400' : 'text-[#64748b]'}`}>FÁBRICA SUL (X2)</span>
                <div className="text-3xl font-bold text-[#4f46e5] mt-1">
                  {status === 'optimal' && optimalVertex ? (
                    <>
                      {optimalVertex.x2.toFixed(1)} <span className="text-xs font-normal text-[#64748b]">dias</span>
                    </>
                  ) : '—'}
                </div>
              </div>
              <p className={`text-xs leading-relaxed border-t pt-3 font-mono transition-colors ${isDark ? 'text-slate-400 border-slate-800' : 'text-[#64748b] border-slate-100'}`}>
                Produção: {(capsSul.desktops * (optimalVertex?.x2 || 0)).toLocaleString('pt-BR', { maximumFractionDigits: 0 })} Desk • {(capsSul.notebooks * (optimalVertex?.x2 || 0)).toLocaleString('pt-BR', { maximumFractionDigits: 0 })} Note • {(capsSul.netbooks * (optimalVertex?.x2 || 0)).toLocaleString('pt-BR', { maximumFractionDigits: 0 })} Net
              </p>
            </div>

          </div>







          {/* COMPREHENSIVE MATH MODEL DISPLAY SECTION - OBRIGATÓRIA NO FINAL */}
          <section className="pt-2">
            <MathDisplay
              manaus={factoryManaus}
              sul={factorySul}
              demand={demands}
            />
          </section>

        </main>
      </div>

      <footer className="bg-[#1e293b] text-slate-400 py-8 mt-16 border-t-2 border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-xs sm:text-sm text-slate-450">
            OptimPlus 2026
          </p>
        </div>
      </footer>
    </div>
  );
}
