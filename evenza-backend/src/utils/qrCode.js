const QRCode = require('qrcode');
const crypto = require('crypto');

// Generate QR code for event registration
const generateQRCode = async (registrationData) => {
  try {
    // Create unique registration ID
    const registrationId = crypto.randomBytes(16).toString('hex');
    
    // Prepare data for QR code
    const qrData = {
      registrationId: registrationId,
      userId: registrationData.userId,
      eventId: registrationData.eventId,
      fullName: registrationData.fullName,
      email: registrationData.email,
      eventTitle: registrationData.eventTitle,
      eventDate: registrationData.eventDate,
      timestamp: new Date().toISOString()
    };

    // Generate QR code as data URL
    const qrCodeDataURL = await QRCode.toDataURL(JSON.stringify(qrData), {
      errorCorrectionLevel: 'M',
      type: 'image/png',
      quality: 0.92,
      margin: 1,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      },
      width: 256
    });

    return {
      qrCodeDataURL,
      registrationId,
      qrData
    };
  } catch (error) {
    console.error('Error generating QR code:', error);
    throw new Error('Failed to generate QR code');
  }
};

// Generate QR code as buffer (for file download)
const generateQRCodeBuffer = async (registrationData) => {
  try {
    const qrData = {
      registrationId: crypto.randomBytes(16).toString('hex'),
      userId: registrationData.userId,
      eventId: registrationData.eventId,
      fullName: registrationData.fullName,
      email: registrationData.email,
      eventTitle: registrationData.eventTitle,
      eventDate: registrationData.eventDate,
      timestamp: new Date().toISOString()
    };

    const qrCodeBuffer = await QRCode.toBuffer(JSON.stringify(qrData), {
      errorCorrectionLevel: 'M',
      type: 'png',
      quality: 0.92,
      margin: 1,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      },
      width: 256
    });

    return {
      qrCodeBuffer,
      registrationId: qrData.registrationId,
      qrData
    };
  } catch (error) {
    console.error('Error generating QR code buffer:', error);
    throw new Error('Failed to generate QR code buffer');
  }
};

// Verify QR code data
const verifyQRCode = (qrData) => {
  try {
    const data = JSON.parse(qrData);
    
    // Check if all required fields are present
    const requiredFields = ['registrationId', 'userId', 'eventId', 'fullName', 'email', 'eventTitle', 'eventDate'];
    const missingFields = requiredFields.filter(field => !data[field]);
    
    if (missingFields.length > 0) {
      return { valid: false, error: `Missing fields: ${missingFields.join(', ')}` };
    }

    // Check if timestamp is not too old (optional validation)
    const timestamp = new Date(data.timestamp);
    const now = new Date();
    const hoursDiff = (now - timestamp) / (1000 * 60 * 60);
    
    if (hoursDiff > 24 * 30) { // 30 days
      return { valid: false, error: 'QR code is too old' };
    }

    return { valid: true, data };
  } catch (error) {
    return { valid: false, error: 'Invalid QR code format' };
  }
};

module.exports = {
  generateQRCode,
  generateQRCodeBuffer,
  verifyQRCode
};
