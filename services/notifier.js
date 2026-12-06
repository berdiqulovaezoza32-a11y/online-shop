// services/notifier.js - monolitning xabarnoma servisiga REST mijozi
const NOTIFY_URL = process.env.NOTIFY_URL; // masalan: http://notification-service:4000

async function notifyOrder(payload) {
  if (!NOTIFY_URL) {
    console.log('[notifier] NOTIFY_URL berilmagan, buyurtma:', payload.orderId);
    return null;
  }
  try {
    const res = await fetch(`${NOTIFY_URL}/api/notifications`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.NOTIFY_API_KEY || ''
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(3000)   // 3 soniyalik timeout
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return await res.json();
  } catch (err) {
    // Servis ishlamasa ham buyurtma jarayoni to‘xtamaydi
    console.error('[notifier] xabarnoma yuborilmadi:', err.message);
    return null;
  }
}

module.exports = { notifyOrder };
