const MPESA_API_URL = process.env.MPESA_ENV === 'production' ? 'https://api.safaricom.co.ke' : 'https://sandbox.safaricom.co.ke';

export async function initiateSTKPush(phoneNumber, amount, accountReference, transactionDesc) {
  // This is a mock for now – replace with actual M-Pesa API after you get credentials
  console.log(`M-Pesa payment initiated: ${phoneNumber}, ${amount}, ${accountReference}`);
  // Simulate successful response
  return { ResponseCode: '0', CheckoutRequestID: 'ws_CO_04052025123456789', MerchantRequestID: '12345' };
}