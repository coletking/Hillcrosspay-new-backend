import { Request, Response } from 'express';
import { ResponseFormatter } from '../../type/response';
import { addTransactionPinValidation, registerValidation, verifyEmailValidation, verifyPhoneValidation } from './validator';
import { sendPhoneVerificationToUser, userAddTransactionPin, UserRegister, verifyEmail, verifyUserPhone } from './service';



export const register = async (req: Request, res: Response): Promise<Response> => {
  try {
    const { error, value } = registerValidation.validate(req.body);
    console.log("Validation result:", { error, value });
    if (error) {
      return ResponseFormatter.warning(res, error.details[0].message, null, 400);
    }

    const result = await UserRegister(value);

    if (!result.success) {
      return ResponseFormatter.error(res, result.error || 'Registration failed', 400);
    }

    return ResponseFormatter.success(
      res,
      'Registration successful. Please check your email for verification.',
      result.data,
      201
    );
  } catch (err: any) {
    console.error('Registration controller error:', err);
    return ResponseFormatter.error(res, 'Internal server error', 500, err.message);
  }
};

export const verifyUserEmail = async (req: Request, res: Response): Promise<Response> => {
  try {
    const { error, value } = verifyEmailValidation.validate(req.body);

    if (error) {
      return ResponseFormatter.warning(res, error.details[0].message, null, 400);
    }

    const result = await verifyEmail(value.token);
    
    if (!result.success) {
      return ResponseFormatter.error(res, result.error || 'Email verification failed', 400);
    }

    return ResponseFormatter.success(res, 'Email verified successfully');
  } catch (err: any) {
    console.error('Email verification controller error:', err);
    return ResponseFormatter.error(res, 'Internal server error', 500, err.message);
  }
};

export const sendPhoneVerification = async (req: Request, res: Response): Promise<Response> => {
  try {
    const { phoneNumber, countryCode = 'ZA' } = req.body;

    if (!phoneNumber) {
      return ResponseFormatter.warning(res, 'Phone number is required', null, 400);
    }

    const result = await sendPhoneVerificationToUser(phoneNumber, countryCode);

    if (!result.success) {
      return ResponseFormatter.error(res, result.error || 'Failed to send verification code', 400);
    }

    return ResponseFormatter.success(res, 'Verification code sent to your phone');
  } catch (err: any) {
    console.error('Send phone verification controller error:', err);
    return ResponseFormatter.error(res, 'Internal server error', 500, err.message);
  }
};

export const verifyPhoneNumber = async (req: Request, res: Response): Promise<Response> => {
  try {
    const { error, value } = verifyPhoneValidation.validate(req.body);

    if (error) {
      return ResponseFormatter.warning(res, error.details[0].message, null, 400);
    }

    const result = await verifyUserPhone(value.phoneNumber, value.code);

    if (!result.success) {
      return ResponseFormatter.error(res, result.error || 'Phone verification failed', 400);
    }

    return ResponseFormatter.success(res, 'Phone number verified successfully');
  } catch (err: any) {
    console.error('Phone verification controller error:', err);
    return ResponseFormatter.error(res, 'Internal server error', 500, err.message);
  }
};

export const addTransactionPin = async (req: Request, res: Response): Promise<Response> => {
  try {
    const { error, value } = addTransactionPinValidation.validate(req.body);

    if (error) {
      return ResponseFormatter.warning(res, error.details[0].message, null, 400);
    }

    const userId = (req as any).user?.userId;
    if (!userId) {
      return ResponseFormatter.error(res, 'Unauthorized', 401);
    }

    const result = await userAddTransactionPin(userId, value.pin);

    if (!result.success) {
      return ResponseFormatter.error(res, result.error || 'Failed to create PIN', 400);
    }

    return ResponseFormatter.success(res, 'Transaction PIN created successfully');
  } catch (err: any) {
    console.error('Add transaction PIN controller error:', err);
    return ResponseFormatter.error(res, 'Internal server error', 500, err.message);
  }
};
