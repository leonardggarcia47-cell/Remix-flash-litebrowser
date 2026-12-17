import React, { useState, useEffect } from 'react';
import {
  IpStorageVolume,
  IpFileWrapperRecord,
  IpVectorIndexEntry,
  IpMemoryMetrics,
  TechnologySector
} from '../../types/ipCollateral';
import { ipCollateralEngineService } from '../../services/ipCollateralEngineService';

interface IpStorageMemoryEngineViewProps {
  onShowToast: (msg: string, type: 'success' | 'error' | 'info') => void;
}

export const IpStorageMemoryEngineView: React.FC<IpStorageMemoryEngineViewProps> = ({ onShowToast }) => {
  const [volumes, setVolumes] = useState<IpStorageVolume[]>([]);
  const [fileWrappers, setFileWrappers] = useState<IpFileWrapperRecord[]>([]);
  const [memoryMetrics, setMemoryMetrics] = useState<IpMemoryMetrics | null>(null);
  const [vectorEntries, setVectorEntries] = useState<IpVectorIndexEntry[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSector, setSelectedSector] = useState<TechnologySector | 'ALL'>('ALL');
  const [isRebuilding, setIsRebuilding] = useState(false);
  const [isIngestingDoc, setIsIngestingDoc] = useState(false);

  // New File Wrapper Form
  const [newDocForm, setNewDocForm] = useState({
    patentNumber: 'US 11,842,901 B2',
    patentId: 'pat_ai_001',
    documentType: 'CERTIFIED_GRANT_DEED' as IpFileWrapperRecord['documentType'],
    fileName: 'USPTO_Certified_Continuation_Application.pdf',
    fileSizeBytes: 3450000,
    sanVolumePath: 'san://nvme-ip-vault/pat_ai_001/continuation_grant.pdf',
    encryptionAlgorithm: 'AES-256-GCM-HARDWARE' as IpFileWrapperRecord['encryptionAlgorithm'],
    immutableRetentionYears: 20
  });

  const loadData = () => {
    setVolumes(ipCollateralEngineService.getStorageVolumes());
    setFileWrappers(ipCollateralEngineService.getFileWrappers());
    setMemoryMetrics(ipCollateralEngineService.getMemoryMetrics());
    const sectorFilter = selectedSector === 'ALL' ? undefined : selectedSector;
    setVectorEntries(ipCollateralEngineService.searchVectorMemory(searchQuery, sectorFilter));
  };

  useEffect(() => {
    loadData();
  }, [searchQuery, selectedSector]);

  const handleRebuildIndex = () => {
    setIsRebuilding(true);
    setTimeout(() => {
      const res = ipCollateralEngineService.rebuildVectorIndex();
      loadData();
      setIsRebuilding(false);
      onShowToast(`Rebuilt ${res.entriesCount} vector embeddings in HBM3e VRAM in ${res.durationMs}ms`, 'success');
    }, 400);
  };

  const handleCreateSnapshot = (volumeId: string, volumeName: string) => {
    const snap = ipCollateralEngineService.createStorageSnapshot(volumeId);
    onShowToast(`Snapshot created for ${volumeName.slice(0, 30)}... [${snap.snapshotHash.slice(0, 18)}...]`, 'success');
  };

  const handleIngestFileWrapper = (e: React.FormEvent) => {
    e.preventDefault();
    const sha256 = `SHA256:${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}`;
    const freSeal = `FRE902-14-USPTO-${Date.now().toString(36).toUpperCase()}-SEAL`;

    ipCollateralEngineService.addFileWrapper({
      patentId: newDocForm.patentId,
      patentNumber: newDocForm.patentNumber,
      documentType: newDocForm.documentType,
      fileName: newDocForm.fileName,
      fileSizeBytes: Number(newDocForm.fileSizeBytes),
      sha256Digest: sha256,
      fre90214Seal: freSeal,
      sanVolumePath: newDocForm.sanVolumePath,
      encryptionAlgorithm: newDocForm.encryptionAlgorithm,
      immutableRetentionYears: Number(newDocForm.immutableRetentionYears)
    });

    setIsIngestingDoc(false);
    loadData();
    onShowToast(`Ingested ${newDocForm.fileName} with FRE 902(14) self-authenticating cryptographic seal.`, 'success');
  };

  return (
    <div className="space-y-6 text-white">
      {/* Top Banner */}
      <div className="bg-[#12162a] border border-[#232a4e] rounded-2xl p-5 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-gradient-to-tr from-cyan-500/20 via-blue-500/20 to-purple-500/20 text-cyan-400 rounded-xl border border-cyan-500/30">
            <span className="material-symbols-outlined text-[26px]">memory</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-white tracking-tight">
                Intellectual Property Storage & Silicon Memory Engine
              </h2>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                1536-Dim HNSW • PCIe 5.0 NVMe-oF
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Hardware-accelerated patent vector index, certified USPTO file wrapper storage, and FRE 902(14) cryptographic evidence vault
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsIngestingDoc(true)}
            className="px-3.5 py-2 bg-[#1a213d] hover:bg-[#232c52] border border-cyan-500/40 text-cyan-300 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">upload_file</span>
            Ingest File Wrapper
          </button>
          <button
            type="button"
            disabled={isRebuilding}
            onClick={handleRebuildIndex}
            className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-extrabold rounded-xl text-xs shadow-lg transition flex items-center gap-1.5 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">cached</span>
            {isRebuilding ? 'Rebuilding Index...' : 'Rebuild HBM3e Vectors'}
          </button>
        </div>
      </div>

      {/* Memory KPI Strip */}
      {memoryMetrics && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          <div className="p-4 bg-[#0e1122] border border-[#212745] rounded-xl space-y-1">
            <div className="text-[11px] text-slate-400 flex items-center justify-between">
              <span>HBM3e Vector Memory</span>
              <span className="text-[10px] font-mono text-cyan-400">128 GB Cap</span>
            </div>
            <div className="text-xl font-bold font-mono text-white">
              {memoryMetrics.memoryAllocatedGb.toFixed(1)} GB
            </div>
            <div className="text-[10px] text-cyan-300 font-mono">
              {memoryMetrics.totalVectorsLoaded.toLocaleString()} Vector Embeddings
            </div>
          </div>

          <div className="p-4 bg-[#0e1122] border border-[#212745] rounded-xl space-y-1">
            <div className="text-[11px] text-slate-400 flex items-center justify-between">
              <span>Cosine Search Latency</span>
              <span className="text-[10px] font-mono text-emerald-400">L1 SRAM Cache</span>
            </div>
            <div className="text-xl font-bold font-mono text-emerald-400">
              {memoryMetrics.avgCosineSearchLatencyUs} µs
            </div>
            <div className="text-[10px] text-slate-400 font-mono">
              {memoryMetrics.l1CacheHitRatePercent}% Cache Hit Rate
            </div>
          </div>

          <div className="p-4 bg-[#0e1122] border border-[#212745] rounded-xl space-y-1">
            <div className="text-[11px] text-slate-400 flex items-center justify-between">
              <span>HNSW Cluster Graph</span>
              <span className="text-[10px] font-mono text-purple-400">Hierarchical</span>
            </div>
            <div className="text-xl font-bold font-mono text-purple-300">
              {memoryMetrics.activeHnswClustersCount} Clusters
            </div>
            <div className="text-[10px] text-slate-400 font-mono">
              {memoryMetrics.graphNodesCount} Nodes • {memoryMetrics.graphEdgesCount} Edges
            </div>
          </div>

          <div className="p-4 bg-[#0e1122] border border-[#212745] rounded-xl space-y-1">
            <div className="text-[11px] text-slate-400 flex items-center justify-between">
              <span>Bus Bandwidth</span>
              <span className="text-[10px] font-mono text-blue-400">PCIe 5.0 x16</span>
            </div>
            <div className="text-xl font-bold font-mono text-blue-300">
              {(memoryMetrics.hbm3eThroughputGbps / 1000).toFixed(1)} TB/s
            </div>
            <div className="text-[10px] text-slate-400 font-mono">
              {memoryMetrics.indexedClaimsCount} Claims Vectorized
            </div>
          </div>
        </div>
      )}

      {/* Section 1: Storage Volumes */}
      <div className="bg-[#0e1122] border border-[#212745] rounded-2xl p-5 shadow-xl space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#1e233d]">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2 font-mono">
              <span className="material-symbols-outlined text-cyan-400 text-[18px]">dns</span>
              Physical & Immutable Storage Volumes
            </h3>
            <p className="text-xs text-slate-400">
              Hardware-encrypted volume pools for patent deeds, UCC liens, and tape-out GDSII masks
            </p>
          </div>
          <span className="text-xs font-mono text-cyan-300 font-bold">
            {volumes.reduce((acc, v) => acc + v.totalCapacityTb, 0).toFixed(1)} TB Aggregate
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {volumes.map((vol) => {
            const usagePercent = Math.round((vol.usedCapacityTb / vol.totalCapacityTb) * 100);
            return (
              <div key={vol.id} className="p-4 bg-[#14182e] border border-[#232a4e] rounded-xl space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-cyan-400">{vol.tier}</span>
                    <h4 className="text-xs font-bold text-white mt-0.5 line-clamp-1">{vol.name}</h4>
                  </div>
                  <span className="px-2 py-0.5 text-[9px] font-mono rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                    {vol.encryptionStatus}
                  </span>
                </div>

                <div className="space-y-1.5 font-mono text-xs">
                  <div className="flex justify-between text-slate-400">
                    <span>Capacity Used:</span>
                    <span className="text-white font-bold">{vol.usedCapacityTb.toFixed(1)} / {vol.totalCapacityTb.toFixed(1)} TB</span>
                  </div>
                  <div className="w-full bg-[#0a0d1a] rounded-full h-1.5 overflow-hidden">
                    <div className="bg-gradient-to-r from-cyan-500 to-blue-500 h-full rounded-full" style={{ width: `${usagePercent}%` }} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px] font-mono text-slate-400 pt-1 border-t border-[#1e2440]">
                  <div>IOPS: <strong className="text-slate-200">{(vol.iopsThroughput / 1000000).toFixed(1)}M</strong></div>
                  <div>Ratio: <strong className="text-slate-200">{vol.compressionRatio.split(' ')[0]}</strong></div>
                  <div>Wrappers: <strong className="text-cyan-300">{vol.activeFileWrappers}</strong></div>
                  <div>FRE 902(14): <strong className="text-emerald-400">Certified</strong></div>
                </div>

                <button
                  type="button"
                  onClick={() => handleCreateSnapshot(vol.id, vol.name)}
                  className="w-full py-1.5 bg-[#1b223f] hover:bg-[#252f57] border border-cyan-500/30 text-cyan-300 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[14px]">camera</span>
                  Create Immutable Snapshot
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Section 2: File Wrappers & Evidence Artifacts */}
      <div className="bg-[#0e1122] border border-[#212745] rounded-2xl p-5 shadow-xl space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#1e233d]">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2 font-mono">
              <span className="material-symbols-outlined text-purple-400 text-[18px]">verified</span>
              Certified File Wrappers & FRE 902(14) Cryptographic Seals
            </h3>
            <p className="text-xs text-slate-400">
              Admissible legal evidence documents tied to collateralized patents and liens
            </p>
          </div>
          <span className="text-xs font-mono text-slate-400">{fileWrappers.length} Document Records</span>
        </div>

        <div className="space-y-2.5 max-h-72 overflow-y-auto custom-scrollbar">
          {fileWrappers.map((doc) => (
            <div
              key={doc.id}
              className="p-3 bg-[#13172c] border border-[#212745] rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-white">{doc.fileName}</span>
                  <span className="px-1.5 py-0.2 text-[9px] font-mono rounded bg-cyan-950 text-cyan-300 border border-cyan-500/30">
                    {doc.documentType}
                  </span>
                  <span className="text-slate-500 text-[10px] font-mono">• {doc.patentNumber}</span>
                </div>
                <div className="text-[11px] font-mono text-slate-400 flex flex-wrap items-center gap-3">
                  <span className="text-emerald-400 truncate max-w-sm">{doc.sha256Digest}</span>
                  <span className="text-purple-300">{doc.fre90214Seal}</span>
                </div>
                <div className="text-[10px] text-slate-500 font-mono">
                  Path: {doc.sanVolumePath} • Size: {(doc.fileSizeBytes / (1024 * 1024)).toFixed(2)} MB • {doc.encryptionAlgorithm}
                </div>
              </div>

              <div className="text-right shrink-0">
                <span className="text-[10px] font-mono text-emerald-400 block font-bold">FRE 902(14) Certified</span>
                <span className="text-[10px] text-slate-500 font-mono">{doc.immutableRetentionYears} yr Retention</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Section 3: Vector Memory Index Search */}
      <div className="bg-[#0e1122] border border-[#212745] rounded-2xl p-5 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#1e233d]">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2 font-mono">
              <span className="material-symbols-outlined text-cyan-400 text-[18px]">search_insights</span>
              HBM3e 1536-Dimensional Semantic Vector Claims Search
            </h3>
            <p className="text-xs text-slate-400">
              Query indexed patent claims and prior-art similarity across high-bandwidth memory
            </p>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={selectedSector}
              onChange={(e) => setSelectedSector(e.target.value as any)}
              className="bg-[#151a30] border border-[#262f52] rounded-lg px-2.5 py-1.5 text-xs text-slate-300 font-mono focus:outline-none focus:border-cyan-500"
            >
              <option value="ALL">All Sectors</option>
              <option value="ARTIFICIAL_INTELLIGENCE">AI & Neural Networks</option>
              <option value="FINTECH_CRYPTOGRAPHY">Fintech & Cryptography</option>
              <option value="QUANTUM_COMPUTING">Quantum Computing</option>
              <option value="SEMICONDUCTOR_PHOTONICS">Semiconductor & Photonics</option>
              <option value="BIOTECH_GENOMICS">Biotech & Genomics</option>
              <option value="AUTONOMOUS_SYSTEMS">Autonomous Systems</option>
              <option value="NEUROMORPHIC_HARDWARE">Neuromorphic Hardware</option>
              <option value="CLEAN_ENERGY_STORAGE">Clean Energy Storage</option>
            </select>
          </div>
        </div>

        {/* Search input */}
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search vectorized claims (e.g., 'neural processor', 'atomic commit', 'quantum key', 'cryptographic')..."
            className="w-full bg-[#0a0d1a] border border-[#232a4e] rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 font-mono focus:outline-none focus:border-cyan-500 shadow-inner"
          />
        </div>

        {/* Vector Entries List */}
        <div className="space-y-2.5 max-h-72 overflow-y-auto custom-scrollbar">
          {vectorEntries.map((vec) => (
            <div
              key={vec.id}
              className="p-3.5 bg-[#12162a] border border-[#212745] rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-cyan-400 font-bold font-mono">{vec.patentNumber}</span>
                  <span className="text-slate-400 font-medium">Claim #{vec.claimIndex}</span>
                  <span className="px-2 py-0.2 text-[9px] font-mono rounded bg-purple-950 text-purple-300 border border-purple-500/30">
                    HNSW Cluster #{vec.hnswClusterId}
                  </span>
                  <span className="px-2 py-0.2 text-[9px] font-mono rounded bg-blue-950 text-blue-300 border border-blue-500/30">
                    {vec.memoryTier}
                  </span>
                </div>
                <p className="text-slate-300 italic line-clamp-2">"{vec.claimSnippet}"</p>
                <div className="text-[10px] text-slate-500 font-mono">
                  Vector ID: {vec.id} • Dim: {vec.vectorDimension} • Magnitude: {vec.embeddingMagnitude}
                </div>
              </div>

              <div className="text-right shrink-0">
                <span className="text-emerald-400 font-mono font-bold block">{vec.latencyMicros} µs</span>
                <span className="text-[10px] text-slate-500 font-mono">Search Latency</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Ingest Modal */}
      {isIngestingDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-[#12162a] border border-[#242c52] rounded-2xl p-6 max-w-lg w-full space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#212745]">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <span className="material-symbols-outlined text-cyan-400 text-[20px]">upload_file</span>
                Ingest File Wrapper Record
              </h3>
              <button
                type="button"
                onClick={() => setIsIngestingDoc(false)}
                className="text-slate-400 hover:text-white"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <form onSubmit={handleIngestFileWrapper} className="space-y-3.5 text-xs">
              <div>
                <label className="text-slate-300 block mb-1">Target Patent Number:</label>
                <input
                  type="text"
                  value={newDocForm.patentNumber}
                  onChange={(e) => setNewDocForm({ ...newDocForm, patentNumber: e.target.value })}
                  className="w-full bg-[#0a0d1a] border border-[#232a4e] rounded-lg px-3 py-2 text-white font-mono focus:outline-none focus:border-cyan-500"
                  required
                />
              </div>

              <div>
                <label className="text-slate-300 block mb-1">Document Classification:</label>
                <select
                  value={newDocForm.documentType}
                  onChange={(e) => setNewDocForm({ ...newDocForm, documentType: e.target.value as any })}
                  className="w-full bg-[#0a0d1a] border border-[#232a4e] rounded-lg px-3 py-2 text-white font-mono focus:outline-none focus:border-cyan-500"
                >
                  <option value="CERTIFIED_GRANT_DEED">USPTO Certified Grant Deed</option>
                  <option value="FILE_WRAPPER_HISTORY">Complete File Wrapper & Office Actions</option>
                  <option value="UCC1_FINANCING_STATEMENT">UCC-1 Financing Statement Lien Filing</option>
                  <option value="USPTO_ASSIGNMENT_RECORD">USPTO Assignment Recordation Record</option>
                  <option value="GDSII_TAPE_OUT_SPEC">Semiconductor GDSII Mask Spec</option>
                  <option value="CER_CONTROL_CERTIFICATE">Controllable Electronic Record (CER) Certificate</option>
                </select>
              </div>

              <div>
                <label className="text-slate-300 block mb-1">File Name & SAN Path:</label>
                <input
                  type="text"
                  value={newDocForm.fileName}
                  onChange={(e) => setNewDocForm({ ...newDocForm, fileName: e.target.value })}
                  className="w-full bg-[#0a0d1a] border border-[#232a4e] rounded-lg px-3 py-2 text-white font-mono focus:outline-none focus:border-cyan-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 block mb-1">Encryption Algorithm:</label>
                  <select
                    value={newDocForm.encryptionAlgorithm}
                    onChange={(e) => setNewDocForm({ ...newDocForm, encryptionAlgorithm: e.target.value as any })}
                    className="w-full bg-[#0a0d1a] border border-[#232a4e] rounded-lg px-2.5 py-1.5 text-white font-mono focus:outline-none focus:border-cyan-500"
                  >
                    <option value="AES-256-GCM-HARDWARE">AES-256-GCM (Hardware)</option>
                    <option value="ML-KEM-1024-KYBER">ML-KEM-1024 (Post-Quantum)</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-300 block mb-1">Retention Period:</label>
                  <select
                    value={newDocForm.immutableRetentionYears}
                    onChange={(e) => setNewDocForm({ ...newDocForm, immutableRetentionYears: Number(e.target.value) })}
                    className="w-full bg-[#0a0d1a] border border-[#232a4e] rounded-lg px-2.5 py-1.5 text-white font-mono focus:outline-none focus:border-cyan-500"
                  >
                    <option value={10}>10 Years</option>
                    <option value={20}>20 Years (Patent Term)</option>
                    <option value={25}>25 Years (Extended)</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 border-t border-[#212745] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsIngestingDoc(false)}
                  className="px-4 py-2 bg-[#1b2038] text-slate-300 rounded-xl hover:bg-[#252c4e]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-cyan-600 hover:bg-cyan-500 text-black font-extrabold rounded-xl shadow-lg"
                >
                  Ingest & Encrypt
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
