import React, { useState, useEffect } from 'react';
import { TreasuryBatch, BankAccount } from '../../types/banking';
import { bankingService } from '../../services/bankingService';

interface TreasuryBatchViewProps {
  accounts: BankAccount[];
  onRefresh: () => void;
  onShowToast: (msg: string, type: 'success' | 'error' | 'info') => void;
}

export const TreasuryBatchView: React.FC<TreasuryBatchViewProps> = ({
  accounts,
  onRefresh,
  onShowToast
}) => {
  const [batches, setBatches] = useState<TreasuryBatch[]>([]);
  const [loading, setLoading] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedBatchForXml, setSelectedBatchForXml] = useState<string | null>(null);
  const [xmlPayload, setXmlPayload] = useState<string>('');
  const [xmlMsgType, setXmlMsgType] = useState<'pain.001.001.09' | 'pacs.008.001.08' | 'camt.053.001.08'>('pain.001.001.09');

  // Form State
  const [batchTitle, setBatchTitle] = useState('Executive & Engineering Bi-Weekly Payroll');
  const [batchCategory, setBatchCategory] = useState<'payroll' | 'vendor_disbursement' | 'dividend_distribution' | 'tax_withholding'>('payroll');
  const [sourceAccountId, setSourceAccountId] = useState(accounts[0]?.id || 'acc_chk_01');
  const [itemsText, setItemsText] = useState(
    JSON.stringify(
      [
        { recipientName: 'Dr. Evelyn Vance (Chief AI Officer)', routingOrBic: '121000358', accountNumber: '884920194', amount: 18500.00, memo: 'Payroll Q3 W2' },
        { recipientName: 'Marcus Vance (Principal Systems Arch)', routingOrBic: '021000021', accountNumber: '992014821', amount: 15200.00, memo: 'Payroll Q3 W2' },
        { recipientName: 'First Reserve Cloud Infrastructure (AWS)', routingOrBic: '071000288', accountNumber: '110294829', amount: 9840.50, memo: 'Dedicated H100 GPU Cluster' }
      ],
      null,
      2
    )
  );

  const fetchBatches = async () => {
    setLoading(true);
    const res = await bankingService.getTreasuryBatches();
    setBatches(res);
    setLoading(false);
  };

  useEffect(() => {
    fetchBatches();
  }, []);

  const handleCreateBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const parsedItems = JSON.parse(itemsText);
      const res = await bankingService.createTreasuryBatch({
        title: batchTitle,
        category: batchCategory,
        sourceAccountId,
        items: parsedItems
      });
      if (res.success && res.batch) {
        onShowToast(`Created batch ${res.batch.id} (${res.batch.recipientCount} recipients)`, 'success');
        setIsCreateOpen(false);
        fetchBatches();
      } else {
        onShowToast(res.error || 'Failed to create batch', 'error');
      }
    } catch (e: any) {
      onShowToast('Invalid JSON in recipient items payload', 'error');
    }
  };

  const handleExecute = async (batchId: string) => {
    setLoading(true);
    const res = await bankingService.executeTreasuryBatch(batchId);
    setLoading(false);
    if (res.success) {
      onShowToast(res.message, 'success');
      fetchBatches();
      onRefresh();
    } else {
      onShowToast(res.message, 'error');
    }
  };

  const handleGenerateXml = async (bId?: string) => {
    const res = await bankingService.generateIso20022(xmlMsgType, bId);
    if (res.success) {
      setXmlPayload(res.xmlPayload);
      setSelectedBatchForXml(bId || 'all');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header action bar */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-5 bg-[#121420] border border-[#23263b] rounded-2xl">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-white tracking-wide">Treasury Batch Engine & ISO 20022 Messaging</h3>
            <span className="px-2 py-0.5 text-[10px] font-mono font-semibold rounded bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
              NACHA / FedACH / SWIFT MX
            </span>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            Automated corporate payroll, vendor bulk disbursements, and ISO 20022 XML generation (pain.001, pacs.008, camt.053).
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleGenerateXml()}
            className="flex items-center gap-1.5 px-3 py-2 bg-[#1c1f30] hover:bg-[#282c44] border border-[#2f334d] text-zinc-200 text-xs font-semibold rounded-xl transition shadow cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">code</span>
            ISO 20022 Viewer
          </button>
          <button
            onClick={() => setIsCreateOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white text-xs font-bold rounded-xl transition shadow cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">add_circle</span>
            New Disbursement Batch
          </button>
        </div>
      </div>

      {/* Batches Table */}
      <div className="bg-[#121420] border border-[#23263b] rounded-2xl overflow-hidden shadow-xl">
        <div className="px-5 py-4 border-b border-[#23263b] flex items-center justify-between">
          <span className="text-xs font-mono font-semibold text-zinc-300">CORPORATE DISBURSEMENT RUNS</span>
          <span className="text-xs font-mono text-zinc-500">{batches.length} BATCHES</span>
        </div>

        <div className="divide-y divide-[#23263b] overflow-x-auto">
          {batches.map((batch) => (
            <div key={batch.id} className="p-5 hover:bg-[#161826] transition flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-white">{batch.title}</span>
                  <span className="px-2 py-0.5 text-[10px] font-mono uppercase font-semibold rounded bg-zinc-800 text-zinc-300 border border-zinc-700">
                    {batch.category}
                  </span>
                  <span className={`px-2 py-0.5 text-[10px] font-mono font-semibold rounded ${
                    batch.status === 'executed' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                    batch.status === 'processing' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                    'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                  }`}>
                    {batch.status.toUpperCase()}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-xs text-zinc-400 font-mono">
                  <span>Batch ID: {batch.id}</span>
                  <span>•</span>
                  <span>Recipients: {batch.totalCount}</span>
                  <span>•</span>
                  <span>Created: {new Date(batch.createdAt).toLocaleDateString()}</span>
                  {batch.executedAt && <span>• Executed: {new Date(batch.executedAt).toLocaleTimeString()}</span>}
                </div>
                {/* Recipients preview */}
                <div className="pt-2 flex flex-wrap gap-2">
                  {(batch.items || []).map((item) => (
                    <span key={item.id} className="text-[11px] font-mono px-2 py-1 bg-[#1c1f30] border border-[#2f334d] text-zinc-300 rounded-lg">
                      {item.recipientName}: <strong className="text-emerald-400">${(item.amount ?? 0).toLocaleString()}</strong> ({item.status})
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-col items-end gap-2 shrink-0">
                <div className="text-right">
                  <span className="text-xs text-zinc-400 block font-mono">TOTAL BATCH AMOUNT</span>
                  <span className="text-lg font-bold font-mono text-emerald-400">${(batch.totalAmount ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setXmlMsgType('pain.001.001.09');
                      handleGenerateXml(batch.id);
                    }}
                    className="px-2.5 py-1 text-xs font-semibold text-zinc-300 bg-[#1c1f30] hover:bg-[#282c44] border border-[#2f334d] rounded-lg transition"
                    title="Export ISO 20022 XML"
                  >
                    Export XML
                  </button>

                  {batch.status !== 'executed' && (
                    <button
                      onClick={() => handleExecute(batch.id)}
                      disabled={loading}
                      className="px-3 py-1 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg transition shadow cursor-pointer disabled:opacity-50"
                    >
                      Disburse Now
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
          {batches.length === 0 && (
            <div className="p-8 text-center text-zinc-500 text-sm">
              No treasury batches found. Click "New Disbursement Batch" to prepare payroll or bulk vendor payouts.
            </div>
          )}
        </div>
      </div>

      {/* CREATE BATCH MODAL */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#121420] border border-[#2f334d] rounded-2xl w-full max-w-xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#23263b] pb-3">
              <h4 className="text-sm font-bold text-white">Create Corporate Disbursement Batch</h4>
              <button onClick={() => setIsCreateOpen(false)} className="text-zinc-400 hover:text-white">
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <form onSubmit={handleCreateBatch} className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-zinc-400 mb-1">BATCH TITLE</label>
                <input
                  type="text"
                  value={batchTitle}
                  onChange={(e) => setBatchTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-[#1c1f30] border border-[#2f334d] rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono text-zinc-400 mb-1">CATEGORY</label>
                  <select
                    value={batchCategory}
                    onChange={(e) => setBatchCategory(e.target.value as any)}
                    className="w-full px-3 py-2 bg-[#1c1f30] border border-[#2f334d] rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="payroll">Payroll (Direct Deposit)</option>
                    <option value="vendor_disbursement">Vendor Bulk Disbursement</option>
                    <option value="dividend_distribution">Shareholder Dividends</option>
                    <option value="tax_withholding">Tax Remittance (IRS/State)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono text-zinc-400 mb-1">SOURCE DEPOSIT ACCOUNT</label>
                  <select
                    value={sourceAccountId}
                    onChange={(e) => setSourceAccountId(e.target.value)}
                    className="w-full px-3 py-2 bg-[#1c1f30] border border-[#2f334d] rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                  >
                    {accounts.map(acc => (
                      <option key={acc.id} value={acc.id}>{acc.name} (${(acc.balance ?? acc.availableBalance ?? 0).toLocaleString()})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-mono text-zinc-400">RECIPIENTS JSON MANIFEST</label>
                  <span className="text-[10px] text-zinc-500 font-mono">name, routingOrBic, accountNumber, amount, memo</span>
                </div>
                <textarea
                  rows={6}
                  value={itemsText}
                  onChange={(e) => setItemsText(e.target.value)}
                  className="w-full px-3 py-2 bg-[#0a0b10] border border-[#2f334d] rounded-xl text-xs font-mono text-emerald-400 focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-white bg-[#1c1f30] rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-500 rounded-xl shadow cursor-pointer"
                >
                  Initialize Batch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ISO 20022 MODAL VIEWER */}
      {selectedBatchForXml && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#121420] border border-[#2f334d] rounded-2xl w-full max-w-2xl p-6 shadow-2xl space-y-4 flex flex-col max-h-[85vh]">
            <div className="flex items-center justify-between border-b border-[#23263b] pb-3">
              <div>
                <h4 className="text-sm font-bold text-white">ISO 20022 XML Message Inspector</h4>
                <p className="text-[11px] text-zinc-400 font-mono">Standardized Interbank Financial Messaging</p>
              </div>
              <button onClick={() => setSelectedBatchForXml(null)} className="text-zinc-400 hover:text-white">
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-zinc-400 font-mono">MESSAGE SCHEMA:</span>
              {(['pain.001.001.09', 'pacs.008.001.08', 'camt.053.001.08'] as const).map(schema => (
                <button
                  key={schema}
                  onClick={() => {
                    setXmlMsgType(schema);
                    handleGenerateXml(selectedBatchForXml === 'all' ? undefined : selectedBatchForXml);
                  }}
                  className={`px-2.5 py-1 rounded text-[11px] font-mono ${
                    xmlMsgType === schema ? 'bg-indigo-600 text-white font-bold' : 'bg-[#1c1f30] text-zinc-400 hover:text-white'
                  }`}
                >
                  {schema}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-auto bg-[#0a0b10] p-4 rounded-xl border border-[#23263b]">
              <pre className="text-[11px] font-mono text-emerald-400 leading-relaxed whitespace-pre-wrap">
                {xmlPayload}
              </pre>
            </div>

            <div className="flex justify-between items-center pt-2">
              <span className="text-[11px] font-mono text-zinc-400">Generated for FedACH / SWIFT Real-Time Rail</span>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(xmlPayload);
                  onShowToast('Copied ISO 20022 XML payload to clipboard', 'info');
                }}
                className="px-4 py-1.5 text-xs font-semibold bg-[#1c1f30] hover:bg-[#282c44] border border-[#2f334d] text-white rounded-xl"
              >
                Copy XML
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
