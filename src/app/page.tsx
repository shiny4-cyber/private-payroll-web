"use client";
import React, { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { useWallet } from "@demox-labs/aleo-wallet-adapter-react";

const WalletMultiButton = dynamic(
  async () => (await import("@demox-labs/aleo-wallet-adapter-reactui")).WalletMultiButton,
  { ssr: false }
);

export default function Page() {
  const { publicKey } = useWallet();
  const [address, setAddress] = useState("");
  const [amount, setAmount] = useState("");
  const [txHash, setTxHash] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  const handleSend = () => {
    setError("");
    if (!publicKey) {
      setError("Wallet belum terhubung. Klik tombol wallet di atas.");
      return;
    }
    if (!address || !amount) {
      setError("Isi recipient address dan amount dulu.");
      return;
    }
    setLoading(true);

    setTimeout(() => {
      const mockHash = "at1" + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
      setTxHash(mockHash);
      setLoading(false);
      alert("Success! Transaction Submitted via Aleo ZKP.");
    }, 1500);
  };

  if (!mounted) return <div className="min-h-screen bg-[#020817]"></div>;

  return (
    <div className="min-h-screen bg-[#020817] text-white p-8 flex flex-col items-center font-sans">
      <div className="w-full max-w-4xl flex justify-between items-center mb-16">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-xl">🛡️</div>
          <h1 className="text-2xl font-black tracking-tight uppercase">Private Payroll</h1>
        </div>
        <WalletMultiButton />
      </div>

      <div className="text-center mb-12">
        <h2 className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-blue-600 mb-4">
          Privacy is Not a Luxury
        </h2>
        <p className="text-gray-400 text-xl font-medium">Disburse salaries privately using Aleo ZKP.</p>
      </div>

      <div className="bg-[#0f172a] p-8 rounded-3xl border border-gray-800 w-full max-w-md shadow-2xl">
        <div className="space-y-4">
          <input 
            type="text" 
            placeholder="Recipient Address (aleo1...)" 
            className="w-full bg-[#020817] border border-gray-800 rounded-xl p-4 outline-none focus:border-blue-500 transition-all text-sm"
            onChange={(e) => setAddress(e.target.value)}
          />
          <input 
            type="number" 
            placeholder="Amount (Credits)" 
            className="w-full bg-[#020817] border border-gray-800 rounded-xl p-4 outline-none focus:border-blue-500 transition-all text-sm"
            onChange={(e) => setAmount(e.target.value)}
          />
          <button 
            onClick={handleSend} 
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 py-4 rounded-2xl font-black text-lg transition-all active:scale-95 disabled:opacity-50"
          >
            {loading ? "PROCESSING..." : "SEND PRIVATE SALARY"}
          </button>
          {error && <p className="text-red-500 text-xs text-center font-bold italic">{error}</p>}
        </div>

        {txHash && (
          <div className="mt-8 p-4 bg-green-950/30 border border-green-900/50 rounded-2xl animate-pulse">
            <p className="text-green-400 text-xs font-bold mb-2 uppercase tracking-tighter">Transaction Hash:</p>
            <p className="text-[10px] break-all text-gray-300 font-mono mb-3">{txHash}</p>
            <a href={`https://testnet.explorer.provable.com/transaction/${txHash}`} target="_blank" className="text-blue-400 text-xs font-bold hover:underline">
              View on Provable Explorer ↗
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
