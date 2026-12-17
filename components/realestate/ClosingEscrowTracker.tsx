import React, { useState, useEffect } from 'react';
import { RealEstateClosingFile } from '../../types/realEstateAcquisition';
import { realEstateAcquisitionService } from '../../services/realEstateAcquisitionService';

interface ClosingEscrowTrackerProps {
  closingFiles: RealEstateClosingFile[];
  onFileUpdated: () => void;
  onClose?: () => void;
}

export const ClosingEscrowTracker: React.FC<ClosingEscrowTrackerProps> = ({
  closingFiles,
  onFileUpdated,
  onClose
}) => {
  const [selectedFileId, setSelectedFileId] = useState<string>(
    closingFiles[0]?.id || ''
  );
  const [isAdvancing, setIsAdvancing] = useState<boolean>(false);

  const currentFile = closingFiles.find(f => f.id === selectedFileId) || closingFiles[0];

  useEffect(() => {
    if (!selectedFileId && closingFiles.length > 0) {
      setSelectedFileId(closingFiles[0].id);
    }
  }, [closingFiles, selectedFileId]);

  if (!currentFile) {
    return (
      <div className="p-8 text-center bg-[#0e101c] rounded-2xl border border-[#232942] text-slate-400">
        <span className="material-symbols-outlined text-[36px] text-slate-500 mb-2">folder_open</span>
        <p>No active closing files in escrow. Submit a cash offer on a property to begin the 7-day closing pipeline.</p>
      </div>
    );
  }

  const handleAdvanceStep = async (stepNum: number) => {
    setIsAdvancing(true);
    try {
      await realEstateAcquisitionService.advanceClosingMilestone(currentFile.id, stepNum);
      onFileUpdated();
    } catch (err) {
      console.error('Error advancing milestone:', err);
    } finally {
      setIsAdvancing(false);
    }
  };

  return (
    <div className="bg-[#0e101c] border border-[#232942] rounded-2xl p-6 text-white max-w-5xl mx-auto shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-[#1e2338]">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-cyan-500/20 text-cyan-300 rounded-xl border border-cyan-500/40">
            <span className="material-symbols-outlined text-[24px]">account_balance_wallet</span>
          </div>
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              Autonomous Escrow & 7-Day Closing Pipeline
            </h2>
            <p className="text-xs text-slate-400">
              Real-time settlement tracking, title clearance, HUD-1 prorations & statutory deed transfer
            </p>
          </div>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-[#1f2438] transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        )}
      </div>

      {/* File Selector if multiple */}
      {closingFiles.length > 1 && (
        <div className="flex items-center gap-2 my-3 overflow-x-auto pb-1">
          {closingFiles.map(f => (
            <button
              key={f.id}
              type="button"
              onClick={() => setSelectedFileId(f.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 border transition-all ${
                selectedFileId === f.id
                  ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500'
                  : 'bg-[#141828] text-slate-400 border-[#232942]'
              }`}
            >
              {f.propertyAddress.split(',')[0]} ({f.progressPercentage}%)
            </button>
          ))}
        </div>
      )}

      {/* Overview Card */}
      <div className="bg-[#141828] border border-[#232942] rounded-xl p-4 my-4 grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
        <div>
          <span className="text-slate-400">Property:</span>
          <div className="font-bold text-white truncate">{currentFile.propertyAddress}</div>
        </div>
        <div>
          <span className="text-slate-400">Agreed Price:</span>
          <div className="font-bold text-emerald-400 font-mono text-sm">${currentFile.agreedPrice.toLocaleString()}</div>
        </div>
        <div>
          <span className="text-slate-400">Escrow Company:</span>
          <div className="font-semibold text-slate-200 truncate">{currentFile.escrowCompany}</div>
        </div>
        <div>
          <span className="text-slate-400">Target Closing:</span>
          <div className="font-bold text-cyan-300">{currentFile.targetClosingDate}</div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="space-y-1.5 my-5">
        <div className="flex justify-between text-xs font-semibold">
          <span className="text-slate-300">Closing Milestones Progress</span>
          <span className="text-cyan-400 font-mono">{currentFile.progressPercentage}% Complete</span>
        </div>
        <div className="w-full h-2.5 bg-[#080910] rounded-full overflow-hidden border border-[#1e2338]">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-400 rounded-full transition-all duration-500"
            style={{ width: `${currentFile.progressPercentage}%` }}
          />
        </div>
      </div>

      {/* 7 Milestones Steps */}
      <div className="space-y-3 my-5">
        {currentFile.milestones.map((m) => {
          const isCompleted = m.status === 'COMPLETED';
          const isInProgress = m.status === 'IN_PROGRESS';

          return (
            <div
              key={m.step}
              className={`p-3.5 rounded-xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 transition-all ${
                isCompleted
                  ? 'bg-[#101422] border-emerald-500/40 text-slate-200'
                  : isInProgress
                  ? 'bg-[#13192e] border-cyan-500/50 shadow-md ring-1 ring-cyan-500/30'
                  : 'bg-[#0b0d16] border-[#1e2338] text-slate-500 opacity-70'
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
                    isCompleted
                      ? 'bg-emerald-500 text-black'
                      : isInProgress
                      ? 'bg-cyan-500 text-black animate-pulse'
                      : 'bg-[#181d2e] text-slate-500'
                  }`}
                >
                  {isCompleted ? (
                    <span className="material-symbols-outlined text-[16px]">check</span>
                  ) : (
                    m.step
                  )}
                </div>

                <div>
                  <div className="text-xs font-bold flex items-center gap-2">
                    <span className={isCompleted ? 'text-white' : isInProgress ? 'text-cyan-300' : 'text-slate-400'}>
                      {m.name}
                    </span>
                    {isCompleted && (
                      <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.2 rounded border border-emerald-500/40">
                        Verified
                      </span>
                    )}
                    {isInProgress && (
                      <span className="text-[10px] bg-cyan-500/20 text-cyan-300 px-2 py-0.2 rounded border border-cyan-500/40 animate-pulse">
                        In Progress
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">{m.description}</p>
                  {m.verifiedBy && (
                    <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                      Auditor: {m.verifiedBy} {m.completedAt && `• ${new Date(m.completedAt).toLocaleTimeString()}`}
                    </div>
                  )}
                </div>
              </div>

              {isInProgress && (
                <button
                  type="button"
                  disabled={isAdvancing}
                  onClick={() => handleAdvanceStep(m.step)}
                  className="px-3.5 py-1.5 bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-black font-extrabold rounded-lg text-xs shadow-md shrink-0 self-end sm:self-center cursor-pointer transition-all"
                >
                  Verify & Complete Step
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Lockbox Code if fully acquired */}
      {currentFile.progressPercentage === 100 && (
        <div className="bg-gradient-to-r from-emerald-950/60 to-teal-950/60 border border-emerald-500/50 rounded-2xl p-5 text-center space-y-2">
          <span className="material-symbols-outlined text-emerald-400 text-[36px]">key</span>
          <h3 className="text-base font-bold text-white">Acquisition Successfully Closed & Recorded!</h3>
          <p className="text-xs text-slate-300">
            Statutory Deed registered. Electronic Master Lockbox Key Code:
          </p>
          <div className="inline-block bg-black px-4 py-2 rounded-xl text-lg font-mono font-black text-emerald-400 border border-emerald-500/40 tracking-wider">
            {currentFile.lockboxCode || 'KEY-7408-AUSTIN'}
          </div>
        </div>
      )}

      {/* HUD-1 Settlement Statement Summary */}
      <div className="bg-[#141828] border border-[#232942] rounded-xl p-4 mt-5 space-y-2">
        <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center justify-between">
          <span>HUD-1 / ALTA Settlement Breakdown</span>
          <span className="text-slate-400 font-mono text-[10px]">Zero Buyer Commissions</span>
        </h4>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-mono">
          <div className="p-2 bg-[#0a0c14] rounded-lg">
            <span className="text-slate-500">Purchase Price:</span>
            <div className="text-white font-bold">${currentFile.settlementStatement.purchasePrice.toLocaleString()}</div>
          </div>
          <div className="p-2 bg-[#0a0c14] rounded-lg">
            <span className="text-slate-500">EMD Credit:</span>
            <div className="text-emerald-400 font-bold">-${currentFile.settlementStatement.earnestMoneyCredit.toLocaleString()}</div>
          </div>
          <div className="p-2 bg-[#0a0c14] rounded-lg">
            <span className="text-slate-500">Title & Escrow Fees:</span>
            <div className="text-slate-300">${(currentFile.settlementStatement.titleInsuranceFee + currentFile.settlementStatement.escrowClosingFee).toLocaleString()}</div>
          </div>
          <div className="p-2 bg-[#0a0c14] rounded-lg border border-cyan-500/30">
            <span className="text-cyan-400">Total Cash to Close:</span>
            <div className="text-cyan-300 font-bold">${currentFile.settlementStatement.totalCashDueAtClosing.toLocaleString()}</div>
          </div>
        </div>
      </div>
    </div>
  );
};
