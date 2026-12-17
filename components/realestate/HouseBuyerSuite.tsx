import React, { useState, useEffect, useMemo } from 'react';
import { PropertyCard } from './PropertyCard';
import { DealUnderwritingCalculator } from './DealUnderwritingCalculator';
import { SellYourHouseFastWizard } from './SellYourHouseFastWizard';
import { PurchaseContractViewer } from './PurchaseContractViewer';
import { ClosingEscrowTracker } from './ClosingEscrowTracker';
import { AcquiredPortfolioDashboard } from './AcquiredPortfolioDashboard';
import { RealEstateTechAndRndSuite } from './RealEstateTechAndRndSuite';
import { PayAndTransferKeySuite } from './PayAndTransferKeySuite';
import { realEstateAcquisitionService } from '../../services/realEstateAcquisitionService';
import {
  RealEstateProperty,
  RealEstateClosingFile,
  AgentRealEstateNotification
} from '../../types/realEstateAcquisition';

export type HouseBuyerTabType =
  | 'marketplace'
  | 'real_estate_tech'
  | 'pay_and_transfer'
  | 'underwriter'
  | 'sell_fast'
  | 'contract_hub'
  | 'escrow_closing'
  | 'portfolio';

interface HouseBuyerSuiteProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenBanking?: () => void;
  onOpenLawyer?: () => void;
  onOpenLamborghiniSuite?: () => void;
}

export const HouseBuyerSuite: React.FC<HouseBuyerSuiteProps> = ({
  isOpen,
  onClose,
  onOpenBanking,
  onOpenLawyer,
  onOpenLamborghiniSuite
}) => {
  const [activeTab, setActiveTab] = useState<HouseBuyerTabType>('marketplace');
  const [properties, setProperties] = useState<RealEstateProperty[]>([]);
  const [closingFiles, setClosingFiles] = useState<RealEstateClosingFile[]>([]);
  const [selectedProperty, setSelectedProperty] = useState<RealEstateProperty | null>(null);
  const [notifications, setNotifications] = useState<AgentRealEstateNotification[]>([]);
  const [showNotifications, setShowNotifications] = useState<boolean>(false);

  // Search and filters
  const [searchQuery, setSearchQuery] = useState('');
  const [dealTypeFilter, setDealTypeFilter] = useState<string>('ALL');
  const [propertyTypeFilter, setPropertyTypeFilter] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'discount' | 'priceAsc' | 'priceDesc' | 'capRate'>('discount');

  // Contract viewer state
  const [contractOfferPrice, setContractOfferPrice] = useState<number>(440000);
  const [contractEarnestMoney, setContractEarnestMoney] = useState<number>(10000);
  const [contractClosingDays, setContractClosingDays] = useState<number>(7);

  // Toast notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const loadData = async () => {
    const props = await realEstateAcquisitionService.getProperties();
    const closings = await realEstateAcquisitionService.getClosingFiles();
    const notes = realEstateAcquisitionService.getAgentNotifications();
    setProperties(props);
    setClosingFiles(closings);
    setNotifications(notes);
    if (props.length > 0 && !selectedProperty) {
      setSelectedProperty(props[0]);
      setContractOfferPrice(props[0].instantCashOfferPrice);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadData();
    }
  }, [isOpen]);

  // Filtered properties
  const filteredProperties = useMemo(() => {
    return properties
      .filter(p => {
        if (dealTypeFilter !== 'ALL' && p.dealType !== dealTypeFilter) return false;
        if (propertyTypeFilter !== 'ALL' && p.propertyType !== propertyTypeFilter) return false;
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchTitle = p.title.toLowerCase().includes(q);
          const matchCity = p.address.city.toLowerCase().includes(q);
          const matchState = p.address.state.toLowerCase().includes(q);
          const matchZip = p.address.zip.toLowerCase().includes(q);
          const matchStreet = p.address.street.toLowerCase().includes(q);
          if (!matchTitle && !matchCity && !matchState && !matchZip && !matchStreet) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'discount') return b.discountPercentage - a.discountPercentage;
        if (sortBy === 'capRate') return b.capRate - a.capRate;
        if (sortBy === 'priceAsc') return a.instantCashOfferPrice - b.instantCashOfferPrice;
        if (sortBy === 'priceDesc') return b.instantCashOfferPrice - a.instantCashOfferPrice;
        return 0;
      });
  }, [properties, dealTypeFilter, propertyTypeFilter, searchQuery, sortBy]);

  const handleQuickBuy = (prop: RealEstateProperty) => {
    setSelectedProperty(prop);
    setContractOfferPrice(prop.instantCashOfferPrice);
    setContractEarnestMoney(Math.round(prop.instantCashOfferPrice * 0.02));
    setContractClosingDays(7);
    setActiveTab('underwriter');
    showToast(`Loaded ${prop.title} into Autonomous Underwriter. Ready for Instant Cash Offer.`);
  };

  const handleOpenUnderwriter = (prop: RealEstateProperty) => {
    setSelectedProperty(prop);
    setContractOfferPrice(prop.instantCashOfferPrice);
    setActiveTab('underwriter');
  };

  const handleOfferSubmitted = (offerPrice: number, closingDays: number, earnestMoney: number) => {
    setContractOfferPrice(offerPrice);
    setContractClosingDays(closingDays);
    setContractEarnestMoney(earnestMoney);
    loadData();
    setActiveTab('contract_hub');
    showToast(`Cash offer of $${offerPrice.toLocaleString()} submitted! Purchase Contract generated.`);
  };

  const handleExecuteContract = () => {
    loadData();
    setActiveTab('escrow_closing');
    showToast(`Contract executed with UCC Article 12 CER perfection! 7-Day Escrow closing opened.`);
  };

  const handleSellerOfferAccepted = (offerType: string, amount: number, address: string) => {
    loadData();
    setActiveTab('escrow_closing');
    showToast(`Accepted ${offerType} for $${amount.toLocaleString()} on ${address}! Escrow opened.`);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-2 sm:p-4 overflow-hidden">
      <div className="bg-[#0b0d17] border border-[#232942] rounded-2xl w-full max-w-7xl h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Top Header Bar */}
        <div className="bg-[#0e111d] border-b border-[#1e2338] px-6 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 via-teal-500 to-cyan-400 p-0.5 shadow-lg flex items-center justify-center">
              <div className="w-full h-full bg-[#0b0d17] rounded-[10px] flex items-center justify-center text-emerald-400">
                <span className="material-symbols-outlined text-[24px]">home_work</span>
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-extrabold text-white tracking-tight">
                  OmniEstate™ Autonomous House Buying Operating System
                </h1>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                  $25M Liquid Cash Facility
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Direct-to-Seller Cash Offers • 7-Day Institutional Escrow Closings • Subject-To & Creative Finance
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Agent Notifications Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 text-slate-300 hover:text-white rounded-xl bg-[#14192b] hover:bg-[#1d253f] border border-cyan-500/30 transition-all flex items-center gap-1.5 text-xs font-semibold"
                title="Agent Transaction & Key Notifications"
              >
                <span className="material-symbols-outlined text-[18px] text-cyan-400">notifications</span>
                <span className="hidden md:inline text-cyan-300">Agent Briefs</span>
                {notifications.filter(n => !n.read).length > 0 && (
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping absolute -top-0.5 -right-0.5" />
                )}
                <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-cyan-500 text-black font-extrabold">
                  {notifications.length}
                </span>
              </button>

              {/* Notification Popover Dropdown */}
              {showNotifications && (
                <div className="absolute right-0 top-12 z-50 w-80 sm:w-96 bg-[#0c101d] border border-cyan-500/40 rounded-2xl shadow-2xl p-4 space-y-3 animate-in fade-in">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <div className="flex items-center gap-1.5 text-xs font-black text-white font-mono">
                      <span className="material-symbols-outlined text-cyan-400 text-[16px]">support_agent</span>
                      <span>AGENT TRANSACTION & KEY ALERTS</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowNotifications(false)}
                      className="text-slate-400 hover:text-white text-xs"
                    >
                      ✕
                    </button>
                  </div>

                  <div className="max-h-64 overflow-y-auto space-y-2.5 custom-scrollbar pr-1">
                    {notifications.map((n) => (
                      <div
                        key={n.id}
                        onClick={() => {
                          if (n.category === 'KEY_PICKUP' || n.category === 'LAMBORGHINI_DELIVERY' || n.category === 'DEED_RECORDING') {
                            setActiveTab('pay_and_transfer');
                          } else if (n.category === 'ESCROW_CLOSING') {
                            setActiveTab('escrow_closing');
                          }
                          setShowNotifications(false);
                        }}
                        className="p-3 rounded-xl bg-[#12172a] hover:bg-[#1a223e] border border-slate-800 cursor-pointer transition space-y-1"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-mono font-bold text-cyan-300 uppercase">
                            {n.category.replace(/_/g, ' ')}
                          </span>
                          <span className="text-[9px] text-slate-500 font-mono">
                            {new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <h5 className="text-xs font-bold text-white leading-snug">{n.title}</h5>
                        <p className="text-[11px] text-slate-300 line-clamp-2 leading-relaxed">{n.message}</p>
                        {n.actionUrl && (
                          <div className="text-[10px] text-emerald-400 font-bold flex items-center gap-0.5 pt-0.5">
                            <span>Open Details</span>
                            <span className="material-symbols-outlined text-[12px]">arrow_forward</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-slate-800 flex justify-between items-center text-[10px] font-mono text-slate-400">
                    <span>Autonomous real estate notifications</span>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('pay_and_transfer');
                        setShowNotifications(false);
                      }}
                      className="text-cyan-400 hover:underline font-bold"
                    >
                      Open Key Portal →
                    </button>
                  </div>
                </div>
              )}
            </div>

            {onOpenBanking && (
              <button
                type="button"
                onClick={onOpenBanking}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-[#14192b] hover:bg-[#1d253f] text-cyan-300 rounded-lg text-xs font-semibold border border-cyan-500/30 transition-all"
                title="Open Institutional Banking Vault for RTGS Wire Settlement"
              >
                <span className="material-symbols-outlined text-[16px]">account_balance</span>
                Banking Vault
              </button>
            )}

            {onOpenLawyer && (
              <button
                type="button"
                onClick={onOpenLawyer}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-[#14192b] hover:bg-[#1d253f] text-amber-300 rounded-lg text-xs font-semibold border border-amber-500/30 transition-all"
                title="Consult AI Real Estate & Title Counsel"
              >
                <span className="material-symbols-outlined text-[16px]">gavel</span>
                Title Counsel
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-[#1f2438] transition-colors"
              aria-label="Close House Buying Suite"
            >
              <span className="material-symbols-outlined text-[22px]">close</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center px-6 border-b border-[#1e2338] bg-[#0c0e18] gap-2 overflow-x-auto py-2 custom-scrollbar">
          {[
            { id: 'marketplace', label: 'Deal Finder & Distressed MLS', icon: 'travel_explore' },
            { id: 'pay_and_transfer', label: 'Property Acquisition & Key Management', icon: 'vpn_key', highlight: true, badge: 4 },
            { id: 'real_estate_tech', label: 'Frontier Tech & R&D Lab', icon: 'science' },
            { id: 'underwriter', label: 'Autonomous Deal Underwriter', icon: 'calculate' },
            { id: 'sell_fast', label: 'Sell Your House Fast (Instant Offer)', icon: 'bolt' },
            { id: 'contract_hub', label: 'Purchase Agreement & POF Hub', icon: 'description' },
            { id: 'escrow_closing', label: '7-Day Escrow & Closing Tracker', icon: 'fact_check', badge: closingFiles.length },
            { id: 'portfolio', label: 'Acquired Holdings & Cashflow', icon: 'domain' }
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id as HouseBuyerTabType)}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold shrink-0 transition-all cursor-pointer ${
                activeTab === t.id
                  ? t.highlight
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-black shadow-md'
                    : 'bg-[#1b2238] text-cyan-300 border border-cyan-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-[#141829]'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">{t.icon}</span>
              <span>{t.label}</span>
              {t.badge && t.badge > 0 ? (
                <span className="bg-cyan-500 text-black text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                  {t.badge}
                </span>
              ) : null}
            </button>
          ))}
        </div>

        {/* Main Tab Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 custom-scrollbar bg-[#080911]">
          {/* TAB 1: DEAL MARKETPLACE */}
          {activeTab === 'marketplace' && (
            <div className="space-y-6 max-w-7xl mx-auto">
              {/* Search and Filters Bar */}
              <div className="bg-[#0f121f] border border-[#232942] rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4 shadow-lg">
                <div className="relative flex-1 w-full">
                  <span className="material-symbols-outlined absolute left-3 top-2.5 text-[18px] text-slate-400">
                    search
                  </span>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by city, address, zip (e.g. Austin, Seattle, 78704, Wallingford)..."
                    className="w-full bg-[#141828] border border-[#232942] rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                  />
                </div>

                {/* Filter chips */}
                <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
                  <select
                    value={dealTypeFilter}
                    onChange={(e) => setDealTypeFilter(e.target.value)}
                    className="bg-[#141828] border border-[#232942] rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                  >
                    <option value="ALL">All Acquisition Strategies</option>
                    <option value="ALL_CASH_DISCOUNT">All-Cash Discount Flip</option>
                    <option value="SUBJECT_TO">Subject-To (Low Rates)</option>
                    <option value="SELLER_FINANCING">Seller Financing</option>
                    <option value="BRRRR">BRRRR Multifamily</option>
                    <option value="WHOLESALE_ASSIGNMENT">Wholesale Assignment</option>
                  </select>

                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="bg-[#141828] border border-[#232942] rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                  >
                    <option value="discount">Highest ARV Discount %</option>
                    <option value="capRate">Highest Cap Rate %</option>
                    <option value="priceAsc">Price: Low to High</option>
                    <option value="priceDesc">Price: High to Low</option>
                  </select>
                </div>
              </div>

              {/* Property Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProperties.map((property) => (
                  <PropertyCard
                    key={property.id}
                    property={property}
                    onSelectProperty={(prop) => {
                      setSelectedProperty(prop);
                      setContractOfferPrice(prop.instantCashOfferPrice);
                      setActiveTab('underwriter');
                    }}
                    onQuickBuy={handleQuickBuy}
                    onOpenUnderwriter={handleOpenUnderwriter}
                  />
                ))}
              </div>

              {filteredProperties.length === 0 && (
                <div className="text-center py-16 bg-[#0f121f] rounded-2xl border border-[#232942] text-slate-400">
                  <span className="material-symbols-outlined text-[48px] text-slate-500 mb-2">home</span>
                  <p className="text-sm font-semibold text-slate-300">No properties matched your search filters.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setDealTypeFilter('ALL');
                    }}
                    className="mt-3 px-4 py-1.5 bg-[#1a2138] text-cyan-300 rounded-lg text-xs font-semibold"
                  >
                    Reset Filters
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB: PROPERTY ACQUISITION & KEY MANAGEMENT */}
          {activeTab === 'pay_and_transfer' && (
            <PayAndTransferKeySuite
              properties={properties}
              onOpenBanking={onOpenBanking}
              onOpenLamborghiniSuite={onOpenLamborghiniSuite}
            />
          )}

          {/* TAB: FRONTIER TECH & R&D LAB */}
          {activeTab === 'real_estate_tech' && (
            <RealEstateTechAndRndSuite
              properties={properties}
              onOpenBanking={onOpenBanking}
            />
          )}

          {/* TAB 2: DEAL UNDERWRITER */}
          {activeTab === 'underwriter' && selectedProperty && (
            <DealUnderwritingCalculator
              property={selectedProperty}
              onOfferSubmitted={handleOfferSubmitted}
              onClose={() => setActiveTab('marketplace')}
            />
          )}

          {/* TAB 3: SELL YOUR HOUSE FAST */}
          {activeTab === 'sell_fast' && (
            <SellYourHouseFastWizard
              onOfferAccepted={handleSellerOfferAccepted}
              onClose={() => setActiveTab('marketplace')}
            />
          )}

          {/* TAB 4: CONTRACT & POF HUB */}
          {activeTab === 'contract_hub' && selectedProperty && (
            <PurchaseContractViewer
              property={selectedProperty}
              offerPrice={contractOfferPrice}
              earnestMoney={contractEarnestMoney}
              closingDays={contractClosingDays}
              onExecuteContract={handleExecuteContract}
              onClose={() => setActiveTab('marketplace')}
            />
          )}

          {/* TAB 5: ESCROW & CLOSING TRACKER */}
          {activeTab === 'escrow_closing' && (
            <ClosingEscrowTracker
              closingFiles={closingFiles}
              onFileUpdated={loadData}
              onClose={() => setActiveTab('marketplace')}
            />
          )}

          {/* TAB 6: ACQUIRED PORTFOLIO */}
          {activeTab === 'portfolio' && (
            <AcquiredPortfolioDashboard
              onOpenMarketplace={() => setActiveTab('marketplace')}
              onClose={() => setActiveTab('marketplace')}
            />
          )}
        </div>

        {/* Global Toast */}
        {toastMessage && (
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-gradient-to-r from-emerald-600 to-teal-600 text-black font-extrabold px-5 py-2.5 rounded-xl shadow-2xl flex items-center gap-2 text-xs border border-emerald-300 animate-bounce">
            <span className="material-symbols-outlined text-[18px]">verified</span>
            {toastMessage}
          </div>
        )}
      </div>
    </div>
  );
};
