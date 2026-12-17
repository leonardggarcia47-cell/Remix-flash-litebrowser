import React, { useState, useEffect } from 'react';
import { LamboEthExchangeChart } from '../LamboEthExchangeChart';

export interface LamborghiniCar {
  id: string;
  model: string;
  year: number;
  exteriorColor: string;
  interiorColor: string;
  vin: string;
  powerHp: number;
  topSpeedMph: number;
  acceleration060: string;
  engine: string;
  priceUsd: number;
  priceBtc: number;
  priceEth: number;
  priceUsdc: number;
  stockQuantity: number;
  sameDayPickupHubs: string[];
  status: string;
  image: string;
  features: string[];
}

interface LamborghiniExchangePlatformProps {
  onShowToast?: (msg: string, type: 'success' | 'error' | 'info') => void;
  onOpenCryptoTransfer?: () => void;
  onOpenAnikaPartnership?: () => void;
}

export const LamborghiniExchangePlatform: React.FC<LamborghiniExchangePlatformProps> = ({
  onShowToast,
  onOpenCryptoTransfer,
  onOpenAnikaPartnership
}) => {
  const [fleet, setFleet] = useState<LamborghiniCar[]>([]);
  const [selectedCar, setSelectedCar] = useState<LamborghiniCar | null>(null);
  const [activeTab, setActiveTab] = useState<'showroom' | 'exchange_chart' | 'orders' | 'hubs'>('showroom');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<'BTC' | 'ETH' | 'USDC' | 'TREASURY_SWEEP' | 'MINING_POOL_CHECK'>('BTC');
  const [selectedPickupHub, setSelectedPickupHub] = useState<string>('Beverly Hills (Wilshire Depot)');
  const [vipConciergeOption, setVipConciergeOption] = useState<string>('ENCLOSED_HYDRAULIC_TRANSPORTER');
  const [buyerName, setBuyerName] = useState<string>('Leonard Garcia / Build A Media Production LLC');
  const [buyerAddress, setBuyerAddress] = useState<string>('0x2E85106E70B556bc88dd36131A2650b1bd81dF16');
  
  const [isPurchasing, setIsPurchasing] = useState<boolean>(false);
  const [purchaseResult, setPurchaseResult] = useState<any>(null);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchInventory = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/nexus/lamborghini/inventory');
      if (res.ok) {
        const data = await res.json();
        setFleet(data.fleet || []);
        if (data.fleet && data.fleet.length > 0 && !selectedCar) {
          setSelectedCar(data.fleet[0]);
        }
      }
    } catch (e) {
      console.warn('Failed to load Lamborghini inventory:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const handleExecutePurchase = async () => {
    if (!selectedCar) return;
    setIsPurchasing(true);
    try {
      const res = await fetch('/api/nexus/lamborghini/purchase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          carId: selectedCar.id,
          paymentMethod: selectedPaymentMethod,
          pickupHub: selectedPickupHub,
          buyerName,
          buyerAddress,
          vipConciergeOption
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Vehicle purchase failed');

      setPurchaseResult(data.order);
      setRecentOrders(prev => [data.order, ...prev]);
      if (onShowToast) {
        onShowToast(`🎉 ${selectedCar.model} Acquired! Same-day dispatch confirmed.`, 'success');
      }
    } catch (err: any) {
      if (onShowToast) {
        onShowToast(err.message, 'error');
      }
    } finally {
      setIsPurchasing(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-neutral-950 via-[#181204] to-neutral-950 border border-amber-500/40 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/40 flex items-center justify-center text-3xl shadow-inner">
            🏎️
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-black text-white tracking-tight">LAMBORGHINI ACQUISITION & TOKENIZED EXCHANGE</h2>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                SAME-DAY VIP PICK-UP
              </span>
            </div>
            <p className="text-xs text-neutral-400 mt-1">
              Direct Crypto Settlement (BTC • ETH • USDC • Treasury Sweep) • Base L2 Digital VIN Title • FRE 902(14) Certified Bill of Sale
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {onOpenAnikaPartnership && (
            <button
              onClick={onOpenAnikaPartnership}
              className="px-4 py-2 bg-gradient-to-r from-purple-700 via-purple-600 to-indigo-600 hover:from-purple-600 hover:to-indigo-500 text-white font-black text-xs rounded-xl shadow-lg transition flex items-center gap-1.5 cursor-pointer border border-purple-400/50"
            >
              <span>⚡ Anika Inc. Purple Monster ($248M M&A)</span>
            </button>
          )}
          {onOpenCryptoTransfer && (
            <button
              onClick={onOpenCryptoTransfer}
              className="px-4 py-2 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black font-bold text-xs rounded-xl shadow-lg transition flex items-center gap-1.5 cursor-pointer"
            >
              <span>₿ Transfer Crypto to 0x2E85...F16</span>
            </button>
          )}
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-2 border-b border-neutral-800 pb-2 overflow-x-auto text-xs font-semibold">
        {[
          { id: 'showroom', label: '🏎️ Supercar Fleet Showroom', badge: `${fleet.length} Available` },
          { id: 'exchange_chart', label: '📈 Lambo-ETH Exchange Rate & Liquidity', badge: 'Live Chart' },
          { id: 'hubs', label: '📍 Same-Day VIP Pick-Up Hubs', badge: '6 Global Ports' },
          { id: 'orders', label: '📜 Tokenized Titles & Orders', badge: `${recentOrders.length} Completed` },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2 rounded-xl transition flex items-center gap-2 cursor-pointer ${
              activeTab === tab.id
                ? 'bg-amber-500 text-black font-bold shadow-md shadow-amber-950/30'
                : 'bg-neutral-900 text-neutral-400 hover:text-white hover:bg-neutral-800'
            }`}
          >
            <span>{tab.label}</span>
            <span className={`text-[10px] px-1.5 py-0.2 rounded ${activeTab === tab.id ? 'bg-black/20 text-black' : 'bg-neutral-800 text-neutral-400'}`}>
              {tab.badge}
            </span>
          </button>
        ))}
      </div>

      {/* TAB 1: SHOWROOM & PURCHASE */}
      {activeTab === 'showroom' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Fleet Grid */}
          <div className="lg:col-span-2 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {fleet.map((car) => (
                <div
                  key={car.id}
                  onClick={() => setSelectedCar(car)}
                  className={`p-4 rounded-xl border transition cursor-pointer flex flex-col justify-between space-y-3 ${
                    selectedCar?.id === car.id
                      ? 'bg-gradient-to-b from-neutral-900 to-[#181408] border-amber-500 shadow-xl ring-1 ring-amber-500/50'
                      : 'bg-neutral-900/90 border-neutral-800 hover:border-neutral-700'
                  }`}
                >
                  <div className="relative rounded-lg overflow-hidden h-40 bg-neutral-950">
                    <img
                      src={car.image}
                      alt={car.model}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/80 backdrop-blur-md text-[10px] font-mono font-bold text-amber-400 border border-amber-500/30">
                      {car.year} MODEL
                    </div>
                    <div className="absolute top-2 right-2 px-2 py-0.5 rounded bg-emerald-950/80 backdrop-blur-md text-[10px] font-mono font-bold text-emerald-400 border border-emerald-500/30">
                      {car.stockQuantity} IN STOCK
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-white line-clamp-1">{car.model}</h3>
                    <p className="text-[11px] text-neutral-400 mt-0.5">{car.exteriorColor}</p>
                    <div className="flex items-center gap-3 mt-2 text-[11px] font-mono text-neutral-300">
                      <span>⚡ {car.powerHp} HP</span>
                      <span>⏱️ 0-60: {car.acceleration060}</span>
                      <span>🏁 {car.topSpeedMph} MPH</span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-neutral-800/80 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-black text-amber-400 font-mono">
                        ${car.priceUsd.toLocaleString()} USD
                      </div>
                      <div className="text-[10px] text-neutral-400 font-mono">
                        ₿ {car.priceBtc} BTC • {car.priceEth} ETH
                      </div>
                    </div>
                    <button className="px-3 py-1 bg-neutral-800 text-amber-300 hover:bg-amber-500 hover:text-black rounded-lg text-xs font-bold transition">
                      Select
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Acquisition Checkout Panel */}
          {selectedCar && (
            <div className="p-6 rounded-2xl bg-neutral-950 border border-amber-500/40 shadow-2xl space-y-5 h-fit">
              <div className="border-b border-neutral-800 pb-4">
                <span className="text-[10px] font-mono uppercase tracking-wider text-amber-400 font-bold">
                  VEHICLE ACQUISITION SPECIFICATION
                </span>
                <h3 className="text-base font-black text-white mt-1">{selectedCar.model}</h3>
                <div className="text-xs text-neutral-400 font-mono mt-0.5">VIN: {selectedCar.vin}</div>
              </div>

              {/* Price Details */}
              <div className="p-4 bg-neutral-900 rounded-xl border border-neutral-800 space-y-2 text-xs font-mono">
                <div className="flex justify-between items-center">
                  <span className="text-neutral-500">Retail Price (USD):</span>
                  <span className="text-white font-bold">${selectedCar.priceUsd.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-neutral-500">Bitcoin Equivalent:</span>
                  <span className="text-amber-400 font-bold">{selectedCar.priceBtc} BTC</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-neutral-500">Base L2 ETH:</span>
                  <span className="text-cyan-400 font-bold">{selectedCar.priceEth} ETH</span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-neutral-800">
                  <span className="text-neutral-500">Base L2 Title NFT:</span>
                  <span className="text-emerald-400 font-bold">INCLUDED (FREE)</span>
                </div>
              </div>

              {/* Payment Method Selector */}
              <div className="space-y-3">
                <label className="text-xs font-semibold text-neutral-300 block">Payment Method</label>
                <select
                  value={selectedPaymentMethod}
                  onChange={(e) => setSelectedPaymentMethod(e.target.value as any)}
                  className="w-full px-3 py-2 bg-neutral-900 border border-neutral-700 rounded-lg text-xs text-amber-300 font-mono"
                >
                  <option value="BTC">BTC (Bitcoin - {selectedCar.priceBtc} BTC)</option>
                  <option value="ETH">ETH (Base L2 Ethereum - {selectedCar.priceEth} ETH)</option>
                  <option value="USDC">USDC (Circle Base L2 - ${selectedCar.priceUsd.toLocaleString()})</option>
                  <option value="TREASURY_SWEEP">Fed ON RRP 5.25% Overnight Treasury Sweep</option>
                  <option value="MINING_POOL_CHECK">America First Mining Pool Endorsed Check ($128.8k)</option>
                </select>
              </div>

              {/* Pick-Up Hub Selection */}
              <div className="space-y-3">
                <label className="text-xs font-semibold text-neutral-300 block">Same-Day VIP Pick-Up Hub</label>
                <select
                  value={selectedPickupHub}
                  onChange={(e) => setSelectedPickupHub(e.target.value)}
                  className="w-full px-3 py-2 bg-neutral-900 border border-neutral-700 rounded-lg text-xs text-white font-mono"
                >
                  {selectedCar.sameDayPickupHubs.map((hub, i) => (
                    <option key={i} value={hub}>{hub}</option>
                  ))}
                </select>
              </div>

              {/* VIP Concierge Option */}
              <div className="space-y-3">
                <label className="text-xs font-semibold text-neutral-300 block">Delivery Logistics</label>
                <select
                  value={vipConciergeOption}
                  onChange={(e) => setVipConciergeOption(e.target.value)}
                  className="w-full px-3 py-2 bg-neutral-900 border border-neutral-700 rounded-lg text-xs text-white font-mono"
                >
                  <option value="ENCLOSED_HYDRAULIC_TRANSPORTER">Enclosed Hydraulic Transporter (Direct to Residence)</option>
                  <option value="PRIVATE_AIRFIELD_TARMAC_HANDOVER">Private Airfield Tarmac Handover (Gulfstream / Jet Transfer)</option>
                  <option value="VIP_SHOWROOM_CEREMONY">VIP Showroom Private Key Handover Ceremony</option>
                </select>
              </div>

              {/* Purchase Button */}
              <button
                onClick={handleExecutePurchase}
                disabled={isPurchasing}
                className="w-full py-3.5 bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600 hover:from-amber-400 hover:to-amber-300 text-black font-black text-sm rounded-xl shadow-xl transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isPurchasing ? (
                  <>
                    <span className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                    <span>Minting Title & Scheduling Dispatch...</span>
                  </>
                ) : (
                  <>
                    <span>⚡ Purchase & Schedule Same-Day Delivery</span>
                  </>
                )}
              </button>

              <div className="text-[10px] text-neutral-500 text-center font-mono">
                Automatic Base L2 VIN NFT Minting + FRE 902(14) Electronic Title
              </div>
            </div>
          )}

        </div>
      )}

      {/* TAB 2: EXCHANGE RATE CHART & LIQUIDITY */}
      {activeTab === 'exchange_chart' && (
        <div className="space-y-4">
          <div className="p-4 bg-neutral-950 rounded-xl border border-neutral-800">
            <h3 className="text-sm font-bold text-white mb-2">📊 Live Lambo-ETH Synthetic Exchange Terminal</h3>
            <p className="text-xs text-neutral-400 mb-4">
              Real-time tick data, synthetic liquidity pairs, and autonomous market making across Base L2 and Bitcoin mining reserves.
            </p>
            <LamboEthExchangeChart ethUsdRate={2894.50} totalMined={3.06770} />
          </div>
        </div>
      )}

      {/* TAB 3: SAME-DAY HUBS */}
      {activeTab === 'hubs' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            {
              name: 'Beverly Hills Concierge Depot',
              address: '9600 Wilshire Blvd, Beverly Hills, CA 90212',
              status: 'OPEN - SAME-DAY DISPATCH ACTIVE',
              fleetAvailable: 4,
              features: ['Hydraulic Transporter Fleet', 'VIP Lounge', 'White-Glove Detailing']
            },
            {
              name: 'Miami Beach Supercar Port',
              address: '1000 Ocean Dr, Miami Beach, FL 33139',
              status: 'OPEN - SAME-DAY DISPATCH ACTIVE',
              fleetAvailable: 5,
              features: ['Yacht Tarmac Access', 'Enclosed Air-Suspension Rigs', 'Private Vault']
            },
            {
              name: 'Las Vegas Strip Supercar Lounge',
              address: '3730 S Las Vegas Blvd, Las Vegas, NV 89158',
              status: 'OPEN - SAME-DAY DISPATCH ACTIVE',
              fleetAvailable: 3,
              features: ['Track Handover Available', '24/7 Security Escort', 'On-Site Dyno']
            },
            {
              name: 'Zurich Private Airfield Vault',
              address: 'Kloten Airfield Gate 4, 8058 Zurich, Switzerland',
              status: 'OPEN - SAME-DAY DISPATCH ACTIVE',
              fleetAvailable: 2,
              features: ['Swiss Bank Vault Custody', 'Bonded Warehouse Clearance', 'Jet Handover']
            },
            {
              name: 'Dubai Downtown VIP Tarmac',
              address: 'Sheikh Mohammed bin Rashid Blvd, Downtown Dubai, UAE',
              status: 'OPEN - SAME-DAY DISPATCH ACTIVE',
              fleetAvailable: 6,
              features: ['Helipad Handover', 'Gold-Plated Key Box', 'Desert Proving Grounds']
            },
            {
              name: 'Silicon Valley Sand Hill Depot',
              address: '2800 Sand Hill Rd, Menlo Park, CA 94025',
              status: 'OPEN - SAME-DAY DISPATCH ACTIVE',
              fleetAvailable: 3,
              features: ['Zero-Emission Hybrid Chargers', 'Direct VC Campus Delivery']
            },
          ].map((hub, i) => (
            <div key={i} className="p-5 rounded-xl bg-neutral-900 border border-neutral-800 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-white">{hub.name}</h4>
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
              </div>
              <p className="text-xs text-neutral-400 font-mono">{hub.address}</p>
              <div className="text-xs font-bold text-emerald-400">{hub.status}</div>
              <div className="text-xs text-amber-300 font-mono">{hub.fleetAvailable} Vehicles on Standby</div>
              <div className="pt-2 border-t border-neutral-800 space-y-1">
                {hub.features.map((feat, idx) => (
                  <div key={idx} className="text-[11px] text-neutral-400 flex items-center gap-1.5">
                    <span className="text-amber-400">✓</span> {feat}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 4: COMPLETED ORDERS */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          {recentOrders.length === 0 ? (
            <div className="p-8 text-center bg-neutral-950 rounded-xl border border-neutral-800 text-neutral-500 text-xs font-mono">
              No vehicle acquisitions completed in this session. Select a vehicle in the showroom to purchase.
            </div>
          ) : (
            recentOrders.map((order, i) => (
              <div key={i} className="p-5 bg-neutral-950 border border-amber-500/40 rounded-xl space-y-3 font-mono text-xs">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-neutral-800 pb-2">
                  <div className="text-sm font-bold text-white flex items-center gap-2">
                    <span>🏎️ {order.model}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-500/20 text-emerald-300">
                      {order.logistics?.status}
                    </span>
                  </div>
                  <div className="text-neutral-400 text-[11px]">ORDER #{order.orderId}</div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-neutral-300">
                  <div><span className="text-neutral-500">VIN:</span> <span className="text-amber-400 font-bold">{order.vin}</span></div>
                  <div><span className="text-neutral-500">Amount Paid:</span> <span className="text-white font-bold">{order.amountPaid} {order.paymentMethod} (${order.priceUsd?.toLocaleString()})</span></div>
                  <div><span className="text-neutral-500">Pick-Up Hub:</span> <span className="text-cyan-300">{order.pickupHub}</span></div>
                  <div><span className="text-neutral-500">Estimated Arrival:</span> <span className="text-emerald-400 font-bold">{order.logistics?.estimatedArrivalTime}</span></div>
                  <div><span className="text-neutral-500">Transporter GPS:</span> <span className="text-neutral-200">{order.logistics?.transporterGpsId}</span></div>
                  <div><span className="text-neutral-500">Tokenized Title:</span> <span className="text-cyan-400 font-bold">{order.tokenizedTitle?.fre902Certification}</span></div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

    </div>
  );
};
