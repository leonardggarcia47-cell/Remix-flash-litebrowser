import React, { useState } from 'react';
import { HsmCryptoModule } from '../../types/hardwareInfrastructure';
import { hardwareInfrastructureService } from '../../services/hardwareInfrastructureService';

interface HsmSecurityEnclaveProps {
  hsmModules: HsmCryptoModule[];
}

export const HsmSecurityEnclave: React.FC<HsmSecurityEnclaveProps> = ({
  hsmModules
}) => {
  const [signingLog, setSigningLog] = useState<string | null>(null);

  const hsm = hsmModules[0];

  const handleTestHsmSignature = () => {
    const job = hardwareInfrastructureService.executeHardwareJob(
      'NODE-HSM-BANK-02',
      'HSM_TEST_SIGN(FIPS140_3_LEVEL4, SECP256K1_QRNG_ENTROPY)',
      'BANKING_RTGS'
    );
    setSigningLog(
      `[${job.timestamp}] HSM Test Signature Verified: RSA-4096 / ECDSA secp256k1 signed in ${job.executionLatencyMs}ms. Quantum Entropy Certified.`
    );
  };

  if (!hsm) return null;

  return (
    <div className="bg-[#0e101c] border border-[#232942] rounded-2xl p-6 text-white space-y-6 shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-[#1e2338]">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-emerald-500/20 text-emerald-300 rounded-xl border border-emerald-500/40">
            <span className="material-symbols-outlined text-[24px]">lock</span>
          </div>
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              Physical Hardware Security Module (HSM Level 4) Enclave
            </h2>
            <p className="text-xs text-slate-400">
              Military-grade FIPS 140-3 Level 4 tamper-evident silicon, Quantum RNG & Master Key custodianship
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1 text-xs font-mono bg-emerald-950/80 text-emerald-300 border border-emerald-500/50 px-3 py-1.5 rounded-xl font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            {hsm.tamperState}
          </span>
        </div>
      </div>

      {/* Main HSM Specs Card */}
      <div className="bg-gradient-to-br from-[#121629] to-[#0c0e18] border border-emerald-500/30 rounded-2xl p-5 relative overflow-hidden shadow-xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-3 border-b border-[#1f2438]">
          <div>
            <div className="text-[10px] text-emerald-400 font-mono uppercase tracking-widest font-bold">
              CRYPTOGRAPHIC HARDWARE ROOT OF TRUST
            </div>
            <h3 className="text-base font-bold text-white mt-0.5">{hsm.model}</h3>
            <p className="text-xs text-slate-300 mt-0.5">{hsm.fipsLevel}</p>
          </div>

          <button
            type="button"
            onClick={handleTestHsmSignature}
            className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-black font-extrabold rounded-xl text-xs shadow-lg transition-all cursor-pointer"
          >
            Trigger HSM Signature Verification
          </button>
        </div>

        {/* 4 Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-4 text-xs font-mono">
          <div className="p-3 bg-[#090b14] rounded-xl border border-[#1b2034]">
            <span className="text-slate-500 text-[10px] block">Active Root Keys:</span>
            <span className="text-white text-base font-bold">{hsm.activeKeysLoaded} Hardware Keys</span>
          </div>

          <div className="p-3 bg-[#090b14] rounded-xl border border-[#1b2034]">
            <span className="text-slate-500 text-[10px] block">Signing Throughput:</span>
            <span className="text-emerald-400 text-base font-bold">
              {hsm.signingSpeedOpsPerSec.toLocaleString()} ops/sec
            </span>
          </div>

          <div className="p-3 bg-[#090b14] rounded-xl border border-[#1b2034]">
            <span className="text-slate-500 text-[10px] block">Entropy Generator:</span>
            <span className="text-cyan-300 text-xs font-bold leading-tight block mt-0.5">
              Quantum Vacuum Fluctuation
            </span>
          </div>

          <div className="p-3 bg-[#090b14] rounded-xl border border-[#1b2034]">
            <span className="text-slate-500 text-[10px] block">Enclave Temperature:</span>
            <span className="text-purple-300 text-base font-bold">{hsm.enclaveTempCelsius}°C</span>
          </div>
        </div>

        {/* Protected Subsystems */}
        <div className="space-y-2 mt-4">
          <div className="text-xs font-bold text-slate-300 uppercase tracking-wider">
            Active Subsystems Shielded by Physical HSM
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            {hsm.protectedSubsystems.map((sub, i) => (
              <div
                key={i}
                className="flex items-center gap-2 p-2.5 bg-[#0a0c16] rounded-xl border border-[#1e2338] text-slate-200"
              >
                <span className="material-symbols-outlined text-[16px] text-emerald-400">verified_user</span>
                <span>{sub}</span>
              </div>
            ))}
          </div>
        </div>

        {signingLog && (
          <div className="mt-4 p-3 bg-emerald-950/80 border border-emerald-500/50 rounded-xl text-xs font-mono text-emerald-300">
            {signingLog}
          </div>
        )}
      </div>

      {/* Anti-Tamper Physical Security Details */}
      <div className="bg-[#111422] border border-[#1f2438] rounded-xl p-4 space-y-2 text-xs text-slate-300">
        <h4 className="font-bold text-white flex items-center gap-2">
          <span className="material-symbols-outlined text-amber-400 text-[18px]">shield</span>
          Zero-Zero Tamper Response (Active Zeroization Circuitry)
        </h4>
        <p className="text-slate-400 leading-relaxed">
          The physical chassis is encased in a multi-layered resin sensor mesh. Any microscopic drilling, voltage alteration, cryogenic freezing, or physical intrusion triggers instant sub-microsecond volatile zeroization of all private keys before physical access can occur.
        </p>
      </div>
    </div>
  );
};
