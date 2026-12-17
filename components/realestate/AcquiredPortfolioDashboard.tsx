import React from 'react';
import { realEstateAcquisitionService } from '../../services/realEstateAcquisitionService';
import { AcquiredPortfolioMetrics } from '../../types/realEstateAcquisition';

interface AcquiredPortfolioDashboardProps {
  onOpenMarketplace: () => void;
  onClose?: () => void;
}

export const AcquiredPortfolioDashboard: React.FC<AcquiredPortfolioDashboardProps> = ({
  onOpenMarketplace,
  onClose
}) => {
  const metrics: AcquiredPortfolioMetrics = realEstateAcquisitionService.getPortfolioMetrics();

  const sampleHoldings = [
    {
      address: '7408 Travis Heights Blvd, Austin, TX 78704',
      type: 'Single Family Fixer -> Luxury Rental',
      acquiredPrice: 440000,
      currentArv: 780000,
      equityGain: 340000,
      monthlyRent: 4200,
      cashflow: 2950,
      occupancy: 'TENANT LEASED (12-MO)',
      tenantName: 'Dr. Michael Chen',
      capRate: 8.4,
      image: 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=600&q=80'
    },
    {
      address: '4120 N 34th St, Seattle, WA 98103',
      type: 'Subject-To 2.75% Fixed Rate Craftsman',
      acquiredPrice: 580000,
      currentArv: 950000,
      equityGain: 370000,
      monthlyRent: 4800,
      cashflow: 3126,
      occupancy: 'TENANT LEASED (24-MO)',
      tenantName: 'Liam & Olivia Vance',
      capRate: 7.9,
      image: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=600&q=80'
    },
    {
      address: '18402 N 44th St, Phoenix, AZ 85032',
      type: '4-Unit Multifamily BRRRR Asset',
      acquiredPrice: 720000,
      currentArv: 1150000,
      equityGain: 430000,
      monthlyRent: 8400,
      cashflow: 5600,
      occupancy: '100% OCCUPIED (4 UNITS)',
      tenantName: '4 Long-Term Leases',
      capRate: 9.8,
      image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=600&q=80'
    }
  ];

  return (
    <div className="bg-[#0e101c] border border-[#232942] rounded-2xl p-6 text-white max-w-5xl mx-auto shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-[#1e2338]">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-emerald-500/20 text-emerald-300 rounded-xl border border-emerald-500/40">
            <span className="material-symbols-outlined text-[24px]">domain</span>
          </div>
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              Acquired Real Estate Portfolio & Cashflow Engine
            </h2>
            <p className="text-xs text-slate-400">
              Active residential holdings, rental yield, tenant leases & equity appreciation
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

      {/* KPI Cards Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-5">
        <div className="bg-[#141828] border border-[#232942] rounded-xl p-3.5">
          <div className="text-[10px] text-slate-400">Total Portfolio ARV</div>
          <div className="text-lg font-black text-white font-mono mt-0.5">
            ${metrics.totalPortfolioValueUsd.toLocaleString()}
          </div>
          <div className="text-[10px] text-emerald-400 mt-0.5">+${metrics.totalEquityUsd.toLocaleString()} Net Equity</div>
        </div>

        <div className="bg-[#141828] border border-[#232942] rounded-xl p-3.5">
          <div className="text-[10px] text-slate-400">Gross Monthly Rent</div>
          <div className="text-lg font-black text-cyan-300 font-mono mt-0.5">
            ${metrics.totalMonthlyRentalIncome.toLocaleString()}/mo
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">{metrics.totalPropertiesOwned} doors total</div>
        </div>

        <div className="bg-[#141828] border border-[#232942] rounded-xl p-3.5">
          <div className="text-[10px] text-slate-400">Net Monthly Cashflow</div>
          <div className="text-lg font-black text-emerald-400 font-mono mt-0.5">
            ${metrics.totalMonthlyNetCashflow.toLocaleString()}/mo
          </div>
          <div className="text-[10px] text-emerald-400 mt-0.5">Avg Cap Rate: {metrics.averageCapRate}%</div>
        </div>

        <div className="bg-[#141828] border border-[#232942] rounded-xl p-3.5">
          <div className="text-[10px] text-slate-400">Occupancy Rate</div>
          <div className="text-lg font-black text-purple-300 font-mono mt-0.5">
            {metrics.portfolioOccupancyRate}%
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">0 Vacancies</div>
        </div>
      </div>

      {/* Holdings List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
            Active Properties Owned & Managed
          </h3>
          <button
            type="button"
            onClick={onOpenMarketplace}
            className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1 font-semibold"
          >
            <span className="material-symbols-outlined text-[15px]">add_circle</span>
            Acquire More Properties
          </button>
        </div>

        <div className="space-y-2.5">
          {sampleHoldings.map((h, i) => (
            <div
              key={i}
              className="bg-[#131726] border border-[#232942] rounded-xl p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3">
                <img
                  src={h.image}
                  alt={h.address}
                  className="w-16 h-16 rounded-lg object-cover border border-[#232942] shrink-0"
                />
                <div>
                  <h4 className="text-xs font-bold text-white line-clamp-1">{h.address}</h4>
                  <p className="text-[10px] text-cyan-300 mt-0.5">{h.type}</p>
                  <div className="flex items-center gap-2 mt-1 text-[10px] text-slate-400">
                    <span>Acquired: <strong className="text-slate-200 font-mono">${h.acquiredPrice.toLocaleString()}</strong></span>
                    <span>•</span>
                    <span>Current ARV: <strong className="text-emerald-400 font-mono">${h.currentArv.toLocaleString()}</strong></span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4 text-xs font-mono self-end sm:self-center">
                <div className="text-right">
                  <div className="text-[10px] text-slate-400 font-sans">Monthly Rent</div>
                  <div className="font-bold text-cyan-300">${h.monthlyRent.toLocaleString()}/mo</div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] text-slate-400 font-sans">Net Cashflow</div>
                  <div className="font-bold text-emerald-400">+${h.cashflow.toLocaleString()}/mo</div>
                </div>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2.5 py-1 rounded-full border border-emerald-500/40 font-sans font-semibold shrink-0">
                  {h.occupancy}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
