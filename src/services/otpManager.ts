import {OTPStore, OTPData} from '../types/auth';
import {analytics} from './analytics';

const OTP_EXPIRY_MS = 60000;
const MAX_ATTEMPTS = 3;

class OTPManager {
  private store: OTPStore = {};

  generateOTP(email: string): string {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    
    this.store[email] = {
      code,
      expiresAt: Date.now() + OTP_EXPIRY_MS,
      attempts: 0,
      maxAttempts: MAX_ATTEMPTS,
    };

    analytics.log('OTP_GENERATED', {email, expiresAt: this.store[email].expiresAt});
    return code;
  }

  validateOTP(email: string, inputCode: string): {success: boolean; message: string} {
    const otpData = this.store[email];

    if (!otpData) {
      analytics.log('OTP_VALIDATION_FAILURE', {email, reason: 'No OTP found'});
      return {success: false, message: 'No OTP found. Please request a new one.'};
    }

    if (Date.now() > otpData.expiresAt) {
      analytics.log('OTP_VALIDATION_FAILURE', {email, reason: 'OTP expired'});
      return {success: false, message: 'OTP has expired. Please request a new one.'};
    }

    if (otpData.attempts >= otpData.maxAttempts) {
      analytics.log('OTP_VALIDATION_FAILURE', {email, reason: 'Max attempts exceeded'});
      return {success: false, message: 'Maximum attempts exceeded. Please request a new OTP.'};
    }

    otpData.attempts++;

    if (otpData.code !== inputCode) {
      const remainingAttempts = otpData.maxAttempts - otpData.attempts;
      analytics.log('OTP_VALIDATION_FAILURE', {
        email,
        reason: 'Incorrect OTP',
        remainingAttempts,
      });
      return {
        success: false,
        message: `Incorrect OTP. ${remainingAttempts} attempt(s) remaining.`,
      };
    }

    analytics.log('OTP_VALIDATION_SUCCESS', {email});
    delete this.store[email];
    return {success: true, message: 'Login successful!'};
  }

  getOTPData(email: string): OTPData | undefined {
    return this.store[email];
  }

  getRemainingTime(email: string): number {
    const otpData = this.store[email];
    if (!otpData) return 0;
    
    const remaining = Math.max(0, otpData.expiresAt - Date.now());
    return Math.ceil(remaining / 1000);
  }
}

export const otpManager = new OTPManager();
