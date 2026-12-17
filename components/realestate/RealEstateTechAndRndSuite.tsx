import React, { useState } from 'react';
import {
  RealEstateTechModule,
  RealEstateRndProject,
  RealEstateProperty
} from '../../types/realEstateAcquisition';
import { realEstateAcquisitionService } from '../../services/realEstateAcquisitionService';

interface RealEstateTechAndRndSuiteProps {
  properties: RealEstateProperty[];
  onOpenBanking?: () => void;
  onSelectPropertyForOffer?: (prop: RealEstateProperty) => void;
}

export const RealEstateTechAndRndSuite: React.FC<RealEstateTechAndRndSuiteProps> = ({
  properties,
  onOpenBanking,
  onSelectPropertyForOffer
}) => {
  const [techModules, setTechModules] = useState<RealEstateTechModule[]>(
    realEstateAcquisitionService.getTechModules()
  );
  const [rndProjects, setRndProjects] = useState<RealEstateRndProject[]>(
    realEstateAcquisitionService.getRndProjects()
  );
  const [selectedTech, setSelectedTech] = useState<RealEstateTechModule>(
    techModules[0]
  );
  const [activeSubTab, setActiveSubTab] = useState<'tech_modules' | 'rnd_lab' | 'simulator'>('tech_modules');

  // Simulator state
  const [simPropertyId, setSimPropertyId] = useState<string>(properties[0]?.id || 'prop-austin-01');
  const [simRunning, setSimRunning] = useState<boolean>(false);
  const [simResult, setSimResult] = useState<any | null>(null);

  // Funding state
  const [fundingProjectId, setFundingProjectId] = useState<string | null>(null);
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);

  // New R&D Project Form Modal
  const [showNewRndModal, setShowNewRndModal] = useState<boolean>(false);
  const [newRndTitle, setNewRndTitle] = useState<string>('');
  const [newRndCodename, setNewRndCodename] = useState<string>('');
  const [newRndCategory, setNewRndCategory] = useState<string>('BASE_L2_SMART_DEEDS');
  const [newRndObjective, setNewRndObjective] = useState<string>('');
  const [newRndLead, setNewRndLead] = useState<string>('Leonard Garcia & AI Labs');
  const [newRndBudget, setNewRndBudget] = useState<number>(1000000);

  const refreshData = () => {
    setTechModules(realEstateAcquisitionService.getTechModules());
    setRndProjects(realEstateAcquisitionService.getRndProjects());
  };

  const handleFundProject = async (projId: string, amount: number) => {
    setFundingProjectId(projId);
    try {
      const res = await realEstateAcquisitionService.fundRndProject(projId, amount);
      setActionFeedback(res.message);
      refreshData();
      setTimeout(() => setActionFeedback(null), 5000);
    } catch (err: any) {
      setActionFeedback(`Failed to fund: ${err?.message || 'Error'}`);
    } finally {
      setFundingProjectId(null);
    }
  };

  const handleRunSimulation = async () => {
    setSimRunning(true);
    setSimResult(null);
    const targetProp = properties.find(p => p.id === simPropertyId) || properties[0];

    setTimeout(() => {
      setSimRunning(false);
      if (selectedTech.category === 'SPATIAL_LIDAR') {
        setSimResult({
          type: 'LiDAR Spatial Scan Results',
          property: targetProp.title,
          structuralIntegrityScore: '94.2 / 100',
          roofCondition: 'Trusses solid; 14 shingles need replacement ($1,250)',
          foundationLeveling: '±0.18 degree tilt (within safe tolerance)',
          permitAudit: 'Verified: 1,850 sqft matches city tax records (0 unpermitted additions)',
          estimatedRehabCost: targetProp.estimatedRehabCost,
          cadFileGenerated: `CAD-${targetProp.id.toUpperCase()}-BIM-MESH.dwg (Base L2 Verified)`
        });
      } else if (selectedTech.category === 'AUTONOMOUS_UNDERWRITING') {
        setSimResult({
          type: 'AVM 4.0 Valuation & Monte Carlo Run',
          property: targetProp.title,
          predictedARV: targetProp.afterRepairValue,
          maximumAllowableOffer70: Math.round(targetProp.afterRepairValue * 0.70 - targetProp.estimatedRehabCost),
          instantCashOffer: targetProp.instantCashOfferPrice,
          projectedFlipProfit: Math.round(targetProp.afterRepairValue - targetProp.instantCashOfferPrice - targetProp.estimatedRehabCost - 25000),
          estimatedDaysOnMarket: '11 Days (Top 2% High-Velocity Micro-Market)',
          confidenceInterval: '98.7% (150 MLS & County Deed Comparables)'
        });
      } else if (selectedTech.category === 'ZERO_KNOWLEDGE_POF') {
        setSimResult({
          type: 'Zero-Knowledge Proof of Funds Certificate (ZK-POF)',
          beneficiary: 'Leonard Garcia / OmniEstate Capital Holding LLC',
          liquidityTier: '$25,000,000 Verified Cash Reserve',
          hashProof: '0x8f73b1a92c3d4e5f0123456789abcdef8899aabbccddeeff0011223344556677',
          snarkVerifier: 'Groth16 Verifier Contract (Base L2)',
          brokerAcceptanceStatus: 'INSTITUTIONAL_ACCEPTED (100% Zero Leakage of Bank Routing/Tax ID)'
        });
      } else {
        setSimResult({
          type: 'Frontier Tech Execution Telemetry',
          module: selectedTech.name,
          property: targetProp.title,
          status: 'SUCCESS_EXECUTED',
          smartContractReceipt: `0x${Array.from({length: 40}, () => Math.floor(Math.random()*16).toString(16)).join('')}`,
          blockchainNetwork: selectedTech.isDeployedOnBaseL2 ? 'Base L2 (EVM Mainnet)' : 'Quantum GIS Cloud API',
          readinessStatus: selectedTech.readinessLevel
        });
      }
    }, 900);
  };

  const handleCreateNewRnd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRndTitle.trim() || !newRndCodename.trim()) return;

    const newProject: RealEstateRndProject = {
      id: `rnd-custom-${Date.now()}`,
      title: newRndTitle,
      codename: (newRndCodename || '').toUpperCase().startsWith('PROJECT')
        ? (newRndCodename || '').toUpperCase()
        : `PROJECT ${(newRndCodename || '').toUpperCase()}`,
      category: newRndCategory as any,
      objective: newRndObjective || 'Autonomous real estate innovation and institutional scaling.',
      researchLead: newRndLead,
      allocatedBudgetUsd: newRndBudget,
      fundedUsd: Math.round(newRndBudget * 0.25),
      progressPercentage: 25,
      status: 'PROTOTYPING',
      deliverables: [
        'Architecture specification & technical whitepaper',
        'Interactive sandbox prototype for Leonard Garcia',
        'Base L2 smart contract & API hooks'
      ],
      lastUpdate: new Date().toISOString().split('T')[0]
    };

    // Add to service
    (realEstateAcquisitionService as any).rndProjects.unshift(newProject);
    refreshData();
    setShowNewRndModal(false);
    setActionFeedback(`New R&D Project "${newProject.codename}" initialized and seeded with initial capital!`);
    setTimeout(() => setActionFeedback(null), 5000);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto text-slate-100">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-[#0e1628] via-[#101935] to-[#1a1233] border border-cyan-500/30 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold font-mono bg-cyan-500/20 text-cyan-300 border border-cyan-400/40">
                OMNIESTATE™ R&D & TECH DIVISION
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold font-mono bg-purple-500/20 text-purple-300 border border-purple-400/40">
                UCC ARTICLE 12 & BASE L2
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Real Estate Frontier Technology & Advanced R&D Laboratory
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
              Proprietary deep-tech stack powering Leonard Garcia&apos;s instant home acquisitions: Millimeter-resolution Spatial LiDAR, Autonomous AVM 4.0, Quantum GIS ADU entitlement models, and Base L2 Controllable Electronic Record (CER) deeds.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowNewRndModal(true)}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 text-black font-extrabold text-xs shadow-lg flex items-center gap-2 cursor-pointer transition-all"
            >
              <span className="material-symbols-outlined text-[18px]">science</span>
              <span>+ Propose New R&D Tech</span>
            </button>
            {onOpenBanking && (
              <button
                type="button"
                onClick={onOpenBanking}
                className="px-3.5 py-2.5 rounded-xl bg-[#14192b] hover:bg-[#1f2642] border border-cyan-500/30 text-cyan-300 font-bold text-xs flex items-center gap-2 cursor-pointer transition-all"
              >
                <span className="material-symbols-outlined text-[18px]">account_balance</span>
                <span>Treasury Liquidity</span>
              </button>
            )}
          </div>
        </div>

        {/* Global Tech Metrics Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-slate-700/50">
          <div className="bg-[#0b0f1c]/70 p-3 rounded-xl border border-slate-800">
            <div className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Active R&D Capital</div>
            <div className="text-lg font-black text-white font-mono">$7,650,000 USD</div>
            <div className="text-[10px] text-emerald-400 flex items-center gap-1 mt-0.5">
              <span>●</span> 100% Fully Funded via Treasury
            </div>
          </div>
          <div className="bg-[#0b0f1c]/70 p-3 rounded-xl border border-slate-800">
            <div className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Base L2 CER Deeds</div>
            <div className="text-lg font-black text-cyan-400 font-mono">UCC § 12-105</div>
            <div className="text-[10px] text-slate-300 mt-0.5">Instant Atomic Escrow</div>
          </div>
          <div className="bg-[#0b0f1c]/70 p-3 rounded-xl border border-slate-800">
            <div className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">LiDAR Point Cloud</div>
            <div className="text-lg font-black text-purple-300 font-mono">±1.5mm Precision</div>
            <div className="text-[10px] text-slate-300 mt-0.5">Drone & Smartphone Mesh</div>
          </div>
          <div className="bg-[#0b0f1c]/70 p-3 rounded-xl border border-slate-800">
            <div className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Instant Valuation</div>
            <div className="text-lg font-black text-amber-300 font-mono">&lt; 450ms Latency</div>
            <div className="text-[10px] text-slate-300 mt-0.5">150 Micro-Variables AVM</div>
          </div>
        </div>
      </div>

      {actionFeedback && (
        <div className="p-3.5 bg-emerald-950/80 border border-emerald-500/50 rounded-xl text-emerald-300 text-xs font-semibold flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[20px] text-emerald-400">check_circle</span>
            <span>{actionFeedback}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionFeedback(null)}
            className="text-emerald-400 hover:text-white"
          >
            ✕
          </button>
        </div>
      )}

      {/* Sub-Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
        <button
          type="button"
          onClick={() => setActiveSubTab('tech_modules')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeSubTab === 'tech_modules'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40 shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <span className="material-symbols-outlined text-[16px]">memory</span>
          <span>Frontier Tech Modules ({techModules.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('rnd_lab')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeSubTab === 'rnd_lab'
              ? 'bg-purple-500/20 text-purple-300 border border-purple-400/40 shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <span className="material-symbols-outlined text-[16px]">biotech</span>
          <span>Active R&D Lab & Capital Grants ({rndProjects.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('simulator')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeSubTab === 'simulator'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-400/40 shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <span className="material-symbols-outlined text-[16px]">play_circle</span>
          <span>Live Tech Simulation Rig</span>
        </button>
      </div>

      {/* SUB-TAB 1: TECH MODULES */}
      {activeSubTab === 'tech_modules' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left List */}
          <div className="space-y-3 lg:col-span-1">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider px-1">
              Select Proprietary Module
            </div>
            {techModules.map(mod => {
              const isSelected = selectedTech.id === mod.id;
              return (
                <div
                  key={mod.id}
                  onClick={() => setSelectedTech(mod)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#151c33] border-cyan-400 shadow-md shadow-cyan-950/50'
                      : 'bg-[#0f1322] border-slate-800 hover:border-slate-700 hover:bg-[#12172a]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-xs font-extrabold text-white truncate">
                      {mod.name}
                    </span>
                    <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full font-mono shrink-0 ${
                      mod.readinessLevel === 'PRODUCTION'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                    }`}>
                      {mod.readinessLevel}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 line-clamp-2">
                    {mod.headline}
                  </p>
                  <div className="flex items-center gap-3 mt-3 pt-2 border-t border-slate-800/60 text-[10px] text-slate-400">
                    <span className="font-mono text-cyan-300">
                      {mod.isDeployedOnBaseL2 ? '⛓️ Base L2 Deployed' : '☁️ Quantum GIS Cloud'}
                    </span>
                    <span>•</span>
                    <span className="truncate">{mod.category.replace(/_/g, ' ')}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Detail Pane */}
          <div className="lg:col-span-2 space-y-5">
            <div className="bg-[#0f1322] border border-cyan-500/30 rounded-2xl p-6 shadow-xl space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-cyan-400 uppercase font-bold">
                      {selectedTech.category.replace(/_/g, ' ')}
                    </span>
                    <span className="text-xs text-slate-500">|</span>
                    <span className="text-xs text-emerald-400 font-mono font-bold">
                      {selectedTech.readinessLevel}
                    </span>
                  </div>
                  <h3 className="text-xl font-black text-white mt-1">
                    {selectedTech.name}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setActiveSubTab('simulator');
                  }}
                  className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-extrabold text-xs flex items-center gap-2 shadow-md cursor-pointer transition-all self-start"
                >
                  <span className="material-symbols-outlined text-[16px]">play_arrow</span>
                  <span>Test in Live Simulator</span>
                </button>
              </div>

              <div>
                <h4 className="text-sm font-bold text-cyan-200 mb-1">
                  {selectedTech.headline}
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {selectedTech.description}
                </p>
              </div>

              {/* Metrics Grid */}
              <div>
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Key Operational Benchmarks
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {selectedTech.metrics.map((m, idx) => (
                    <div key={idx} className="bg-[#151c33] p-3 rounded-xl border border-slate-800">
                      <div className="text-[10px] text-slate-400 font-semibold">{m.label}</div>
                      <div className="text-base font-black text-white font-mono mt-0.5">{m.value}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Capabilities */}
              <div>
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Core Architectural Capabilities
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {selectedTech.capabilities.map((cap, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-xs text-slate-300 bg-[#12172a] p-2.5 rounded-lg border border-slate-800/80">
                      <span className="material-symbols-outlined text-cyan-400 text-[16px] shrink-0 mt-0.5">
                        verified
                      </span>
                      <span>{cap}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Smart Contract / Endpoint Reference */}
              <div className="p-3 bg-[#0a0d17] rounded-xl border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div>
                  <span className="text-slate-400 font-semibold">Deployment Interface: </span>
                  <span className="font-mono text-cyan-300 break-all select-all">
                    {selectedTech.smartContractOrApiEndpoint}
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-cyan-950 text-cyan-300 border border-cyan-500/40 shrink-0">
                  {selectedTech.isDeployedOnBaseL2 ? 'Base L2 Mainnet' : 'REST / Webhook API'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: R&D LAB & CAPITAL GRANTS */}
      {activeSubTab === 'rnd_lab' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#0f1322] p-4 rounded-xl border border-slate-800">
            <div>
              <h3 className="text-sm font-black text-white">Active Research & Development Pipeline</h3>
              <p className="text-xs text-slate-400">
                Grant funding directly allocated from Leonard Garcia&apos;s Treasury Reserve for autonomous real estate dominance.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowNewRndModal(true)}
              className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-extrabold text-xs flex items-center gap-1.5 cursor-pointer shadow-md transition-all self-start"
            >
              <span className="material-symbols-outlined text-[16px]">add_circle</span>
              <span>Create New R&D Initiative</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {rndProjects.map(proj => {
              const fundingRatio = Math.min(100, Math.round((proj.fundedUsd / proj.allocatedBudgetUsd) * 100));
              const isFunding = fundingProjectId === proj.id;

              return (
                <div
                  key={proj.id}
                  className="bg-[#0e1220] border border-purple-500/30 rounded-2xl p-5 shadow-lg flex flex-col justify-between space-y-4 hover:border-purple-400 transition-all"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-black font-mono bg-purple-950 text-purple-300 border border-purple-500/40">
                        {proj.codename}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full font-mono ${
                        proj.status === 'READY_FOR_MAINNET'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                      }`}>
                        {proj.status.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <h4 className="text-base font-extrabold text-white">
                      {proj.title}
                    </h4>

                    <p className="text-xs text-slate-300 leading-relaxed">
                      {proj.objective}
                    </p>

                    <div className="text-[11px] text-slate-400 pt-1">
                      <span className="text-slate-500">Principal Investigator: </span>
                      <span className="text-slate-200 font-semibold">{proj.researchLead}</span>
                    </div>
                  </div>

                  {/* Progress & Budget */}
                  <div className="space-y-3 pt-3 border-t border-slate-800">
                    <div className="flex justify-between text-xs font-mono">
                      <span className="text-slate-400">Development Progress:</span>
                      <span className="text-purple-300 font-bold">{proj.progressPercentage}%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-purple-500 via-pink-500 to-cyan-400 transition-all duration-500"
                        style={{ width: `${proj.progressPercentage}%` }}
                      />
                    </div>

                    <div className="flex justify-between text-[11px] text-slate-400 font-mono">
                      <span>Funded: <strong className="text-emerald-400">${proj.fundedUsd.toLocaleString()}</strong></span>
                      <span>Budget: <strong className="text-white">${proj.allocatedBudgetUsd.toLocaleString()}</strong> ({fundingRatio}%)</span>
                    </div>

                    {/* Deliverables Checklist */}
                    <div className="space-y-1.5 pt-2">
                      <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Key Milestones & Deliverables:</div>
                      {proj.deliverables.map((del, dIdx) => (
                        <div key={dIdx} className="flex items-center gap-1.5 text-[11px] text-slate-300">
                          <span className="material-symbols-outlined text-purple-400 text-[14px]">
                            check_circle
                          </span>
                          <span>{del}</span>
                        </div>
                      ))}
                    </div>

                    {/* Capital Allocation Controls */}
                    <div className="pt-2 flex items-center gap-2">
                      <button
                        type="button"
                        disabled={isFunding || proj.fundedUsd >= proj.allocatedBudgetUsd}
                        onClick={() => handleFundProject(proj.id, 100000)}
                        className="flex-1 py-2 rounded-xl bg-purple-900/60 hover:bg-purple-800 text-purple-200 font-bold text-xs border border-purple-500/40 transition-all cursor-pointer disabled:opacity-50"
                      >
                        {isFunding ? 'Allocating...' : '+ Allocate $100,000'}
                      </button>
                      <button
                        type="button"
                        disabled={isFunding || proj.fundedUsd >= proj.allocatedBudgetUsd}
                        onClick={() => handleFundProject(proj.id, 250000)}
                        className="flex-1 py-2 rounded-xl bg-cyan-950 hover:bg-cyan-900 text-cyan-300 font-bold text-xs border border-cyan-500/40 transition-all cursor-pointer disabled:opacity-50"
                      >
                        {isFunding ? 'Allocating...' : '+ Allocate $250,000'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUB-TAB 3: SIMULATOR RIG */}
      {activeSubTab === 'simulator' && (
        <div className="space-y-6">
          <div className="bg-[#0f1322] border border-amber-500/30 rounded-2xl p-6 shadow-xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <span className="text-xs font-mono text-amber-400 uppercase font-bold">
                  AUTONOMOUS EXECUTION RIG
                </span>
                <h3 className="text-xl font-black text-white mt-1">
                  Run Live Frontier Technology Simulation
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Select any target distressed property from the marketplace and execute real-time LiDAR scans, AVM underwriting, or ZK Proof of Funds.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={simRunning}
                  onClick={handleRunSimulation}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-black font-black text-xs shadow-lg flex items-center gap-2 cursor-pointer transition-all disabled:opacity-50"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {simRunning ? 'hourglass_top' : 'bolt'}
                  </span>
                  <span>{simRunning ? 'Executing Neural Simulation...' : 'Execute Live Simulation'}</span>
                </button>
              </div>
            </div>

            {/* Input Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Select Target Real Estate Asset:
                </label>
                <select
                  value={simPropertyId}
                  onChange={(e) => setSimPropertyId(e.target.value)}
                  className="w-full bg-[#151c33] border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
                >
                  {properties.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.title} — ${p.instantCashOfferPrice.toLocaleString()} ({p.address.city}, {p.address.state})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Select Technology Pipeline:
                </label>
                <select
                  value={selectedTech.id}
                  onChange={(e) => {
                    const found = techModules.find(m => m.id === e.target.value);
                    if (found) setSelectedTech(found);
                  }}
                  className="w-full bg-[#151c33] border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
                >
                  {techModules.map(m => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.category})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Simulation Results Box */}
            {simRunning && (
              <div className="p-8 bg-[#0a0d17] border border-amber-500/40 rounded-xl flex flex-col items-center justify-center space-y-3">
                <div className="w-8 h-8 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
                <p className="text-xs font-mono text-amber-300 animate-pulse">
                  Interfacing with spatial point cloud & Base L2 testnet contract...
                </p>
              </div>
            )}

            {simResult && !simRunning && (
              <div className="bg-[#0a0d17] border border-emerald-500/40 rounded-xl p-5 space-y-4 animate-in fade-in">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-emerald-400 text-[20px]">
                      check_circle
                    </span>
                    <span className="text-sm font-black text-white font-mono">
                      {simResult.type}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/40">
                    LATENCY: 412ms • VERIFIED
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {Object.entries(simResult).map(([key, value], idx) => {
                    if (key === 'type') return null;
                    return (
                      <div key={idx} className="bg-[#12172a] p-3 rounded-lg border border-slate-800/80">
                        <div className="text-[10px] text-slate-400 uppercase font-semibold">
                          {key.replace(/([A-Z])/g, ' $1')}
                        </div>
                        <div className="text-xs font-bold text-white font-mono mt-0.5 break-all">
                          {typeof value === 'number' ? `$${value.toLocaleString()}` : String(value)}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {onSelectPropertyForOffer && (
                  <div className="pt-2 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        const target = properties.find(p => p.id === simPropertyId);
                        if (target) onSelectPropertyForOffer(target);
                      }}
                      className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-xs shadow-md cursor-pointer transition-all flex items-center gap-1.5"
                    >
                      <span className="material-symbols-outlined text-[16px]">assignment_turned_in</span>
                      <span>Generate Instant Cash Offer Based on this Scan</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL: PROPOSE NEW R&D PROJECT */}
      {showNewRndModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-[#0f1322] border border-cyan-500/40 rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-cyan-400 text-[22px]">science</span>
                <h3 className="text-base font-extrabold text-white">Research & Develop New Technology</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowNewRndModal(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateNewRnd} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-bold mb-1">Project Codename</label>
                <input
                  type="text"
                  required
                  value={newRndCodename}
                  onChange={(e) => setNewRndCodename(e.target.value)}
                  placeholder="e.g. PROJECT NEURAL-TITLE or PROJECT APEX-ROOF"
                  className="w-full bg-[#151c33] border border-slate-700 rounded-xl px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Technology Title</label>
                <input
                  type="text"
                  required
                  value={newRndTitle}
                  onChange={(e) => setNewRndTitle(e.target.value)}
                  placeholder="e.g. Zero-Counterparty County E-Recording Oracle"
                  className="w-full bg-[#151c33] border border-slate-700 rounded-xl px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Domain Category</label>
                <select
                  value={newRndCategory}
                  onChange={(e) => setNewRndCategory(e.target.value)}
                  className="w-full bg-[#151c33] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
                >
                  <option value="SPATIAL_LIDAR">Spatial LiDAR & Thermography</option>
                  <option value="AUTONOMOUS_UNDERWRITING">Autonomous AVM Underwriting</option>
                  <option value="ZONING_QUANTUM_GIS">Quantum GIS & Zoning Entitlements</option>
                  <option value="BASE_L2_SMART_DEEDS">Base L2 Smart Deeds & Escrow</option>
                  <option value="ZERO_KNOWLEDGE_POF">Zero-Knowledge Proof of Funds</option>
                  <option value="IOT_SMART_LOCKS">IoT Smart Key Locker Protocol</option>
                  <option value="ESG_MICROGRID_TELEMETRY">ESG Microgrid & Solar BESS</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Target Research Objective</label>
                <textarea
                  rows={3}
                  required
                  value={newRndObjective}
                  onChange={(e) => setNewRndObjective(e.target.value)}
                  placeholder="Describe the technological breakthrough, speed improvements, and legal advantages..."
                  className="w-full bg-[#151c33] border border-slate-700 rounded-xl px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Research Lead</label>
                  <input
                    type="text"
                    value={newRndLead}
                    onChange={(e) => setNewRndLead(e.target.value)}
                    className="w-full bg-[#151c33] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Allocated Budget ($ USD)</label>
                  <input
                    type="number"
                    min={100000}
                    step={50000}
                    value={newRndBudget}
                    onChange={(e) => setNewRndBudget(Number(e.target.value))}
                    className="w-full bg-[#151c33] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              <div className="pt-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowNewRndModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 text-black font-black shadow-lg cursor-pointer hover:from-cyan-400 hover:to-teal-400"
                >
                  Authorize & Allocate Capital
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
