import React, { useState, useEffect, useRef } from 'react';
import { Activity, Radio, Sliders, Volume2, ShieldCheck, Zap } from 'lucide-react';
import { remoteSignalService } from '../../services/remoteSignalService';

export const RadioFrequencySpectrumWaterfall: React.FC = () => {
  const [centerFreqMhz, setCenterFreqMhz] = useState<number>(14.125);
  const [spanMhz, setSpanMhz] = useState<number>(0.5);
  const [demodMode, setDemodMode] = useState<'STANAG_5066' | 'LORA_CSS' | 'CW_BEACON' | 'DSSS_MIL'>('STANAG_5066');
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [markerFreq, setMarkerFreq] = useState<number>(14.125);
  const [markerPower, setMarkerPower] = useState<number>(-64.2);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const waterfallCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const presetFrequencies = [
    { label: 'HF 20m Ionospheric (14.125 MHz)', freq: 14.125, span: 0.5, mode: 'STANAG_5066' as const },
    { label: 'Sub-GHz LoRa Mesh (915.000 MHz)', freq: 915.000, span: 2.0, mode: 'LORA_CSS' as const },
    { label: 'Automotive V2X CAN-Bus (5.900 GHz)', freq: 5900.0, span: 20.0, mode: 'DSSS_MIL' as const },
    { label: 'Space-Laser Ku Uplink (14.250 GHz)', freq: 14250.0, span: 50.0, mode: 'STANAG_5066' as const }
  ];

  useEffect(() => {
    let animationFrameId: number;
    const canvas = canvasRef.current;
    const waterfallCanvas = waterfallCanvasRef.current;
    if (!canvas || !waterfallCanvas) return;

    const ctx = canvas.getContext('2d');
    const wCtx = waterfallCanvas.getContext('2d');
    if (!ctx || !wCtx) return;

    // Waterfall history shift buffer
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = waterfallCanvas.width;
    tempCanvas.height = waterfallCanvas.height;
    const tempCtx = tempCanvas.getContext('2d');

    const render = () => {
      const bins = remoteSignalService.generateSpectrumBins(centerFreqMhz, spanMhz, 128);

      // 1. Draw Real-Time FFT Spectrum
      ctx.fillStyle = '#030712';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Grid lines (dBm & Frequency)
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1;
      for (let y = 20; y < canvas.height; y += 35) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }
      for (let x = 40; x < canvas.width; x += 60) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }

      // Draw Spectrum Curve with Gradient Fill
      const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
      grad.addColorStop(0, 'rgba(6, 182, 212, 0.5)'); // Cyan top
      grad.addColorStop(1, 'rgba(6, 182, 212, 0.02)');

      ctx.beginPath();
      ctx.moveTo(0, canvas.height);

      let peakPower = -140;
      let peakFreq = centerFreqMhz;

      bins.forEach((bin, idx) => {
        const x = (idx / (bins.length - 1)) * canvas.width;
        // Map -120 dBm to 0 dBm across canvas height
        const normalized = Math.max(0, Math.min(1, (bin.powerDbm + 120) / 80));
        const y = canvas.height - normalized * (canvas.height - 15);

        if (idx === 0) {
          ctx.lineTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }

        if (bin.powerDbm > peakPower) {
          peakPower = bin.powerDbm;
          peakFreq = bin.frequencyMhz;
        }
      });

      ctx.lineTo(canvas.width, canvas.height);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      // Stroke Spectrum Line
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 2;
      ctx.beginPath();
      bins.forEach((bin, idx) => {
        const x = (idx / (bins.length - 1)) * canvas.width;
        const normalized = Math.max(0, Math.min(1, (bin.powerDbm + 120) / 80));
        const y = canvas.height - normalized * (canvas.height - 15);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();

      setMarkerFreq(peakFreq);
      setMarkerPower(peakPower);

      // 2. Draw Waterfall Row Shift
      if (tempCtx) {
        tempCtx.drawImage(waterfallCanvas, 0, 0);
        wCtx.drawImage(tempCanvas, 0, 2); // Shift existing waterfall down by 2px

        // Draw new top row (2px height)
        const rowWidth = waterfallCanvas.width;
        const binStep = rowWidth / bins.length;

        bins.forEach((bin, idx) => {
          const x = idx * binStep;
          // Calculate color heatmap (Deep Blue -> Green -> Yellow -> Red)
          const norm = Math.max(0, Math.min(1, (bin.powerDbm + 115) / 65));
          let r = 0, g = 0, b = 0;

          if (norm < 0.25) {
            b = Math.floor(norm * 4 * 180 + 40);
          } else if (norm < 0.5) {
            g = Math.floor((norm - 0.25) * 4 * 220);
            b = Math.floor((1 - (norm - 0.25) * 4) * 220);
          } else if (norm < 0.75) {
            r = Math.floor((norm - 0.5) * 4 * 255);
            g = 220;
          } else {
            r = 255;
            g = Math.floor((1 - (norm - 0.75) * 4) * 255);
          }

          wCtx.fillStyle = `rgb(${r}, ${g}, ${b})`;
          wCtx.fillRect(x, 0, binStep + 1, 2);
        });
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [centerFreqMhz, spanMhz]);

  const toggleAudio = () => {
    setIsPlayingAudio(!isPlayingAudio);
    remoteSignalService.playSignalAudioBeacon('radio_telemetry');
  };

  return (
    <div className="bg-slate-900/90 border border-cyan-500/30 rounded-xl p-5 text-slate-100 backdrop-blur-md shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cyan-500/20 pb-4 mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-cyan-500/10 border border-cyan-400/30 rounded-lg text-cyan-400">
            <Activity className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-cyan-300 flex items-center gap-2 font-mono">
              RF SPECTRUM & WATERFALL HEATMAP ANALYZER
              <span className="text-xs px-2 py-0.5 rounded bg-emerald-950/80 text-emerald-300 border border-emerald-500/40">
                Live SDR DSP
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              High-Frequency Ionospheric Plasma Bounces, Spread-Spectrum LoRa & Spaceborne Optical Relays
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleAudio}
            className={`flex items-center gap-1.5 px-3 py-1.5 border rounded-lg text-xs font-semibold transition ${isPlayingAudio ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-lg shadow-cyan-500/30' : 'bg-slate-800 hover:bg-slate-700 text-cyan-300 border-slate-700'}`}
          >
            <Volume2 className="w-4 h-4" />
            <span>{isPlayingAudio ? 'Mute Demod' : 'Listen Demod Audio'}</span>
          </button>
        </div>
      </div>

      {/* Preset Frequency Selector Chips */}
      <div className="flex flex-wrap gap-2 mb-4">
        {presetFrequencies.map((preset, idx) => (
          <button
            key={idx}
            onClick={() => {
              setCenterFreqMhz(preset.freq);
              setSpanMhz(preset.span);
              setDemodMode(preset.mode);
              remoteSignalService.playSignalAudioBeacon('radio_telemetry');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono border transition ${centerFreqMhz === preset.freq ? 'bg-cyan-950/80 border-cyan-400 text-cyan-300 shadow-md shadow-cyan-950' : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'}`}
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Main Canvas Containers: Top Spectrum, Bottom Waterfall */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Side: Scope & Waterfall (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-2 bg-slate-950 border border-slate-800 rounded-xl p-3 overflow-hidden">
          {/* Header Bar inside Scope */}
          <div className="flex items-center justify-between text-[11px] font-mono text-cyan-400/80 px-1">
            <span>FFT RESOLUTION: 128-POINT BINNING | RBW: 3 kHz</span>
            <span>PEAK: {markerFreq.toFixed(3)} MHz ({markerPower.toFixed(1)} dBm)</span>
          </div>

          {/* FFT Spectrum Scope */}
          <div className="relative w-full h-44 bg-slate-950 rounded-lg overflow-hidden border border-slate-800">
            <canvas
              ref={canvasRef}
              width={600}
              height={176}
              className="w-full h-full block"
            />
            {/* Overlay Marker Line */}
            <div className="absolute top-0 bottom-0 left-1/2 w-[1px] bg-cyan-400/70 pointer-events-none" />
          </div>

          {/* Waterfall Canvas */}
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 px-1 pt-1">
            <span>WATERFALL TEMPORAL HISTOGRAM (TIME-SERIES)</span>
            <span className="text-cyan-300">DEMOD: {demodMode}</span>
          </div>
          <div className="relative w-full h-36 bg-slate-950 rounded-lg overflow-hidden border border-slate-800">
            <canvas
              ref={waterfallCanvasRef}
              width={600}
              height={144}
              className="w-full h-full block"
            />
          </div>
        </div>

        {/* Right Side: SDR Controls & Signal Diagnostics (4 cols) */}
        <div className="lg:col-span-4 flex flex-col gap-3">
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 text-xs font-mono space-y-3">
            <div className="text-cyan-400 font-bold border-b border-slate-800 pb-2 flex items-center gap-1.5">
              <Sliders className="w-4 h-4" />
              <span>SDR TUNER CONTROLS</span>
            </div>

            <div>
              <div className="flex justify-between text-slate-400 mb-1">
                <span>CENTER FREQUENCY</span>
                <span className="text-cyan-300 font-bold">{centerFreqMhz.toFixed(3)} MHz</span>
              </div>
              <input
                type="range"
                min={3.5}
                max={14500}
                step={0.5}
                value={centerFreqMhz}
                onChange={(e) => setCenterFreqMhz(parseFloat(e.target.value))}
                className="w-full accent-cyan-400 bg-slate-800 h-1.5 rounded cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-slate-400 mb-1">
                <span>BANDWIDTH SPAN</span>
                <span className="text-cyan-300 font-bold">{spanMhz.toFixed(2)} MHz</span>
              </div>
              <input
                type="range"
                min={0.1}
                max={50.0}
                step={0.1}
                value={spanMhz}
                onChange={(e) => setSpanMhz(parseFloat(e.target.value))}
                className="w-full accent-cyan-400 bg-slate-800 h-1.5 rounded cursor-pointer"
              />
            </div>

            <div>
              <label className="text-slate-400 mb-1 block">DEMODULATION PROTOCOL</label>
              <select
                value={demodMode}
                onChange={(e) => setDemodMode(e.target.value as any)}
                className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-cyan-300 focus:outline-none focus:border-cyan-400"
              >
                <option value="STANAG_5066">STANAG 5066 (Ionospheric Airgap HF)</option>
                <option value="LORA_CSS">LoRa CSS (Sub-GHz Spread Spectrum)</option>
                <option value="DSSS_MIL">DSSS MIL-STD (Supercar V2X CAN-Bus)</option>
                <option value="CW_BEACON">Continuous Wave (CW) Morse Beacon</option>
              </select>
            </div>
          </div>

          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 text-xs font-mono space-y-2 flex-1">
            <div className="text-emerald-400 font-bold border-b border-slate-800 pb-2 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" />
              <span>AIR-GAP VALIDATION</span>
            </div>

            <div className="flex justify-between py-1 border-b border-slate-900">
              <span className="text-slate-400">Carrier / Noise (SNR):</span>
              <span className="text-cyan-300 font-bold">+28.4 dB</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-900">
              <span className="text-slate-400">Ionospheric F2 Height:</span>
              <span className="text-cyan-300 font-bold">324.5 km</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-900">
              <span className="text-slate-400">Zero-Trust Airgap:</span>
              <span className="text-emerald-400 font-bold">ACTIVE (No Fiber Transit)</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-400">Cryptographic Cipher:</span>
              <span className="text-cyan-300 font-bold">Dilithium-5 Post-Quantum</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
