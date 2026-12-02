import React, { useState, useEffect } from 'react';
import {
  Wallet,
  ArrowUpRight,
  Lock,
  Building2,
  Plus,
  X,
  CheckCircle2
} from 'lucide-react';
import { useAuth } from '../../../../contexts/AuthContext';
import {
  getUserWallet,
  getBankAccounts,
  addBankAccount,
  requestWithdrawal,
  getEscrowTransactions
} from '../../../../services/supabaseService';

const NIGERIAN_BANKS = [
  { code: '058', name: 'Guaranty Trust Bank (GTBank)' },
  { code: '044', name: 'Access Bank' },
  { code: '057', name: 'Zenith Bank' },
  { code: '011', name: 'First Bank of Nigeria' },
  { code: '039', name: 'Stanbic IBTC Bank' },
  { code: '101', name: 'Providus Bank' },
  { code: '50211', name: 'Kuda Bank' },
  { code: '033', name: 'United Bank for Africa (UBA)' }
];

export default function LandlordWalletPage() {
  const { user, profile } = useAuth();

  const [walletId, setWalletId] = useState(null);
  const [availableBalance, setAvailableBalance] = useState(0);
  const [escrowLocked, setEscrowLocked] = useState(0);
  const [totalWithdrawn, setTotalWithdrawn] = useState(0);
  const [bankAccounts, setBankAccounts] = useState([]);
  const [escrowItems, setEscrowItems] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  const [isWithdrawOpen, setIsWithdrawOpen] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [selectedBankId, setSelectedBankId] = useState('');
  const [withdrawMsg, setWithdrawMsg] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const [isAddBankOpen, setIsAddBankOpen] = useState(false);
  const [bankCode, setBankCode] = useState(NIGERIAN_BANKS[0].code);
  const [accountNumber, setAccountNumber] = useState('');
  const [accountName, setAccountName] = useState('');

  useEffect(() => {
    if (!user?.id) {
      setLoading(false);
      return;
    }

    Promise.all([
      getUserWallet(user.id),
      getBankAccounts(user.id),
      getEscrowTransactions(user.id)
    ])
      .then(([wallet, accounts, escrows]) => {
        if (wallet) {
          setWalletId(wallet.id);
          setAvailableBalance(Number(wallet.available_balance || 0));
          setEscrowLocked(Number(wallet.escrow_locked_balance || 0));
          setTotalWithdrawn(Number(wallet.total_withdrawn || 0));
        }
        const accts = accounts || [];
        setBankAccounts(accts);
        if (accts.length > 0) setSelectedBankId(accts[0].id);
        setEscrowItems(escrows || []);
      })
      .finally(() => setLoading(false));
  }, [user]);

  const formatNGN = (val) =>
    `₦${Number(val || 0).toLocaleString('en-NG', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;

  const handleAddBank = async (e) => {
    e.preventDefault();
    if (accountNumber.trim().length !== 10) return;

    const bankObj = NIGERIAN_BANKS.find((b) => b.code === bankCode) || NIGERIAN_BANKS[0];
    const resolvedName =
      accountName.trim() ||
      (user?.user_metadata?.full_name || profile?.full_name || 'Account Holder').toUpperCase();

    const res = user?.id
      ? await addBankAccount({
          userId: user.id,
          bankName: bankObj.name,
          bankCode: bankObj.code,
          accountNumber: accountNumber.trim(),
          accountName: resolvedName,
          isDefault: bankAccounts.length === 0
        })
      : { success: false };

    const newAcct = res.success
      ? res.data
      : {
          id: `bank-${Date.now()}`,
          bank_name: bankObj.name,
          account_number: accountNumber.trim(),
          account_name: resolvedName
        };

    const next = [newAcct, ...bankAccounts];
    setBankAccounts(next);
    setSelectedBankId(newAcct.id);
    setAccountNumber('');
    setAccountName('');
    setIsAddBankOpen(false);
  };

  const handleWithdraw = async (e) => {
    e.preventDefault();
    const amountNum = parseFloat(withdrawAmount);
    if (isNaN(amountNum) || amountNum <= 0 || amountNum > availableBalance) return;

    setIsProcessing(true);
    const bank = bankAccounts.find((b) => b.id === selectedBankId) || bankAccounts[0];

    if (user?.id && walletId && bank?.id) {
      await requestWithdrawal(user.id, walletId, bank.id, amountNum, 'NGN');
    }

    setAvailableBalance((prev) => prev - amountNum);
    setTotalWithdrawn((prev) => prev + amountNum);
    setTransactions((prev) => [
      {
        id: `TXN-${Date.now().toString().slice(-6)}`,
        title: `Payout to ${bank?.bank_name || 'Bank Account'} (${bank?.account_number || ''})`,
        date: 'Just now',
        amount: amountNum,
        status: 'Processing'
      },
      ...prev
    ]);
    setWithdrawMsg(`Withdrawal of ${formatNGN(amountNum)} submitted.`);
    setWithdrawAmount('');
    setIsProcessing(false);
    setTimeout(() => {
      setIsWithdrawOpen(false);
      setWithdrawMsg('');
    }, 2000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-[#122525] tracking-tight">Wallet &amp; payouts</h2>
          <p className="text-sm text-neutral-600 mt-0.5">
            Track available Naira balance, active escrow holds, and linked bank accounts.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setIsAddBankOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-neutral-200 hover:border-[#122525] bg-white text-[#122525] text-xs font-semibold transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add bank</span>
          </button>
          <button
            type="button"
            onClick={() => setIsWithdrawOpen(true)}
            disabled={availableBalance <= 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#018F8B] hover:bg-[#017774] text-white text-xs font-semibold transition-colors disabled:opacity-50"
          >
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>Withdraw</span>
          </button>
        </div>
      </div>

      {/* Balance Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#122525] text-white p-5 rounded-xl space-y-2">
          <div className="flex items-center justify-between text-xs text-white/70">
            <span>Available balance</span>
            <Wallet className="w-4 h-4 text-[#CC9955]" />
          </div>
          <div className="text-2xl font-bold">{formatNGN(availableBalance)}</div>
          <p className="text-xs text-white/60">Ready for NUBAN payout</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-neutral-200 space-y-2">
          <div className="flex items-center justify-between text-xs text-neutral-500">
            <span>Held in escrow</span>
            <Lock className="w-4 h-4 text-[#018F8B]" />
          </div>
          <div className="text-2xl font-bold text-[#122525]">{formatNGN(escrowLocked)}</div>
          <p className="text-xs text-neutral-500">Releases 24h after check-in</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-neutral-200 space-y-2">
          <div className="flex items-center justify-between text-xs text-neutral-500">
            <span>Total withdrawn</span>
            <Building2 className="w-4 h-4 text-neutral-400" />
          </div>
          <div className="text-2xl font-bold text-[#122525]">{formatNGN(totalWithdrawn)}</div>
          <p className="text-xs text-neutral-500">Lifetime bank payouts</p>
        </div>
      </div>

      {/* Linked Bank Accounts */}
      <div className="bg-white rounded-xl border border-neutral-200 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-base text-[#122525]">Linked bank accounts</h3>
          <button
            type="button"
            onClick={() => setIsAddBankOpen(true)}
            className="text-xs font-semibold text-[#018F8B] hover:text-[#017774]"
          >
            + Add account
          </button>
        </div>

        {loading ? (
          <p className="text-xs text-neutral-500">Loading bank accounts...</p>
        ) : bankAccounts.length === 0 ? (
          <p className="text-sm text-neutral-500 py-4">
            No bank account linked yet. Add a Nigerian NUBAN account to receive payouts.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {bankAccounts.map((b) => (
              <div
                key={b.id}
                className="p-3.5 rounded-lg border border-neutral-200 bg-neutral-50/70 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="font-semibold text-sm text-[#122525] truncate">
                    {b.bank_name || b.bankName}
                  </div>
                  <div className="text-xs text-neutral-500 font-mono">
                    {b.account_number || b.accountNumber} · {b.account_name || b.accountName}
                  </div>
                </div>
                <span className="text-xs font-medium text-[#018F8B] shrink-0">Active</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Escrow Pipeline & Payout History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-neutral-200 p-5 space-y-4">
          <h3 className="font-semibold text-base text-[#122525]">Active escrow holds</h3>
          {escrowItems.length === 0 ? (
            <p className="text-sm text-neutral-500 py-6 text-center">No active escrow holds.</p>
          ) : (
            <div className="divide-y divide-neutral-100">
              {escrowItems.map((e) => (
                <div key={e.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <div className="font-semibold text-sm text-[#122525] truncate">{e.property}</div>
                    <div className="text-neutral-500">{e.depositedDate}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-bold text-sm text-[#122525]">{formatNGN(e.amount)}</div>
                    <div className="text-[#018F8B] capitalize">{e.status}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-neutral-200 p-5 space-y-4">
          <h3 className="font-semibold text-base text-[#122525]">Payout history</h3>
          {transactions.length === 0 ? (
            <p className="text-sm text-neutral-500 py-6 text-center">No payouts recorded yet.</p>
          ) : (
            <div className="divide-y divide-neutral-100">
              {transactions.map((t) => (
                <div key={t.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <div className="font-semibold text-sm text-[#122525] truncate">{t.title}</div>
                    <div className="text-neutral-500">{t.date}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-bold text-sm text-[#122525]">{formatNGN(t.amount)}</div>
                    <div className="text-neutral-500">{t.status}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Add Bank Modal */}
      {isAddBankOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50 backdrop-blur-xs">
          <form
            onSubmit={handleAddBank}
            className="bg-white rounded-t-2xl sm:rounded-2xl p-5 sm:p-6 max-w-md w-full border border-neutral-200 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
              <h3 className="font-bold text-base text-[#122525]">Add Nigerian bank account</h3>
              <button
                type="button"
                onClick={() => setIsAddBankOpen(false)}
                className="p-1.5 rounded-lg hover:bg-neutral-100 text-neutral-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-neutral-700 block mb-1">Bank</label>
                <select
                  value={bankCode}
                  onChange={(e) => setBankCode(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-neutral-200 bg-neutral-50 text-sm outline-none focus:border-[#018F8B]"
                >
                  {NIGERIAN_BANKS.map((b) => (
                    <option key={b.code} value={b.code}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-neutral-700 block mb-1">
                  10-digit NUBAN account number
                </label>
                <input
                  type="text"
                  required
                  maxLength={10}
                  pattern="[0-9]{10}"
                  placeholder="0123456789"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value.replace(/\D/g, ''))}
                  className="w-full h-10 px-3 rounded-lg border border-neutral-200 bg-neutral-50 text-sm outline-none focus:bg-white focus:border-[#018F8B]"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-neutral-700 block mb-1">
                  Account name
                </label>
                <input
                  type="text"
                  required
                  placeholder="Name on bank account"
                  value={accountName}
                  onChange={(e) => setAccountName(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-neutral-200 bg-neutral-50 text-sm outline-none focus:bg-white focus:border-[#018F8B]"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsAddBankOpen(false)}
                className="px-4 py-2 rounded-lg border border-neutral-200 text-xs font-semibold text-neutral-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-[#122525] text-white text-xs font-semibold"
              >
                Save account
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Withdraw Modal */}
      {isWithdrawOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50 backdrop-blur-xs">
          <form
            onSubmit={handleWithdraw}
            className="bg-white rounded-t-2xl sm:rounded-2xl p-5 sm:p-6 max-w-md w-full border border-neutral-200 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
              <h3 className="font-bold text-base text-[#122525]">Withdraw funds</h3>
              <button
                type="button"
                onClick={() => setIsWithdrawOpen(false)}
                className="p-1.5 rounded-lg hover:bg-neutral-100 text-neutral-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {withdrawMsg ? (
              <div className="p-4 rounded-xl bg-[#018F8B]/10 text-[#122525] flex items-center gap-2 text-sm font-medium">
                <CheckCircle2 className="w-4 h-4 text-[#018F8B] shrink-0" />
                <span>{withdrawMsg}</span>
              </div>
            ) : (
              <>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-semibold text-neutral-700 block mb-1">
                      Amount (NGN) — Available: {formatNGN(availableBalance)}
                    </label>
                    <input
                      type="number"
                      required
                      min="100"
                      max={availableBalance}
                      placeholder="e.g. 50000"
                      value={withdrawAmount}
                      onChange={(e) => setWithdrawAmount(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-neutral-200 bg-neutral-50 text-sm outline-none focus:bg-white focus:border-[#018F8B]"
                    />
                  </div>
                  {bankAccounts.length > 0 && (
                    <div>
                      <label className="text-xs font-semibold text-neutral-700 block mb-1">
                        Destination bank
                      </label>
                      <select
                        value={selectedBankId}
                        onChange={(e) => setSelectedBankId(e.target.value)}
                        className="w-full h-10 px-3 rounded-lg border border-neutral-200 bg-neutral-50 text-sm outline-none focus:border-[#018F8B]"
                      >
                        {bankAccounts.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.bank_name || b.bankName} ({b.account_number || b.accountNumber})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsWithdrawOpen(false)}
                    className="px-4 py-2 rounded-lg border border-neutral-200 text-xs font-semibold text-neutral-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isProcessing}
                    className="px-5 py-2 rounded-lg bg-[#018F8B] hover:bg-[#017774] text-white text-xs font-semibold disabled:opacity-60"
                  >
                    {isProcessing ? 'Processing...' : 'Confirm payout'}
                  </button>
                </div>
              </>
            )}
          </form>
        </div>
      )}
    </div>
  );
}
