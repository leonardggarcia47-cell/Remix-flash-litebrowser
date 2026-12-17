import React from 'react';
import { RealEstateProperty } from '../../types/realEstateAcquisition';

interface PropertyCardProps {
  property: RealEstateProperty;
  onSelectProperty: (property: RealEstateProperty) => void;
  onQuickBuy: (property: RealEstateProperty) => void;
  onOpenUnderwriter: (property: RealEstateProperty) => void;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({
  property,
  onSelectProperty,
  onQuickBuy,
  onOpenUnderwriter
}) => {
  const getDealTypeBadge = (dealType: string) => {
    switch (dealType) {
      case 'ALL_CASH_DISCOUNT':
        return { label: 'All-Cash Distressed', color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' };
      case 'SUBJECT_TO':
        return { label: 'Subject-To (Low Rate)', color: 'bg-blue-500/20 text-blue-300 border-blue-500/40' };
      case 'SELLER_FINANCING':
        return { label: 'Seller Finance Terms', color: 'bg-purple-500/20 text-purple-300 border-purple-500/40' };
      case 'BRRRR':
        return { label: 'BRRRR Quadplex/Multi', color: 'bg-amber-500/20 text-amber-300 border-amber-500/40' };
      case 'WHOLESALE_ASSIGNMENT':
        return { label: 'Wholesale Equity', color: 'bg-rose-500/20 text-rose-300 border-rose-500/40' };
      default:
        return { label: dealType, color: 'bg-slate-500/20 text-slate-300 border-slate-500/40' };
    }
  };

  const badge = getDealTypeBadge(property.dealType);

  return (
    <div className="bg-[#121522] border border-[#232840] hover:border-cyan-500/50 transition-all duration-200 rounded-xl overflow-hidden flex flex-col group shadow-lg">
      {/* Property Image Header */}
      <div className="relative h-48 w-full overflow-hidden bg-slate-900 cursor-pointer" onClick={() => onSelectProperty(property)}>
        <img
          src={property.images[0]}
          alt={property.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#121522] via-transparent to-black/40" />

        {/* Top Badges */}
        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
          <span className={`text-[10px] font-semibold tracking-wide px-2.5 py-1 rounded-full border backdrop-blur-md ${badge.color}`}>
            {badge.label}
          </span>
          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500 text-black shadow-md flex items-center gap-1">
            <span className="material-symbols-outlined text-[13px]">trending_down</span>
            {property.discountPercentage}% OFF ARV
          </span>
        </div>

        {/* Bottom Price & ARV Overlay */}
        <div className="absolute bottom-2.5 left-3 right-3 flex items-end justify-between">
          <div>
            <div className="text-[10px] text-slate-400 font-medium">Instant Cash Offer Price</div>
            <div className="text-xl font-bold text-white tracking-tight">
              ${property.instantCashOfferPrice.toLocaleString()}
            </div>
          </div>
          <div className="text-right">
            <div className="text-[10px] text-cyan-400 font-medium">Estimated ARV</div>
            <div className="text-sm font-semibold text-cyan-200">
              ${property.estimatedArv.toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      {/* Property Details Body */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div>
          <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1">
            <span className="material-symbols-outlined text-[14px] text-cyan-400">location_on</span>
            <span className="truncate">{property.address.street}, {property.address.city}, {property.address.state} {property.address.zip}</span>
          </div>

          <h3
            className="text-sm font-bold text-white line-clamp-1 hover:text-cyan-300 cursor-pointer transition-colors"
            onClick={() => onSelectProperty(property)}
          >
            {property.title}
          </h3>

          <p className="text-[11px] text-slate-400 line-clamp-2 mt-1 leading-relaxed">
            {property.description}
          </p>
        </div>

        {/* Specs Grid */}
        <div className="grid grid-cols-4 gap-1.5 py-2 border-y border-[#1e2338] bg-[#0c0e17] rounded-lg px-2 text-center text-xs">
          <div>
            <div className="text-[10px] text-slate-500">Beds</div>
            <div className="font-semibold text-slate-200">{property.beds}</div>
          </div>
          <div>
            <div className="text-[10px] text-slate-500">Baths</div>
            <div className="font-semibold text-slate-200">{property.baths}</div>
          </div>
          <div>
            <div className="text-[10px] text-slate-500">SqFt</div>
            <div className="font-semibold text-slate-200">{property.sqft.toLocaleString()}</div>
          </div>
          <div>
            <div className="text-[10px] text-slate-500">Year</div>
            <div className="font-semibold text-slate-200">{property.yearBuilt}</div>
          </div>
        </div>

        {/* Financial Metrics */}
        <div className="grid grid-cols-3 gap-2 text-xs">
          <div className="bg-[#181d2e] p-2 rounded-lg border border-[#232942]">
            <div className="text-[10px] text-slate-400">Cap Rate</div>
            <div className="text-emerald-400 font-bold text-xs">{property.capRate}%</div>
          </div>
          <div className="bg-[#181d2e] p-2 rounded-lg border border-[#232942]">
            <div className="text-[10px] text-slate-400">Est. Rent</div>
            <div className="text-cyan-300 font-bold text-xs">${property.estimatedMonthlyRent.toLocaleString()}/mo</div>
          </div>
          <div className="bg-[#181d2e] p-2 rounded-lg border border-[#232942]">
            <div className="text-[10px] text-slate-400">Est. Rehab</div>
            <div className="text-amber-300 font-bold text-xs">${property.estimatedRehabCost.toLocaleString()}</div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => onOpenUnderwriter(property)}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 bg-[#1e243a] hover:bg-[#28314e] text-slate-200 hover:text-white rounded-lg text-xs font-semibold border border-[#2e3758] transition-colors"
          >
            <span className="material-symbols-outlined text-[15px] text-cyan-400">calculate</span>
            Underwrite
          </button>

          <button
            type="button"
            onClick={() => onQuickBuy(property)}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-black font-bold rounded-lg text-xs shadow-md transition-all active:scale-[0.98]"
          >
            <span className="material-symbols-outlined text-[15px]">flash_on</span>
            Instant Buy
          </button>
        </div>
      </div>
    </div>
  );
};
