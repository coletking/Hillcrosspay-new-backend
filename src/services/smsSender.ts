import axios, { AxiosResponse } from 'axios';
import dotenv from 'dotenv';
import { config } from '../config/env';
import { PhoneUtils } from '../utils/phoneUtil';

dotenv.config();

interface SmsData {
  to: string;
  body: string;
  from?: string;
}

interface SmsResponse {
  id: string;
  type: string;
  from: string;
  to: string;
  body: string;
  encoding: string;
  protocolId: number;
  messageClass: number;
  numberOfParts: number;
  creditCost: number;
  submission: {
    date: string;
    requestId: string;
  };
  status: {
    id: string;
    type: string;
    subtype: string;
  };
}

// ✅ Factory function returning functional methods
export function createSmsService() {
  const tokenId = config.SMS_TOKEN_ID;
  const tokenSecret = config.SMS_TOKEN_SECRET;
  const apiUrl = config.SMS_API_URL;

  if (!tokenId || !tokenSecret) {
    throw new Error('SMS credentials are not configured');
  }

  const sendSms = async (
    to: string,
    message: string,
    countryCode: 'ZA' | 'NG' = 'ZA'
  ): Promise<{ success: boolean; data?: SmsResponse; error?: string }> => {
    try {
      // Validate and format phone number
      // if (!PhoneUtils.isValidMobileForCountry(to, countryCode)) {
      //   throw new Error(`Invalid ${countryCode} mobile number: ${to}`);
      // }

      const formattedPhone = PhoneUtils.formatForCountry(to, countryCode);
      const smsData: SmsData = {
        to: formattedPhone,
        body: message,
      };

      const authToken = Buffer.from(`${tokenId}:${tokenSecret}`).toString('base64');

      const response: AxiosResponse = await axios.post(apiUrl, smsData, {
        headers: {
          Authorization: `Basic ${authToken}`,
          'Content-Type': 'application/json',
          'Cache-Control': 'no-cache',
        },
        timeout: 30000,
      });

      return { success: true, data: response.data };
    } catch (error: any) {
      let errorMessage = 'Unknown error occurred';

      if (error.response) {
        errorMessage =
          error.response.data?.detail || error.response.statusText || 'API Error';
      } else if (error.request) {
        errorMessage = 'No response from SMS service';
      } else {
        errorMessage = error.message;
      }

      console.error('SMS sending failed:', {
        to,
        error: errorMessage,
        details: error.response?.data,
      });

      return { success: false, error: errorMessage };
    }
  };

  const sendVerificationCode = async (
    phoneNumber: string,
    code: string,
    countryCode: 'ZA' | 'NG' = 'ZA'
  ): Promise<{ success: boolean; error?: string }> => {
    const message = `Your verification code is: ${code}. This code will expire in 10 minutes. Do not share this code with anyone.`;
    const result = await sendSms(phoneNumber, message, countryCode);
    return { success: result.success, error: result.error };
  };

  return {
    sendSms,
    sendVerificationCode,
  };
}
