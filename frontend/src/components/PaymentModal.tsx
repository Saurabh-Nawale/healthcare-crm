import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  X, CreditCard, Smartphone, Building2, Wallet,
  ShieldCheck, Lock, CheckCircle2, ChevronRight, Copy, RefreshCw
} from 'lucide-react';

interface BillingRecord {
  id: string;
  description: string;
  amount: number;
  balance: number;
  serviceDate: string;
  status: string;
}

interface PaymentModalProps {
  bill: BillingRecord;
  onClose: () => void;
  onSuccess: (billId: string, amount: number) => void;
}

type PaymentMethod = 'card' | 'upi' | 'netbanking' | 'wallet';
type PaymentStep = 'method' | 'details' | 'processing' | 'success';

const BANKS = [
  { id: 'sbi', name: 'State Bank of India', logo: '🏛️' },
  { id: 'hdfc', name: 'HDFC Bank', logo: '🔵' },
  { id: 'icici', name: 'ICICI Bank', logo: '🟠' },
  { id: 'axis', name: 'Axis Bank', logo: '🟣' },
  { id: 'kotak', name: 'Kotak Mahindra', logo: '🔴' },
  { id: 'pnb', name: 'Punjab National Bank', logo: '🟡' },
];

const WALLETS = [
  { id: 'paytm', name: 'Paytm', color: 'bg-blue-600' },
  { id: 'gpay', name: 'Google Pay', color: 'bg-white border border-slate-200' },
  { id: 'phonepe', name: 'PhonePe', color: 'bg-purple-700' },
  { id: 'amazonpay', name: 'Amazon Pay', color: 'bg-orange-500' },
];

export default function PaymentModal({ bill, onClose, onSuccess }: PaymentModalProps) {
  const [method, setMethod] = useState<PaymentMethod>('card');
  const [step, setStep] = useState<PaymentStep>('method');

  // Card state
  const [card, setCard] = useState({ number: '', name: '', expiry: '', cvv: '' });
  const [cardType, setCardType] = useState<'visa' | 'mastercard' | null>(null);

  // UPI state
  const [upiId, setUpiId] = useState('');
  const [qrCopied, setQrCopied] = useState(false);

  // Net banking state
  const [selectedBank, setSelectedBank] = useState('');

  // Wallet state
  const [selectedWallet, setSelectedWallet] = useState('');
  const [walletMobile, setWalletMobile] = useState('');

  const qrPayload = `upi://pay?pa=healthcrm@upi&pn=HealthCRM&am=${bill.balance.toFixed(2)}&tn=${encodeURIComponent(bill.description)}&cu=INR`;

  const handleCardNumber = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 16);
    const formatted = digits.replace(/(.{4})/g, '$1 ').trim();
    setCard(c => ({ ...c, number: formatted }));
    if (digits.startsWith('4')) setCardType('visa');
    else if (digits.startsWith('5')) setCardType('mastercard');
    else setCardType(null);
  };

  const handleExpiry = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    const formatted = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
    setCard(c => ({ ...c, expiry: formatted }));
  };

  const canProceedToDetails = () => {
    if (method === 'card') return true;
    if (method === 'upi') return true;
    if (method === 'netbanking') return true;
    if (method === 'wallet') return true;
    return false;
  };

  const canPay = () => {
    if (method === 'card') {
      const d = card.number.replace(/\s/g, '');
      return d.length === 16 && card.name.trim() !== '' && card.expiry.length === 5 && card.cvv.length >= 3;
    }
    if (method === 'upi') return upiId.includes('@');
    if (method === 'netbanking') return selectedBank !== '';
    if (method === 'wallet') return selectedWallet !== '' && walletMobile.length === 10;
    return false;
  };

  const handlePay = () => {
    setStep('processing');
    setTimeout(() => {
      setStep('success');
      setTimeout(() => onSuccess(bill.id, bill.balance), 1800);
    }, 2200);
  };

  const copyUpiId = () => {
    navigator.clipboard.writeText('healthcrm@upi');
    setQrCopied(true);
    setTimeout(() => setQrCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-fade-in">
      <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-lg relative overflow-hidden">

        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 to-slate-800 px-8 py-6 relative">
          <div className="absolute inset-0 opacity-10"
            style={{ backgroundImage: 'radial-gradient(circle at 80% 50%, #6366f1 0%, transparent 60%)' }} />
          <div className="relative flex justify-between items-start">
            <div>
              <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-1">Secure Payment</p>
              <h2 className="text-white font-extrabold text-xl">{bill.description}</h2>
              <p className="text-slate-300 text-sm mt-1">Due: ₹{bill.balance.toFixed(2)}</p>
            </div>
            <button onClick={onClose} className="text-slate-400 hover:text-white bg-white/10 hover:bg-white/20 rounded-full p-2 transition-all">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="mt-4 flex items-center gap-2 text-xs font-bold text-emerald-400">
            <ShieldCheck className="w-4 h-4" />
            <span>256-bit SSL Encrypted · PCI DSS Compliant</span>
          </div>
        </div>

        {/* --- STEP: METHOD SELECTION --- */}
        {step === 'method' && (
          <div className="p-6 space-y-3">
            <h3 className="text-sm font-black text-slate-500 uppercase tracking-widest mb-4">Choose Payment Method</h3>

            {([
              { id: 'card', label: 'Credit / Debit Card', sub: 'Visa, Mastercard, RuPay', icon: <CreditCard className="w-5 h-5" /> },
              { id: 'upi', label: 'UPI / QR Code', sub: 'GPay, PhonePe, Paytm, BHIM', icon: <Smartphone className="w-5 h-5" /> },
              { id: 'netbanking', label: 'Net Banking', sub: 'All major Indian banks', icon: <Building2 className="w-5 h-5" /> },
              { id: 'wallet', label: 'Mobile Wallet', sub: 'Paytm, GPay, Amazon Pay', icon: <Wallet className="w-5 h-5" /> },
            ] as { id: PaymentMethod; label: string; sub: string; icon: React.ReactNode }[]).map(m => (
              <button
                key={m.id}
                onClick={() => setMethod(m.id)}
                className={`w-full flex items-center gap-4 p-4 rounded-2xl border-2 text-left transition-all ${
                  method === m.id
                    ? 'border-indigo-500 bg-indigo-50 shadow-md shadow-indigo-100'
                    : 'border-slate-100 bg-white hover:border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className={`p-2.5 rounded-xl ${method === m.id ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                  {m.icon}
                </div>
                <div className="flex-1">
                  <p className={`font-bold text-sm ${method === m.id ? 'text-indigo-900' : 'text-slate-800'}`}>{m.label}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{m.sub}</p>
                </div>
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                  method === m.id ? 'border-indigo-600 bg-indigo-600' : 'border-slate-300'
                }`}>
                  {method === m.id && <div className="w-2 h-2 bg-white rounded-full" />}
                </div>
              </button>
            ))}

            <button
              onClick={() => setStep('details')}
              disabled={!canProceedToDetails()}
              className="w-full mt-4 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold py-4 rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/30 transition-all active:scale-95 disabled:opacity-50"
            >
              Continue <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* --- STEP: DETAILS --- */}
        {step === 'details' && (
          <div className="p-6 space-y-5">
            <button onClick={() => setStep('method')} className="text-xs font-bold text-slate-400 hover:text-slate-600 flex items-center gap-1 mb-2 transition-colors">
              ← Back to methods
            </button>

            {/* CARD */}
            {method === 'card' && (
              <div className="space-y-4">
                {/* Card Preview */}
                <div className="bg-gradient-to-br from-slate-800 to-indigo-900 rounded-2xl p-5 text-white relative overflow-hidden h-40">
                  <div className="absolute top-0 right-0 w-40 h-40 bg-white opacity-5 rounded-full -mr-10 -mt-10" />
                  <div className="absolute bottom-0 left-0 w-32 h-32 bg-white opacity-5 rounded-full -ml-10 -mb-10" />
                  <div className="flex justify-between items-start relative z-10">
                    <div className="flex gap-1"><div className="w-7 h-5 bg-yellow-400 rounded-sm opacity-90" /><div className="w-7 h-5 bg-orange-500 rounded-sm opacity-70 -ml-3" /></div>
                    <span className="text-[10px] font-black tracking-widest opacity-60">
                      {cardType === 'visa' ? 'VISA' : cardType === 'mastercard' ? 'MASTERCARD' : ''}
                    </span>
                  </div>
                  <div className="mt-4 font-mono text-lg tracking-widest relative z-10">
                    {card.number || '•••• •••• •••• ••••'}
                  </div>
                  <div className="flex justify-between mt-3 relative z-10">
                    <div><p className="text-[9px] opacity-60 uppercase tracking-wider">Card Holder</p><p className="text-sm font-bold">{card.name || 'YOUR NAME'}</p></div>
                    <div><p className="text-[9px] opacity-60 uppercase tracking-wider">Expires</p><p className="text-sm font-bold">{card.expiry || 'MM/YY'}</p></div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-1.5">Card Number</label>
                  <input value={card.number} onChange={e => handleCardNumber(e.target.value)} placeholder="1234 5678 9012 3456"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-mono font-bold focus:ring-2 focus:ring-indigo-500 outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-1.5">Cardholder Name</label>
                  <input value={card.name} onChange={e => setCard(c => ({ ...c, name: e.target.value }))} placeholder="Name as on card"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold focus:ring-2 focus:ring-indigo-500 outline-none" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-1.5">Expiry</label>
                    <input value={card.expiry} onChange={e => handleExpiry(e.target.value)} placeholder="MM/YY"
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold focus:ring-2 focus:ring-indigo-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-1.5">CVV</label>
                    <input value={card.cvv} maxLength={4} type="password" onChange={e => setCard(c => ({ ...c, cvv: e.target.value.replace(/\D/g, '').slice(0, 4) }))} placeholder="•••"
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold focus:ring-2 focus:ring-indigo-500 outline-none" />
                  </div>
                </div>
              </div>
            )}

            {/* UPI / QR */}
            {method === 'upi' && (
              <div className="space-y-5">
                <div className="flex flex-col items-center bg-gradient-to-b from-slate-50 to-white border border-slate-100 rounded-2xl p-6">
                  <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Scan & Pay</p>
                  <div className="p-4 bg-white rounded-2xl shadow-md border border-slate-100">
                    <QRCodeSVG value={qrPayload} size={180} fgColor="#1e293b" bgColor="#ffffff" level="H" />
                  </div>
                  <div className="mt-4 flex items-center gap-2 bg-slate-100 rounded-xl px-4 py-2">
                    <span className="text-sm font-bold text-slate-700">healthcrm@upi</span>
                    <button onClick={copyUpiId} className="text-indigo-600">
                      {qrCopied ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                  <p className="text-xs text-slate-400 mt-2 text-center">Open any UPI app, scan QR or pay to the UPI ID above</p>
                  <div className="flex gap-3 mt-4">
                    {['GPay', 'PhonePe', 'Paytm', 'BHIM'].map(app => (
                      <div key={app} className="text-[10px] font-black text-slate-500 bg-white border border-slate-100 rounded-lg px-2 py-1 shadow-sm">{app}</div>
                    ))}
                  </div>
                </div>
                <div className="text-center text-slate-400 text-xs font-bold">— OR enter UPI ID —</div>
                <div>
                  <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-1.5">UPI ID</label>
                  <input value={upiId} onChange={e => setUpiId(e.target.value)} placeholder="yourname@bank"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold focus:ring-2 focus:ring-indigo-500 outline-none" />
                </div>
              </div>
            )}

            {/* NET BANKING */}
            {method === 'netbanking' && (
              <div className="space-y-3">
                <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest">Select Your Bank</h4>
                <div className="grid grid-cols-2 gap-3">
                  {BANKS.map(bank => (
                    <button key={bank.id} onClick={() => setSelectedBank(bank.id)}
                      className={`flex items-center gap-3 p-3 rounded-xl border-2 text-left transition-all ${
                        selectedBank === bank.id ? 'border-indigo-500 bg-indigo-50' : 'border-slate-100 hover:border-slate-200'
                      }`}>
                      <span className="text-xl">{bank.logo}</span>
                      <span className="text-xs font-bold text-slate-700 leading-tight">{bank.name}</span>
                    </button>
                  ))}
                </div>
                {selectedBank && (
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs font-bold text-amber-700 flex items-center gap-2">
                    🔒 You will be redirected to {BANKS.find(b => b.id === selectedBank)?.name} secure portal
                  </div>
                )}
              </div>
            )}

            {/* WALLET */}
            {method === 'wallet' && (
              <div className="space-y-4">
                <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest">Select Wallet</h4>
                <div className="grid grid-cols-2 gap-3">
                  {WALLETS.map(w => (
                    <button key={w.id} onClick={() => setSelectedWallet(w.id)}
                      className={`p-3 rounded-xl border-2 font-bold text-sm transition-all ${
                        selectedWallet === w.id ? 'border-indigo-500 bg-indigo-50 text-indigo-700' : 'border-slate-100 hover:border-slate-200 text-slate-700'
                      }`}>
                      {w.name}
                    </button>
                  ))}
                </div>
                {selectedWallet && (
                  <div>
                    <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-1.5">Registered Mobile Number</label>
                    <input value={walletMobile} maxLength={10} onChange={e => setWalletMobile(e.target.value.replace(/\D/g, '').slice(0, 10))} placeholder="10-digit mobile number"
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold focus:ring-2 focus:ring-indigo-500 outline-none" />
                  </div>
                )}
              </div>
            )}

            {/* Amount display */}
            <div className="flex justify-between items-center bg-slate-50 rounded-xl p-4 border border-slate-100">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Total Due</p>
                <p className="text-2xl font-extrabold text-slate-900 mt-0.5">₹{bill.balance.toFixed(2)}</p>
              </div>
              <Lock className="w-5 h-5 text-slate-300" />
            </div>

            <button onClick={handlePay} disabled={!canPay()}
              className="w-full bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white font-extrabold py-4 rounded-2xl flex items-center justify-center gap-2 shadow-xl shadow-indigo-600/30 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed">
              <Lock className="w-4 h-4" />
              Pay ₹{bill.balance.toFixed(2)} Securely
            </button>
          </div>
        )}

        {/* --- STEP: PROCESSING --- */}
        {step === 'processing' && (
          <div className="p-12 flex flex-col items-center justify-center gap-6">
            <div className="relative w-20 h-20">
              <div className="absolute inset-0 rounded-full border-4 border-indigo-100" />
              <div className="absolute inset-0 rounded-full border-4 border-t-indigo-600 animate-spin" />
              <RefreshCw className="w-8 h-8 text-indigo-400 absolute inset-0 m-auto animate-pulse" />
            </div>
            <div className="text-center">
              <h3 className="text-xl font-extrabold text-slate-900">Processing Payment</h3>
              <p className="text-slate-400 text-sm mt-1">Please do not close this window...</p>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
              <div className="h-full bg-indigo-600 rounded-full animate-payment-progress" style={{ animation: 'progressBar 2.2s linear forwards' }} />
            </div>
          </div>
        )}

        {/* --- STEP: SUCCESS --- */}
        {step === 'success' && (
          <div className="p-12 flex flex-col items-center justify-center gap-4 text-center">
            <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center animate-bounce-once">
              <CheckCircle2 className="w-10 h-10 text-emerald-600" />
            </div>
            <h3 className="text-2xl font-extrabold text-slate-900 mt-2">Payment Successful!</h3>
            <p className="text-slate-500 text-sm">₹{bill.balance.toFixed(2)} paid for <strong>{bill.description}</strong></p>
            <div className="bg-emerald-50 border border-emerald-100 rounded-2xl px-6 py-4 text-xs font-bold text-emerald-700 mt-2">
              ✓ Transaction ID: TXN{Date.now().toString().slice(-10)}
            </div>
          </div>
        )}

        {/* Footer trust bar */}
        {step !== 'processing' && step !== 'success' && (
          <div className="px-6 pb-5 flex items-center justify-center gap-3 text-[10px] text-slate-300 font-bold">
            <Lock className="w-3 h-3" /> SECURE · ENCRYPTED · PCI DSS CERTIFIED
          </div>
        )}
      </div>

      <style>{`
        @keyframes progressBar { from { width: 0% } to { width: 100% } }
        @keyframes fade-in { from { opacity: 0; transform: scale(0.96) } to { opacity: 1; transform: scale(1) } }
        .animate-fade-in { animation: fade-in 0.2s ease-out; }
        @keyframes bounce-once { 0%,100% { transform: scale(1) } 30% { transform: scale(1.15) } 60% { transform: scale(0.95) } }
        .animate-bounce-once { animation: bounce-once 0.6s ease-out; }
      `}</style>
    </div>
  );
}
