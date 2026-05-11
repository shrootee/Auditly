import React, { useState, useMemo } from 'react';
import { TrendingDown, Zap, Shield, Users, DollarSign, BarChart3, ArrowRight, CheckCircle2, Sparkles, Globe, Clock, Cpu } from 'lucide-react';

const AI_MODELS = [
  {
    id: 'gpt4-turbo',
    name: 'GPT-4 Turbo',
    provider: 'OpenAI',
    icon: '🤖',
    color: 'from-emerald-500 to-teal-600',
    basePricePerMillion: 10.00,
    proMultiplier: 1.0,
    businessMultiplier: 0.85,
    volumeDiscountStart: 500,
    volumeDiscountRate: 0.12,
    seatsIncluded: 2,
    extraSeatCost: 29,
    features: ['Advanced reasoning', '128K context', 'Function calling', 'High accuracy'],
    speed: 'high',
    contextWindow: '128K tokens'
  },
  {
    id: 'claude-3',
    name: 'Claude 3 Opus',
    provider: 'Anthropic',
    icon: '🧠',
    color: 'from-amber-500 to-orange-600',
    basePricePerMillion: 15.00,
    proMultiplier: 0.95,
    businessMultiplier: 0.8,
    volumeDiscountStart: 800,
    volumeDiscountRate: 0.15,
    seatsIncluded: 3,
    extraSeatCost: 35,
    features: ['Deep reasoning', '200K context', 'Vision capable', 'Code & analysis'],
    speed: 'medium',
    contextWindow: '200K tokens'
  },
  {
    id: 'gemini-pro',
    name: 'Gemini 1.5 Pro',
    provider: 'Google',
    icon: '✨',
    color: 'from-blue-500 to-indigo-600',
    basePricePerMillion: 7.00,
    proMultiplier: 1.05,
    businessMultiplier: 0.9,
    volumeDiscountStart: 400,
    volumeDiscountRate: 0.1,
    seatsIncluded: 2,
    extraSeatCost: 25,
    features: ['Multimodal', '1M context', 'Code generation', 'Real-time data'],
    speed: 'high',
    contextWindow: '1M tokens'
  },
  {
    id: 'llama3',
    name: 'Llama 3 (70B)',
    provider: 'Meta',
    icon: '🦙',
    color: 'from-violet-500 to-purple-600',
    basePricePerMillion: 4.00,
    proMultiplier: 1.1,
    businessMultiplier: 0.95,
    volumeDiscountStart: 300,
    volumeDiscountRate: 0.08,
    seatsIncluded: 4,
    extraSeatCost: 20,
    features: ['Open weights', '128K context', 'Fine-tunable', 'Cost efficient'],
    speed: 'fast',
    contextWindow: '128K tokens'
  },
  {
    id: 'mistral-large',
    name: 'Mistral Large',
    provider: 'Mistral AI',
    icon: '🌊',
    color: 'from-rose-500 to-pink-600',
    basePricePerMillion: 8.00,
    proMultiplier: 1.0,
    businessMultiplier: 0.88,
    volumeDiscountStart: 600,
    volumeDiscountRate: 0.14,
    seatsIncluded: 2,
    extraSeatCost: 32,
    features: ['Multilingual', '32K context', 'RAG ready', 'Low latency'],
    speed: 'fast',
    contextWindow: '32K tokens'
  }
];

const calculateCosts = (model, plan, monthlySpend, seats) => {
  const planMultiplier = plan === 'Pro' ? model.proMultiplier : model.businessMultiplier;
  let pricePerMTok = model.basePricePerMillion * planMultiplier;
  
  let volumeDiscountPercent = 0;
  if (monthlySpend >= model.volumeDiscountStart) {
    volumeDiscountPercent = model.volumeDiscountRate;
  }
  
  let seatCost = 0;
  if (seats > model.seatsIncluded) {
    seatCost = (seats - model.seatsIncluded) * model.extraSeatCost;
  }
  
  const baseMonthlyRaw = monthlySpend;
  const volumeDiscountAmount = monthlySpend * volumeDiscountPercent;
  const finalUsageCost = baseMonthlyRaw - volumeDiscountAmount;
  const total = finalUsageCost + seatCost;
  
  return {
    baseMonthly: baseMonthlyRaw,
    volumeDiscount: volumeDiscountAmount,
    seatsCost: seatCost,
    total,
    effectivePricePerMTok: pricePerMTok * (1 - volumeDiscountPercent)
  };
};

const SpeedBadge = ({ speed }) => {
  const config = {
    fast: 'bg-emerald-500/10 text-emerald-400',
    medium: 'bg-yellow-500/10 text-yellow-400',
    high: 'bg-blue-500/10 text-blue-400'
  };
  const label = { fast: '⚡ Fast', medium: '● Med', high: '▲ High' };
  return <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${config[speed]}`}>{label[speed]}</span>;
};

function App() {
  const [selectedModelIds, setSelectedModelIds] = useState([AI_MODELS[0].id, AI_MODELS[1].id]);
  const [planType, setPlanType] = useState('Pro');
  const [monthlySpend, setMonthlySpend] = useState(1200);
  const [numberOfSeats, setNumberOfSeats] = useState(5);
  const [hoveredCard, setHoveredCard] = useState(null);

  const toggleModel = (modelId) => {
    if (selectedModelIds.includes(modelId)) {
      if (selectedModelIds.length > 1) {
        setSelectedModelIds(prev => prev.filter(id => id !== modelId));
      }
    } else {
      if (selectedModelIds.length < 4) {
        setSelectedModelIds(prev => [...prev, modelId]);
      }
    }
  };

  const comparisonResults = useMemo(() => {
    const selectedModels = AI_MODELS.filter(m => selectedModelIds.includes(m.id));
    const avgTotalCost = selectedModels.reduce((sum, model) => {
      const costs = calculateCosts(model, planType, monthlySpend, numberOfSeats);
      return sum + costs.total;
    }, 0) / (selectedModels.length || 1);
    
    return selectedModels.map(model => {
      const costs = calculateCosts(model, planType, monthlySpend, numberOfSeats);
      const savings = avgTotalCost - costs.total;
      const savingsPercent = avgTotalCost > 0 ? (savings / avgTotalCost) * 100 : 0;
      return {
        model,
        costs,
        savingsComparedToAvg: savingsPercent,
        isRecommended: savingsPercent > 5 && costs.total < avgTotalCost
      };
    }).sort((a, b) => a.costs.total - b.costs.total);
  }, [selectedModelIds, planType, monthlySpend, numberOfSeats]);

  const formatUSD = (value) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(value);
  const formatPreciseUSD = (value) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black text-slate-100">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-indigo-600/20 rounded-full blur-[100px]"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-emerald-600/10 rounded-full blur-[120px]"></div>
      </div>
      
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-10">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl shadow-lg shadow-indigo-500/20">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-4xl md:text-5xl font-bold tracking-tight bg-gradient-to-r from-white via-indigo-200 to-purple-300 bg-clip-text text-transparent">Auditly</h1>
            </div>
            <p className="text-slate-400 text-lg max-w-xl">Intelligent price comparison for frontier AI models. Optimize your inference budget with precision.</p>
          </div>
          <div className="flex items-center gap-2 bg-slate-800/60 backdrop-blur-sm rounded-full px-3 py-1.5 border border-slate-700/60">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span className="text-xs font-medium text-slate-300">real-time market data</span>
          </div>
        </div>
        
        <div className="bg-slate-900/70 backdrop-blur-md rounded-3xl border border-slate-800/80 shadow-2xl p-6 md:p-8 mb-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-slate-300 text-sm font-semibold uppercase tracking-wider">
                <Shield className="w-4 h-4" />
                <span>Plan Type</span>
              </div>
              <div className="flex gap-3 p-1 bg-slate-800/50 rounded-xl border border-slate-700/50">
                {['Pro', 'Business'].map((plan) => (
                  <button
                    key={plan}
                    onClick={() => setPlanType(plan)}
                    className={`flex-1 py-3 rounded-lg font-semibold transition-all duration-200 flex items-center justify-center gap-2 ${planType === plan ? 'bg-gradient-to-r from-indigo-600 to-purple-600 shadow-lg shadow-indigo-500/20 text-white' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/70'}`}
                  >
                    {plan === 'Pro' ? <Zap className="w-4 h-4" /> : <Users className="w-4 h-4" />}
                    {plan}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-slate-300 text-sm font-semibold uppercase tracking-wider">
                <DollarSign className="w-4 h-4" />
                <span>Monthly Spend (USD)</span>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <span className="text-slate-500">$</span>
                </div>
                <input
                  type="number"
                  value={monthlySpend}
                  onChange={(e) => setMonthlySpend(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-full bg-slate-800/80 border border-slate-700 rounded-xl py-3 pl-8 pr-4 text-white text-lg font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
                />
              </div>
              <input
                type="range"
                min={100}
                max={10000}
                step={50}
                value={monthlySpend}
                onChange={(e) => setMonthlySpend(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              />
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-slate-300 text-sm font-semibold uppercase tracking-wider">
                <Users className="w-4 h-4" />
                <span>Team Seats</span>
              </div>
              <div className="flex items-center gap-3">
                <button onClick={() => setNumberOfSeats(Math.max(1, numberOfSeats - 1))} className="w-10 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xl font-bold transition">−</button>
                <span className="text-3xl font-bold text-white w-16 text-center">{numberOfSeats}</span>
                <button onClick={() => setNumberOfSeats(numberOfSeats + 1)} className="w-10 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xl font-bold transition">+</button>
              </div>
            </div>
          </div>
        </div>
        
        <div className="mb-8">
          <div className="flex flex-wrap gap-3">
            {AI_MODELS.map(model => (
              <button
                key={model.id}
                onClick={() => toggleModel(model.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all duration-200 ${selectedModelIds.includes(model.id) ? `bg-gradient-to-r ${model.color} shadow-md text-white` : 'bg-slate-800/70 text-slate-300 hover:bg-slate-700/70 border border-slate-700/50'}`}
              >
                <span className="text-lg">{model.icon}</span>
                <span className="font-medium">{model.name}</span>
                {selectedModelIds.includes(model.id) && <CheckCircle2 className="w-4 h-4 ml-1" />}
              </button>
            ))}
          </div>
        </div>
        
        





      </div>
    </div>
  );
}

export default App;