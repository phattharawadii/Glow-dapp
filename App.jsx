/* ======================= App.jsx ======================= */
import { useState, useMemo } from "react";
import { Connection, PublicKey, Transaction } from "@solana/web3.js";
import { setAuthority, AuthorityType, TOKEN_PROGRAM_ID } from "@solana/spl-token";
import {
  ConnectionProvider,
  WalletProvider,
  useWallet,
} from "@solana/wallet-adapter-react";
import { GlowWalletAdapter } from "@solana/wallet-adapter-glow";
import {
  WalletModalProvider,
  WalletMultiButton,
} from "@solana/wallet-adapter-react-ui";
import "@solana/wallet-adapter-react-ui/styles.css";

function SetAuthorityForm() {
  const wallet = useWallet();
  const [tokenAccount, setTokenAccount] = useState("");
  const [newOwner, setNewOwner] = useState("");

  const connection = useMemo(
    () => new Connection("https://api.mainnet-beta.solana.com", "confirmed"),
    []
  );

  const handleSubmit = async () => {
    if (!wallet.publicKey || !wallet.signTransaction) {
      alert("⚠️ กรุณาเชื่อม Glow Wallet ก่อน");
      return;
    }

    try {
      const tokenAcc = new PublicKey(tokenAccount);
      const newOwnerPk = new PublicKey(newOwner);

      const ix = setAuthority(
        tokenAcc,
        wallet.publicKey,
        AuthorityType.AccountOwner,
        newOwnerPk,
        [],
        TOKEN_PROGRAM_ID
      );

      const tx = new Transaction().add(ix);
      tx.feePayer = wallet.publicKey;
      tx.recentBlockhash = (await connection.getLatestBlockhash()).blockhash;

      const signed = await wallet.signTransaction(tx);
      const sig = await connection.sendRawTransaction(signed.serialize());
      alert(`✅ ส่งธุรกรรมสำเร็จ!\nSignature: ${sig}`);
    } catch (err) {
      console.error(err);
      alert("❌ เกิดข้อผิดพลาด: " + (err?.message || err));
    }
  };

  return (
    <div style={{ padding: 20, fontFamily: "sans-serif", maxWidth: 600, margin: "auto" }}>
      <h2>🔐 เปลี่ยนเจ้าของบัญชี SPL Token (Mainnet)</h2>
      <p style={{fontSize:14, color:'#666'}}>
        เชื่อมต่อด้วย Glow Wallet — โปรดระวัง การทำงานบนเครือข่าย mainnet จะใช้ SOL จริง
      </p>
      <WalletMultiButton />
      <div style={{ marginTop: 20 }}>
        <input
          placeholder="📦 Token Account Address"
          value={tokenAccount}
          onChange={(e) => setTokenAccount(e.target.value)}
          style={{
            width: "100%",
            marginBottom: 10,
            padding: 10,
            borderRadius: 8,
            border: "1px solid #ccc",
          }}
        />
        <input
          placeholder="👤 New Owner Public Key"
          value={newOwner}
          onChange={(e) => setNewOwner(e.target.value)}
          style={{
            width: "100%",
            marginBottom: 10,
            padding: 10,
            borderRadius: 8,
            border: "1px solid #ccc",
          }}
        />
        <button
          onClick={handleSubmit}
          disabled={!wallet.connected}
          style={{
            width: "100%",
            padding: 12,
            borderRadius: 8,
            border: "none",
            backgroundColor: wallet.connected ? "#0084ff" : "#ccc",
            color: "white",
            cursor: wallet.connected ? "pointer" : "not-allowed",
          }}
        >
          🔄 เปลี่ยนเจ้าของ
        </button>
      </div>
    </div>
  );
}

export default function App() {
  const wallets = useMemo(() => [new GlowWalletAdapter()], []);
  return (
    <ConnectionProvider endpoint="https://api.mainnet-beta.solana.com">
      <WalletProvider wallets={wallets} autoConnect>
        <WalletModalProvider>
          <SetAuthorityForm />
        </WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
}

/* ======================= main.jsx ======================= */
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

/* ======================= index.html ======================= */
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Glow DApp</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>

/* ======================= package.json ======================= */
{
  "name": "glow-dapp",
  "version": "1.0.0",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "@solana/spl-token": "^0.3.5",
    "@solana/wallet-adapter-base": "^0.9.18",
    "@solana/wallet-adapter-glow": "^0.9.4",
    "@solana/wallet-adapter-react": "^0.18.11",
    "@solana/wallet-adapter-react-ui": "^0.18.11",
    "@solana/web3.js": "^1.91.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.3.0",
    "vite": "^5.2.0"
  }
}

/* ======================= vite.config.js ======================= */
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173
  }
});

/* ======================= README.md ======================= */
# Glow DApp

ตัวอย่าง DApp เชื่อมกับ **Glow Wallet** บน Solana Mainnet-Beta  
สามารถเปลี่ยนเจ้าของบัญชี SPL Token ได้

## วิธีใช้งาน

1. คลิก **Code → Open with GitHub Web Editor**  
2. วางไฟล์ `App.jsx`, `main.jsx`, `index.html` และไฟล์เหล่านี้ลงในโฟลเดอร์ `src` / `public` ตามตัวอย่าง  
3. เปิดเทอร์มินัลใน Web Editor:
```bash
npm install
npm run dev
