// File: api/update-data.js
import { kv } from '@vercel/kv';
import { ethers } from 'ethers';
import SHA256 from 'crypto-js/sha256.js';

// --- Contract details from Vercel Environment Variables ---
const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS;
const CONTRACT_ABI = JSON.parse(process.env.CONTRACT_ABI || '[]'); // ABI is a JSON string
const SEPOLIA_RPC_URL = process.env.SEPOLIA_RPC_URL;
const WALLET_PRIVATE_KEY = process.env.WALLET_PRIVATE_KEY;

// Initialize blockchain connection
const provider = new ethers.JsonRpcProvider(SEPOLIA_RPC_URL);
const wallet = new ethers.Wallet(WALLET_PRIVATE_KEY, provider);
const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, wallet);

export default async function handler(request, response) {
  if (request.method !== 'POST') {
    return response.status(405).json({ message: 'Method Not Allowed' });
  }

  try {
    const fullDashboardState = request.body;
    if (!fullDashboardState || !fullDashboardState.stats) {
      return response.status(400).json({ message: 'Invalid data structure.' });
    }

    // 1. Calculate a hash of the incoming data payload
    const dataString = JSON.stringify(fullDashboardState);
    const dataHash = SHA256(dataString).toString();

    // 2. Send the hash to the smart contract on the Sepolia network
    console.log(`Submitting hash ${dataHash} to the blockchain...`);
    const tx = await contract.updateDataHash(dataHash);
    const txHash = tx.hash;
    console.log(`Transaction submitted with hash: ${txHash}`);

    // 3. Add the blockchain transaction hash to the latest transaction record for proof
    if (fullDashboardState.transactions && fullDashboardState.transactions.length > 0) {
      // Sort to ensure the most recent transaction gets the hash
      fullDashboardState.transactions.sort((a, b) => new Date(`${b.date} ${b.time}`) - new Date(`${a.date} ${a.time}`));
      fullDashboardState.transactions[0].txHash = txHash;
    }

    // 4. Store the entire, enriched data object in Vercel KV
    await kv.set('dashboard_state', fullDashboardState);

    return response.status(200).json({ success: true, message: 'State updated and hash stored on-chain.', transactionHash: txHash });

  } catch (error) {
    console.error("Error processing request:", error);
    return response.status(500).json({ error: 'Internal Server Error', details: error.message });
  }
}