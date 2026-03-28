"use client";
import React, { useState } from "react";
import dynamic from "next/dynamic";
import { useWallet } from "@demox-labs/aleo-wallet-adapter-react";
import { Transaction, WalletAdapterNetwork } from "@demox-labs/aleo-wallet-adapter-base";

const WalletMultiButton = dynamic(
  () => import("@demox-labs/aleo-wallet-adapter-reactui").then((mod) => mod.WalletMultiButton),
  { ssr: false }
);

const PROGRAM_ID = "credits.aleo";
const FUNCTION_NAME = "transfer_private";
const NETWORK = WalletAdapterNetwork.TestnetBeta;

export default function Page() {
  const { requestTransaction, publicKey } = useWallet();
  const [address, setAddress] = useState("");
  const [amount, setAmount] = useState("");
  const [txHash, setTxHash] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSend = async () => {
    setError("");
    if (!publicKey) {
      setError("Wallet belum terhubung.");
      return;
    }
    if (!address || !amount) {
      setError("Isi recipient address dan amount.");
      return;
    }
    try {
      setLoading(true);
      const amountInMicrocredits = Math.floor(parseFloat(amount) * 1_000_000);
      const aleoTransaction = Transaction.createTransaction(
        publicKey,
        NETWORK,
        PROGRAM_ID,
        FUNCTION_NAME,
        [address, amountInMicrocredits.toString() + 'u64'],
        100_000
      );
      const txId = await requestTransaction(aleoTransaction);
      console.log("RAW txId:", txId, "length:", txId?.length);
      setTxHash(txId);
    } catch (err: any) {
      setError(err?.message || "Transaksi gagal.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020817] text-white p-8 flex flex-col items-center font-sans">
      <div className="w-full max-w-4xl flex justify-between items-center mb-16">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-xl">🛡️</div>
          <h1 className="text-2xl font-black tracking-tight">PRIVATE PAYROLL</h1>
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
        <div className="mb-6">
          <label className="block text-xs font-bold text-blue-400 mb-2 tracking-widest uppercase">Recipient Address</label>
          <input type="text" value={address} onChange={(e) => setAddress(e.target.value)}
            className="w-full bg-[#020817] border border-gray-800 rounded-xl p-4 focus:border-blue-500 outline-none"
            placeholder="aleo1..." />
        </div>
        <div className="mb-6">
          <label className="block text-xs font-bold text-blue-400 mb-2 tracking-widest uppercase">Amount (Credits)</label>
          <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)}
            className="w-full bg-[#020817] border border-gray-800 rounded-xl p-4 focus:border-blue-500 outline-none"
            placeholder="1.0" />
        </div>
        {error && <p className="text-red-400 text-sm mb-4">{error}</p>}
        <button onClick={handleSend} disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 py-4 rounded-2xl font-black text-lg shadow-lg transition-all active:scale-95">
          {loading ? "Mengirim..." : "SEND PRIVATE SALARY"}
        </button>
        {txHash && (
          <div className="mt-8 p-4 bg-green-950/30 border border-green-900/50 rounded-2xl">
            <p className="text-green-400 text-xs font-bold mb-2 uppercase">Transaction Hash:</p>
            <p className="text-gray-300 text-[10px] break-all mb-3 font-mono">{txHash}</p>
            <a href={`https://testnet.explorer.provable.com/transaction/${txHash}`} target="_blank"
              className="text-blue-400 text-xs font-bold hover:underline">
              View on Provable Explorer ↗
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
