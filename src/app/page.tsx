"use client";
import React, { useMemo, useState } from "react";
import { WalletProvider, useWallet } from "@demox-labs/aleo-wallet-adapter-react";
import { WalletModalProvider, WalletMultiButton } from "@demox-labs/aleo-wallet-adapter-reactui";
import { LeoWalletAdapter } from "@demox-labs/aleo-wallet-adapter-leo";
import { WalletAdapterNetwork, Transaction, LeoTransactionExecutor } from "@demox-labs/aleo-wallet-adapter-base";

import "@demox-labs/aleo-wallet-adapter-reactui/styles.css";

function PayrollForm() {
  const { publicKey, requestTransaction } = useWallet();
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("");
  const [status, setStatus] = useState("");

  const handleSend = async () => {
    if (!publicKey) return alert("Please connect your wallet first!");
    if (!recipient || !amount) return alert("Fill in recipient and amount!");

    try {
      setStatus("Generating Proof...");
      
      // Nama program lu di Aleo
      const programName = "private_payroll.aleo";
      
      const aleoTransaction = Transaction.create(
        publicKey,
        WalletAdapterNetwork.TestnetBeta,
        programName,
        "pay_employee",
        [recipient, amount + "u64"],
        "0.1" // Fee (adjust as needed)
      );

      if (requestTransaction) {
        const txId = await requestTransaction(aleoTransaction);
        setStatus("Transaction Sent! ID: " + txId);
        console.log("Transaction ID:", txId);
      }
    } catch (error) {
      console.error(error);
      setStatus("Error: " + (error as any).message);
    }
  };

  return (
    <div className="w-full max-w-md bg-slate-900/40 border border-slate-800 p-8 rounded-3xl shadow-2xl backdrop-blur-sm">
      <div className="space-y-6">
        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase mb-2">Recipient Address</label>
          <input type="text" value={recipient} onChange={(e) => setRecipient(e.target.value)} placeholder="aleo1..." className="w-full bg-slate-950 border border-slate-800 p-3 rounded-xl focus:ring-2 focus:ring-blue-600 outline-none text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase mb-2">Amount (Credits)</label>
          <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="5000" className="w-full bg-slate-950 border border-slate-800 p-3 rounded-xl focus:ring-2 focus:ring-blue-600 outline-none text-sm" />
        </div>

        <button onClick={handleSend} className="w-full bg-white text-black font-bold py-4 rounded-xl hover:bg-blue-600 hover:text-white transition-all transform active:scale-[0.98]">
          Send Private Salary
        </button>
        
        {status && <p className="text-center text-xs text-blue-400 mt-4 animate-pulse">{status}</p>}
      </div>
    </div>
  );
}

export default function Home() {
  const wallets = useMemo(() => [new LeoWalletAdapter({ network: WalletAdapterNetwork.TestnetBeta })], []);

  return (
    <WalletProvider wallets={wallets} autoConnect>
      <WalletModalProvider>
        <div className="min-h-screen bg-[#060b18] text-white font-sans">
          <nav className="border-b border-slate-800 p-4 flex justify-between items-center bg-[#060b18]/80 backdrop-blur-md sticky top-0 z-50">
            <div className="flex items-center gap-2 font-bold text-xl"><span className="bg-blue-600 p-1.5 rounded-lg text-sm">🛡️</span> Private Payroll</div>
            <WalletMultiButton />
          </nav>
          <main className="max-w-4xl mx-auto px-6 py-16 flex flex-col items-center">
            <h1 className="text-5xl font-extrabold mb-4 bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">Privacy is Not a Luxury</h1>
            <p className="text-slate-400 text-lg mb-12 text-center max-w-xl">Disburse salaries privately using Aleo ZKP.</p>
            <PayrollForm />
          </main>
        </div>
      </WalletModalProvider>
    </WalletProvider>
  );
}
