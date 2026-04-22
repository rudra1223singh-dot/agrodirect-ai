/**
 * QR Code Generator
 * Generates QR codes for product traceability (farm-to-table).
 */

const QRCode = require('qrcode');

/**
 * Generate a QR code data URL for product traceability.
 * Encodes product ID, farmer ID, and harvest date.
 */
const generateProductQR = async (productId, farmerId, harvestDate) => {
  const traceData = JSON.stringify({
    platform: 'AgroDirect AI',
    productId,
    farmerId,
    harvestDate: harvestDate || new Date().toISOString(),
    verifyUrl: `https://agrodirect.ai/verify/${productId}`,
    timestamp: new Date().toISOString(),
  });

  try {
    const qrDataUrl = await QRCode.toDataURL(traceData, {
      width: 300,
      margin: 2,
      color: {
        dark: '#059669',  // Brand emerald
        light: '#FFFFFF',
      },
    });
    return qrDataUrl;
  } catch (error) {
    console.error('QR generation error:', error);
    return null;
  }
};

module.exports = { generateProductQR };
