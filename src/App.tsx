import React, { useState } from 'react';
import {
  LayoutDashboard,
  Wallet,
  ArrowLeftRight,
  Key,
  Globe,
  Settings,
  ShieldCheck,
  CheckCircle2,
  Clock,
  XCircle,
  Plus,
  ExternalLink,
  Copy,
  Check,
  Search,
  SlidersHorizontal,
  RefreshCw,
  Terminal,
  Send,
  Zap,
  Upload,
  X,
  Building
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface Transaction {
  id: string;
  ref: string;
  customerName: string;
  customerEmail: string;
  amount: number;
  currency: string;
  gateway: string;
  status: 'Completed' | 'Pending' | 'Failed' | 'Refunded';
  date: string;
  metadata: Record<string, string>;
}

interface Gateway {
  id: string;
  name: string;
  slug: string;
  type: 'API' | 'SMS' | 'Manual' | 'Bank';
  status: 'active' | 'inactive';
  minAmount: number;
  maxAmount: number;
  charge: string;
  logo: string;
  qrCode?: string;
}

interface ApiKey {
  id: string;
  name: string;
  key: string;
  scopes: string[];
  created: string;
  expires: string;
  status: 'active' | 'revoked';
}

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'gateways' | 'transactions' | 'api' | 'checkout' | 'domains'>('dashboard');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [gatewayFilter, setGatewayFilter] = useState<'all' | 'mfs' | 'bank' | 'global'>('all');
  const [showNewBankModal, setShowNewBankModal] = useState(false);

  // New Bank Form State
  const [bankName, setBankName] = useState('');
  const [bankCurrency, setBankCurrency] = useState('BDT');
  const [bankStatus, setBankStatus] = useState<'active' | 'inactive'>('active');
  const [logoFileName, setLogoFileName] = useState('No file chosen');
  const [qrFileName, setQrFileName] = useState('No file chosen');
  const [primaryColor, setPrimaryColor] = useState('#0f172a');
  const [textColor, setTextColor] = useState('#ffffff');
  const [buttonColor, setButtonColor] = useState('#10b981');
  const [buttonTextColor, setButtonTextColor] = useState('#0f172a');

  // Sample data
  const [transactions, setTransactions] = useState<Transaction[]>([
    {
      id: 'tx_9876543210',
      ref: 'PP30-9842105432',
      customerName: 'Tanvir Ahmed',
      customerEmail: 'tanvir@example.com',
      amount: 2500.00,
      currency: 'BDT',
      gateway: 'bKash API',
      status: 'Completed',
      date: '2026-12-17 14:25:00',
      metadata: { order_id: 'ORD-5521', item: 'Pro Subscription' }
    },
    {
      id: 'tx_8765432109',
      ref: 'PP30-8731094321',
      customerName: 'Sarah Jenkins',
      customerEmail: 'sarah.j@example.com',
      amount: 120.00,
      currency: 'USD',
      gateway: 'Stripe',
      status: 'Completed',
      date: '2026-12-17 13:10:45',
      metadata: { order_id: 'ORD-5520', item: 'SaaS License' }
    },
    {
      id: 'tx_7654321098',
      ref: 'PP30-7620983210',
      customerName: 'Rahim Khan',
      customerEmail: 'rahim@example.com',
      amount: 1500.00,
      currency: 'BDT',
      gateway: 'Nagad',
      status: 'Pending',
      date: '2026-12-17 12:05:12',
      metadata: { order_id: 'ORD-5519', item: 'Hosting Setup' }
    }
  ]);

  const [gateways, setGateways] = useState<Gateway[]>([
    { id: 'gw_1', name: 'Upay Personal', slug: 'upay', type: 'Manual', status: 'active', minAmount: 10, maxAmount: 250000, charge: '1.5%', logo: 'upay' },
    { id: 'gw_2', name: 'Rocket Personal', slug: 'rocket', type: 'Manual', status: 'active', minAmount: 10, maxAmount: 200000, charge: '1.2%', logo: 'rocket' },
    { id: 'gw_3', name: 'Bkash Personal', slug: 'bkash', type: 'Manual', status: 'active', minAmount: 10, maxAmount: 300000, charge: '1.5%', logo: 'bkash' },
    { id: 'gw_4', name: 'City Bank Transfer', slug: 'city-bank', type: 'Bank', status: 'active', minAmount: 500, maxAmount: 1000000, charge: '0.0%', logo: 'city', qrCode: 'sample_qr.png' }
  ]);

  const [apiKeys, setApiKeys] = useState<ApiKey[]>([
    { id: 'key_1', name: 'Production Webhook Key', key: 'pp_live_99f8a2bc773e4190b201a88b22e11f00', scopes: ['create_payment', 'verify_payment'], created: '2026-11-01', expires: '2027-11-01', status: 'active' },
    { id: 'key_2', name: 'Mobile App Integration', key: 'pp_live_112233445566778899aabbccddeeff00', scopes: ['create_payment'], created: '2026-12-05', expires: '2027-12-05', status: 'active' }
  ]);

  const [domains, setDomains] = useState([
    { domain: 'checkout.example.com', status: 'active', added: '2026-11-02' },
    { domain: 'store.mycompany.io', status: 'active', added: '2026-11-15' }
  ]);

  // Checkout simulator state
  const [simAmount, setSimAmount] = useState('1500');
  const [simCurrency, setSimCurrency] = useState('BDT');
  const [simName, setSimName] = useState('John Doe');
  const [simEmail, setSimEmail] = useState('john@example.com');
  const [simGateway, setSimGateway] = useState('Upay Personal');
  const [checkoutStep, setCheckoutStep] = useState<'form' | 'processing' | 'success'>('form');

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(id);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleCreateBankGateway = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bankName) return;
    const newGateway: Gateway = {
      id: 'gw_' + Date.now(),
      name: bankName,
      slug: bankName.toLowerCase().replace(/\s+/g, '-'),
      type: 'Bank',
      status: bankStatus,
      minAmount: 100,
      maxAmount: 500000,
      charge: '0.0%',
      logo: 'bank',
      qrCode: qrFileName !== 'No file chosen' ? qrFileName : undefined
    };
    setGateways([newGateway, ...gateways]);
    setShowNewBankModal(false);
    setBankName('');
    setLogoFileName('No file chosen');
    setQrFileName('No file chosen');
  };

  const handleSimulatePayment = (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutStep('processing');
    setTimeout(() => {
      setCheckoutStep('success');
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
      const newTx: Transaction = {
        id: 'tx_' + Math.floor(Math.random() * 1000000000),
        ref: 'PP30-' + Math.floor(Math.random() * 10000000000),
        customerName: simName,
        customerEmail: simEmail,
        amount: parseFloat(simAmount),
        currency: simCurrency,
        gateway: simGateway,
        status: 'Completed',
        date: new Date().toISOString().replace('T', ' ').substring(0, 19),
        metadata: { source: 'Checkout Simulator', ip: '127.0.0.1' }
      };
      setTransactions([newTx, ...transactions]);
    }, 1500);
  };

  const filteredGateways = gateways.filter(gw => {
    if (gatewayFilter === 'all') return true;
    if (gatewayFilter === 'mfs') return gw.type === 'Manual' || gw.type === 'API';
    if (gatewayFilter === 'bank') return gw.type === 'Bank';
    if (gatewayFilter === 'global') return gw.slug === 'stripe' || gw.slug === 'paypal';
    return true;
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row">
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-slate-900 border-b md:border-r border-slate-800 flex flex-col justify-between p-4 shrink-0">
        <div>
          <div className="flex items-center gap-3 px-2 py-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center shadow-lg shadow-emerald-500/20 font-black text-slate-950 text-xl">
              P3
            </div>
            <div>
              <h1 className="font-bold text-lg tracking-tight text-white flex items-center gap-1.5">
                PipraPay <span className="text-xs bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-full font-mono border border-emerald-500/20">v3.0</span>
              </h1>
              <p className="text-xs text-slate-400">Payment Automation</p>
            </div>
          </div>

          <nav className="space-y-1">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                activeTab === 'dashboard'
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              Dashboard
            </button>

            <button
              onClick={() => setActiveTab('gateways')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                activeTab === 'gateways'
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <Wallet className="w-4 h-4" />
              Gateways
            </button>

            <button
              onClick={() => setActiveTab('transactions')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                activeTab === 'transactions'
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <ArrowLeftRight className="w-4 h-4" />
              Transactions
            </button>

            <button
              onClick={() => setActiveTab('api')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                activeTab === 'api'
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <Key className="w-4 h-4" />
              API & Webhooks
            </button>

            <button
              onClick={() => setActiveTab('domains')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                activeTab === 'domains'
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <Globe className="w-4 h-4" />
              Domains
            </button>

            <button
              onClick={() => setActiveTab('checkout')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                activeTab === 'checkout'
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <Zap className="w-4 h-4" />
              Checkout Simulator
            </button>
          </nav>
        </div>

        <div className="pt-6 border-t border-slate-800 mt-6">
          <div className="bg-slate-950/60 rounded-xl p-3 border border-slate-800/80 mb-3">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
              <span>System Status</span>
              <span className="flex items-center gap-1 text-emerald-400 font-medium">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                Operational
              </span>
            </div>
            <div className="text-xs font-mono text-slate-300">AGPL-3.0 Self-Hosted</div>
          </div>
          <div className="flex items-center gap-3 px-2">
            <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center font-bold text-xs justify-center border border-emerald-500/30">
              MH
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-medium text-white truncate">Muhammad ...</p>
              <p className="text-[11px] text-slate-400 truncate">Admin</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Top Header */}
        <header className="h-16 border-b border-slate-800 bg-slate-900/50 backdrop-blur px-6 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-bold text-white capitalize flex items-center gap-2">
              {activeTab === 'dashboard' && <LayoutDashboard className="w-5 h-5 text-emerald-400" />}
              {activeTab === 'gateways' && <Wallet className="w-5 h-5 text-emerald-400" />}
              {activeTab === 'transactions' && <ArrowLeftRight className="w-5 h-5 text-emerald-400" />}
              {activeTab === 'api' && <Key className="w-5 h-5 text-emerald-400" />}
              {activeTab === 'domains' && <Globe className="w-5 h-5 text-emerald-400" />}
              {activeTab === 'checkout' && <Zap className="w-5 h-5 text-emerald-400" />}
              {activeTab}
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveTab('checkout')}
              className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold px-4 py-2 rounded-xl text-xs transition-all flex items-center gap-1.5 shadow-lg shadow-emerald-500/20"
            >
              <Zap className="w-3.5 h-3.5" />
              Test Payment
            </button>
            <a
              href="https://help.piprapay.com/"
              target="_blank"
              rel="noreferrer"
              className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-2 rounded-xl text-xs font-medium transition-all flex items-center gap-1.5 border border-slate-700"
            >
              Docs <ExternalLink className="w-3 h-3 text-slate-400" />
            </a>
          </div>
        </header>

        {/* Tab Content */}
        <div className="p-6 max-w-7xl w-full mx-auto space-y-6">
          {activeTab === 'dashboard' && (
            <>
              {/* Stat Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Total Volume</span>
                    <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
                      <Wallet className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-2xl font-bold text-white tracking-tight">৳458,920.00</div>
                  <div className="text-xs text-emerald-400 mt-2 flex items-center gap-1 font-medium">
                    <span>+12.4%</span> from last month
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Transactions</span>
                    <div className="p-2 rounded-xl bg-teal-500/10 text-teal-400">
                      <ArrowLeftRight className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-2xl font-bold text-white tracking-tight">1,248</div>
                  <div className="text-xs text-teal-400 mt-2 flex items-center gap-1 font-medium">
                    <span>98.2%</span> success rate
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Active Gateways</span>
                    <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-2xl font-bold text-white tracking-tight">4 / 4</div>
                  <div className="text-xs text-slate-400 mt-2">Upay, Rocket, bKash, City Bank</div>
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">API Calls Today</span>
                    <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400">
                      <Terminal className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-2xl font-bold text-white tracking-tight">14,290</div>
                  <div className="text-xs text-indigo-400 mt-2 font-medium">Avg latency 42ms</div>
                </div>
              </div>

              {/* Recent Transactions Table */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
                <div className="p-5 border-b border-slate-800 flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-white text-base">Recent Transactions</h3>
                    <p className="text-xs text-slate-400">Live payment verification logs</p>
                  </div>
                  <button
                    onClick={() => setActiveTab('transactions')}
                    className="text-xs text-emerald-400 hover:text-emerald-300 font-medium transition-colors"
                  >
                    View All →
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 text-xs font-medium text-slate-400 bg-slate-950/40">
                        <th className="py-3 px-4">Reference</th>
                        <th className="py-3 px-4">Customer</th>
                        <th className="py-3 px-4">Gateway</th>
                        <th className="py-3 px-4">Amount</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 text-sm">
                      {transactions.slice(0, 5).map((tx) => (
                        <tr key={tx.id} className="hover:bg-slate-800/40 transition-colors">
                          <td className="py-3.5 px-4 font-mono text-xs text-emerald-400">{tx.ref}</td>
                          <td className="py-3.5 px-4">
                            <div className="font-medium text-white">{tx.customerName}</div>
                            <div className="text-xs text-slate-400">{tx.customerEmail}</div>
                          </td>
                          <td className="py-3.5 px-4 text-slate-300 font-medium">{tx.gateway}</td>
                          <td className="py-3.5 px-4 font-semibold text-white">
                            {tx.currency === 'BDT' ? '৳' : '$'}{tx.amount.toLocaleString()} <span className="text-xs font-normal text-slate-400">{tx.currency}</span>
                          </td>
                          <td className="py-3.5 px-4">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                              tx.status === 'Completed'
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                : tx.status === 'Pending'
                                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                                : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                            }`}>
                              {tx.status}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-xs text-slate-400 font-mono">{tx.date}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {activeTab === 'gateways' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h3 className="text-lg font-bold text-white">Gateways</h3>
                  <p className="text-xs text-slate-400">Manage payment channels, MFS, and bank automation</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => alert('Add MFS / Generic Gateway modal opened.')}
                    className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-4 py-2 rounded-xl text-xs transition-all flex items-center gap-1.5 shadow-lg shadow-indigo-600/20"
                  >
                    <Plus className="w-4 h-4" /> New Gateway
                  </button>
                  <button
                    onClick={() => setShowNewBankModal(true)}
                    className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold px-4 py-2 rounded-xl text-xs transition-all flex items-center gap-1.5 shadow-lg shadow-emerald-500/20"
                  >
                    <Plus className="w-4 h-4" /> New Bank
                  </button>
                </div>
              </div>

              {/* Filter Tabs */}
              <div className="flex items-center gap-2 bg-slate-900 p-1.5 rounded-2xl border border-slate-800 w-fit">
                <button
                  onClick={() => setGatewayFilter('all')}
                  className={`px-4 py-2 rounded-xl text-xs font-medium transition-all ${
                    gatewayFilter === 'all' ? 'bg-emerald-500 text-slate-950 font-semibold shadow' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  All
                </button>
                <button
                  onClick={() => setGatewayFilter('mfs')}
                  className={`px-4 py-2 rounded-xl text-xs font-medium transition-all ${
                    gatewayFilter === 'mfs' ? 'bg-emerald-500 text-slate-950 font-semibold shadow' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  MFS Gateways
                </button>
                <button
                  onClick={() => setGatewayFilter('bank')}
                  className={`px-4 py-2 rounded-xl text-xs font-medium transition-all ${
                    gatewayFilter === 'bank' ? 'bg-emerald-500 text-slate-950 font-semibold shadow' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Bank Gateways
                </button>
                <button
                  onClick={() => setGatewayFilter('global')}
                  className={`px-4 py-2 rounded-xl text-xs font-medium transition-all ${
                    gatewayFilter === 'global' ? 'bg-emerald-500 text-slate-950 font-semibold shadow' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Global Gateways
                </button>
              </div>

              {/* Gateways Table */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
                <div className="p-4 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400">
                  <div className="flex items-center gap-2">
                    <span>Show</span>
                    <select className="bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-white">
                      <option>8</option>
                      <option>15</option>
                      <option>25</option>
                    </select>
                    <span>entries</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span>Search:</span>
                    <input
                      type="text"
                      className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1 text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 text-xs font-medium text-slate-400 bg-slate-950/40">
                        <th className="py-3 px-4 w-12"><input type="checkbox" className="rounded bg-slate-950 border-slate-800" /></th>
                        <th className="py-3 px-4">GATEWAY</th>
                        <th className="py-3 px-4">CURRENCY</th>
                        <th className="py-3 px-4">STATUS</th>
                        <th className="py-3 px-4 text-right">ACTIONS</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 text-sm">
                      {filteredGateways.map((gw) => (
                        <tr key={gw.id} className="hover:bg-slate-800/40 transition-colors">
                          <td className="py-3.5 px-4"><input type="checkbox" className="rounded bg-slate-950 border-slate-800" /></td>
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-xs text-white">
                                {gw.name.substring(0, 2).toUpperCase()}
                              </div>
                              <div>
                                <div className="font-medium text-white">{gw.name}</div>
                                <div className="text-xs text-slate-400">{gw.type} • {gw.slug} {gw.qrCode && '• QR Ready'}</div>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-slate-300 font-medium">BDT</td>
                          <td className="py-3.5 px-4">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Active
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <button
                              onClick={() => alert(`Actions for ${gw.name}`)}
                              className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-700 transition-colors inline-flex items-center gap-1"
                            >
                              Actions ▾
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="p-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                  <span>Showing 1 to {filteredGateways.length} of {filteredGateways.length} entries</span>
                  <div className="flex items-center gap-1">
                    <button className="px-2.5 py-1 rounded bg-slate-800 text-white font-medium">1</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'transactions' && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
              <div className="p-5 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h3 className="font-bold text-white text-base">All Transactions</h3>
                  <p className="text-xs text-slate-400">Complete immutable record of all payment gateway events</p>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-xs font-medium text-slate-400 bg-slate-950/40">
                      <th className="py-3 px-4">Reference</th>
                      <th className="py-3 px-4">Customer</th>
                      <th className="py-3 px-4">Gateway</th>
                      <th className="py-3 px-4">Amount</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-sm">
                    {transactions.map((tx) => (
                      <tr key={tx.id} className="hover:bg-slate-800/40 transition-colors">
                        <td className="py-3.5 px-4 font-mono text-xs text-emerald-400">{tx.ref}</td>
                        <td className="py-3.5 px-4">
                          <div className="font-medium text-white">{tx.customerName}</div>
                          <div className="text-xs text-slate-400">{tx.customerEmail}</div>
                        </td>
                        <td className="py-3.5 px-4 text-slate-300 font-medium">{tx.gateway}</td>
                        <td className="py-3.5 px-4 font-semibold text-white">
                          {tx.currency === 'BDT' ? '৳' : '$'}{tx.amount.toLocaleString()} <span className="text-xs font-normal text-slate-400">{tx.currency}</span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            {tx.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-slate-400 font-mono">{tx.date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'api' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-white text-lg">API Keys & Webhooks</h3>
                  <p className="text-xs text-slate-400">Manage REST API credentials and real-time webhook subscriptions</p>
                </div>
              </div>
              <div className="space-y-4">
                {apiKeys.map((ak) => (
                  <div key={ak.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
                    <div>
                      <h4 className="font-bold text-white text-base mb-1">{ak.name}</h4>
                      <div className="flex items-center gap-2 mt-2">
                        <code className="bg-slate-950 px-3 py-1.5 rounded-xl text-xs font-mono text-emerald-400 border border-slate-800">
                          {ak.key}
                        </code>
                        <button
                          onClick={() => copyToClipboard(ak.key, ak.id)}
                          className="bg-slate-800 hover:bg-slate-700 text-slate-200 p-2 rounded-xl border border-slate-700 transition-colors"
                        >
                          {copiedKey === ak.id ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'domains' && (
            <div className="space-y-6">
              <h3 className="font-bold text-white text-lg">Whitelisted Domains</h3>
              <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-xs font-medium text-slate-400 bg-slate-950/40">
                      <th className="py-3 px-4">Domain Name</th>
                      <th className="py-3 px-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-sm">
                    {domains.map((d, i) => (
                      <tr key={i} className="hover:bg-slate-800/40 transition-colors">
                        <td className="py-3.5 px-4 font-mono text-xs text-white font-medium">{d.domain}</td>
                        <td className="py-3.5 px-4">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            {d.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'checkout' && (
            <div className="max-w-xl mx-auto bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
              <div className="text-center mb-6">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto mb-3 border border-emerald-500/20">
                  <Zap className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-white">PipraPay Live Checkout</h3>
                <p className="text-xs text-slate-400 mt-1">Simulate customer checkout flow via PipraPay 3.0 gateway</p>
              </div>

              {checkoutStep === 'form' && (
                <form onSubmit={handleSimulatePayment} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-400 mb-1.5">Amount</label>
                      <input
                        type="number"
                        value={simAmount}
                        onChange={(e) => setSimAmount(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 font-mono"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-400 mb-1.5">Currency</label>
                      <select
                        value={simCurrency}
                        onChange={(e) => setSimCurrency(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
                      >
                        <option value="BDT">BDT (৳)</option>
                        <option value="USD">USD ($)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1.5">Customer Name</label>
                    <input
                      type="text"
                      value={simName}
                      onChange={(e) => setSimName(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1.5">Email Address</label>
                    <input
                      type="email"
                      value={simEmail}
                      onChange={(e) => setSimEmail(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1.5">Select Payment Gateway</label>
                    <select
                      value={simGateway}
                      onChange={(e) => setSimGateway(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
                    >
                      {gateways.map(g => (
                        <option key={g.id} value={g.name}>{g.name} ({g.type})</option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold py-3 rounded-xl text-sm transition-all shadow-lg shadow-emerald-500/20 mt-2 flex items-center justify-center gap-2"
                  >
                    Proceed to Pay ৳{simAmount}
                  </button>
                </form>
              )}

              {checkoutStep === 'processing' && (
                <div className="text-center py-12 space-y-4">
                  <RefreshCw className="w-10 h-10 text-emerald-400 animate-spin mx-auto" />
                  <h4 className="text-lg font-bold text-white">Authenticating with {simGateway}...</h4>
                  <p className="text-xs text-slate-400">Verifying secure token and executing payment gateway handoff.</p>
                </div>
              )}

              {checkoutStep === 'success' && (
                <div className="text-center py-8 space-y-4">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/30">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h4 className="text-xl font-bold text-white">Payment Successful!</h4>
                  <p className="text-xs text-slate-400">Transaction ID: <span className="font-mono text-emerald-400">PP30-{Math.floor(Math.random() * 1000000000)}</span></p>
                  <button
                    onClick={() => setCheckoutStep('form')}
                    className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-6 py-2.5 rounded-xl text-xs font-medium transition-colors border border-slate-700"
                  >
                    Make Another Test Payment
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* New Bank Gateway Modal (Matching image_b22eba59.png) */}
      {showNewBankModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-6 border-b border-slate-800 flex items-center justify-between sticky top-0 bg-slate-900 z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
                  <Building className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Add New Bank Gateway</h3>
                  <p className="text-xs text-slate-400">Configure bank transfer and QR code payment routing</p>
                </div>
              </div>
              <button
                onClick={() => setShowNewBankModal(false)}
                className="text-slate-400 hover:text-white p-2 rounded-xl bg-slate-800/60 hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateBankGateway} className="p-6 space-y-6">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">Bank Name / Gateway Title *</label>
                <input
                  type="text"
                  placeholder="e.g. City Bank / Brac Bank PLC"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5">Currency *</label>
                  <select
                    value={bankCurrency}
                    onChange={(e) => setBankCurrency(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="BDT">BDT</option>
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5">Status *</label>
                  <select
                    value={bankStatus}
                    onChange={(e) => setBankStatus(e.target.value as 'active' | 'inactive')}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>

              {/* Assets Section matching image_b22eba59.png */}
              <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-5 space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Assets</h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Gateway Logo */}
                  <div className="space-y-2">
                    <label className="block text-xs font-medium text-slate-300">Gateway Logo</label>
                    <div className="flex items-center gap-2">
                      <label className="cursor-pointer bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium px-4 py-2 rounded-xl border border-slate-700 transition-colors inline-block">
                        Choose File
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                              setLogoFileName(e.target.files[0].name);
                            }
                          }}
                        />
                      </label>
                      <span className="text-xs text-slate-400 truncate">{logoFileName}</span>
                    </div>
                  </div>

                  {/* QR Code Upload Option (Requested) */}
                  <div className="space-y-2">
                    <label className="block text-xs font-medium text-slate-300 flex items-center gap-1.5">
                      <span>QR Code Upload Option</span>
                      <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded font-mono border border-emerald-500/20">Required for Bank Scan</span>
                    </label>
                    <div className="flex items-center gap-2">
                      <label className="cursor-pointer bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 text-xs font-medium px-4 py-2 rounded-xl border border-emerald-500/30 transition-colors inline-flex items-center gap-1.5">
                        <Upload className="w-3.5 h-3.5" />
                        Upload QR Code
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                              setQrFileName(e.target.files[0].name);
                            }
                          }}
                        />
                      </label>
                      <span className="text-xs text-slate-400 truncate">{qrFileName}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Colors Section */}
              <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-5 space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Colors</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Primary Color *</label>
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        value={primaryColor}
                        onChange={(e) => setPrimaryColor(e.target.value)}
                        className="w-10 h-10 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer p-1"
                      />
                      <input
                        type="text"
                        value={primaryColor}
                        onChange={(e) => setPrimaryColor(e.target.value)}
                        className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-white"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Text Color *</label>
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        value={textColor}
                        onChange={(e) => setTextColor(e.target.value)}
                        className="w-10 h-10 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer p-1"
                      />
                      <input
                        type="text"
                        value={textColor}
                        onChange={(e) => setTextColor(e.target.value)}
                        className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-white"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowNewBankModal(false)}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-5 py-2.5 rounded-xl text-xs font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold px-6 py-2.5 rounded-xl text-xs transition-all shadow-lg shadow-emerald-500/20 flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" /> Save Bank Gateway
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
