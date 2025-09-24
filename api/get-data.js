// File: api/get-data.js
import { kv } from '@vercel/kv';

// --- Polished Dummy Data for the first load ---
const dummyData = {
  stats: {
    totalItems: 164,
    issued: 78,
    available: 86,
    maintenanceDue: 4
  },
  inventory: [
    { name: "Security Badge", category: "Accessories", id: "INV-1001", added: "2025-08-10 09:30", quantity: 50 },
    { name: "Biometric Scanner", category: "Device", id: "INV-1002", added: "2025-08-15 14:00", quantity: 15 },
    { name: "Secure Wallet", category: "Storage", id: "INV-1003", added: "2025-08-21 11:10", quantity: 25 },
    { name: "Access Card", category: "Credentials", id: "INV-1004", added: "2025-09-02 13:45", quantity: 60 },
    { name: "Encrypted USB", category: "Device", id: "INV-1005", added: "2025-09-15 16:20", quantity: 14 }
  ],
  transactions: [
    { date: "2025-09-23", time: "15:10", character: "Aryan P.", item: "Access Card", quantity: -5, characterId: 2 },
    { date: "2025-09-23", time: "11:45", character: "Sparsh J.", item: "Encrypted USB", quantity: 1, characterId: 1, txHash: "0xabcde...fffff" },
    { date: "2025-09-22", time: "09:20", character: "Aryan P.", item: "Security Badge", quantity: -10, characterId: 2 },
  ],
  maintenanceSchedule: [
    { name: "Biometric Scanner", id: "INV-1002", category: "Device", dueInDays: 7 },
    { name: "Secure Wallet", id: "INV-1003", category: "Storage", dueInDays: 25 },
    { name: "Access Card", id: "INV-1004", category: "Credentials", dueInDays: 45 },
    { name: "Security Badge", id: "INV-1001", category: "Accessories", dueInDays: 80 },
  ]
};
// -----------------------------------------

export default async function handler(request, response) {
  try {
    // Attempt to retrieve the live data from the database
    const liveDashboardState = await kv.get('dashboard_state');

    // If the database is empty (no Pi data received yet), serve the polished dummy data
    if (!liveDashboardState) {
      return response.status(200).json(dummyData);
    }

    // Otherwise, serve the live data from the Raspberry Pi
    return response.status(200).json(liveDashboardState);
  } catch (error) {
    console.error(error);
    // If there's an error, fallback to dummy data to keep the site looking good
    return response.status(500).json(dummyData);
  }
}