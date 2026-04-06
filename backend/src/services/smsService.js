const axios = require('axios');

/**
 * Sends an SMS using Fast2SMS API
 * @param {string} to - Recipient phone number
 * @param {string} message - Message content
 */
async function sendSMS(to, message) {
  if (!process.env.FAST2SMS_API_KEY) {
    console.log('[Fast2SMS] SMS skipped (no API key):', to, message);
    return;
  }

  try {
    const response = await axios.post('https://www.fast2sms.com/dev/bulkV2', {
      message,
      language: 'english',
      route: 'q',
      numbers: to,
    }, {
      headers: {
        'authorization': process.env.FAST2SMS_API_KEY,
        'Content-Type': 'application/json'
      }
    });

    if (response.data.return) {
      console.log(`[Fast2SMS] SMS sent successfully to ${to}`);
      return response.data;
    } else {
      console.error(`[Fast2SMS] Failed to send SMS: ${response.data.message}`);
      throw new Error(response.data.message);
    }
  } catch (error) {
    console.error(`[Fast2SMS] Error sending SMS: ${error.message}`);
    throw error;
  }
}

module.exports = { sendSMS };
