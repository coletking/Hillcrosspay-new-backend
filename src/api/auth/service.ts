import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { Op, UUID } from "sequelize";
import { User, UserToken, Wallet } from "../../models";
import { createSmsService } from "../../services/smsSender";
import { sendVerificationEmail } from "../../services/emailSender";
 const smsService = createSmsService();
// ---------- Helpers ----------
const generateVerificationCode = (): string =>
  Math.floor(100000 + Math.random() * 900000).toString();

const generateAccessToken = (userId: string, role: string): string =>
  jwt.sign(
    { userId, role, type: "access" },
    process.env.JWT_ACCESS_SECRET || "access_secret",
    { expiresIn: "15m" }
  );

const generateRefreshToken = (userId: string): string =>
  jwt.sign(
    { userId, type: "refresh" },
    process.env.JWT_REFRESH_SECRET || "refresh_secret",
    { expiresIn: "7d" }
  );

// ---------- Services ----------
export const UserRegister = async (userData: {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  password: string;
  countryCode?: string;
}): Promise<{ success: boolean; data?: any; error?: string }> => {
  try {
    const { firstName, lastName, email, phoneNumber, password } = userData;

    const existingUser = await User.findOne({
      where: { [Op.or]: [{ email }, { phoneNumber }] },
    });

    if (existingUser) {
      return {
        success: false,
        error: "User with this email or phone number already exists",
      };
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const emailVerificationToken = crypto.randomBytes(32).toString("hex");
    const emailVerificationExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const user = await User.create({
      firstName,
      lastName,
      email,
      phoneNumber,
      password: hashedPassword,
      role: "user",
      isEmailVerified: false,
      isPhoneVerified: false,
      hasTransactionPin: false,
      emailVerificationToken,
      emailVerificationExpiry,
    });

    await Wallet.create({
      userId: user.id,
      walletBalance: 0,
      ledgerBalance: 0,
      commission: 0,
      bonus: 0,
      totalSaving: 0,
    });

    const accessToken = generateAccessToken(user.id, user.role);
    const refreshToken = generateRefreshToken(user.id);

    await UserToken.bulkCreate([
      {
        userId: user.id,
        token: accessToken,
        tokenType: "access_token",
        isUsed: false,
        expiresAt: new Date(Date.now() + 15 * 60 * 1000),
      },
      {
        userId: user.id,
        token: refreshToken,
        tokenType: "refresh_token",
        isUsed: false,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    ]);

     sendVerificationEmail(email, emailVerificationToken);

    return {
      success: true,
      data: {
        user: {
          id: user.id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          phoneNumber: user.phoneNumber,
          role: user.role,
          isEmailVerified: user.isEmailVerified,
          isPhoneVerified: user.isPhoneVerified,
          hasTransactionPin: user.hasTransactionPin,
        },
        tokens: { accessToken, refreshToken },
      },
    };
  } catch (error) {
    console.error("Email verification error:", error);
    return { success: false, error: "Email verification failed" };
  }
};

export const sendPhoneVerificationToUser = async (
  phoneNumber: string,
  countryCode: string = "ZA"
): Promise<{ success: boolean; error?: string }> => {
  try {
    const user = await User.findOne({ where: { phoneNumber } });
    if (!user) return { success: false, error: "User not found" };

    const verificationCode = generateVerificationCode();
    const phoneVerificationExpiry = new Date(Date.now() + 10 * 60 * 1000);

    await user.update({
      phoneVerificationToken: verificationCode,
      phoneVerificationExpiry,
    });
    console.log("Phone verification details updated for user:", user);
    const smsService = createSmsService();
    const smsResult = await smsService.sendVerificationCode(
      phoneNumber,
      verificationCode,
      countryCode as "ZA" | "NG"
    );

    if (!smsResult.success)
      return {
        success: false,
        error: `Failed to send verification code: ${smsResult.error}`,
      };

    return { success: true };
  } catch (error) {
    console.error("Phone verification sending error:", error);
    return { success: false, error: "Failed to send phone verification" };
  }
};



/**
 * Verify Email
 */
export async function verifyEmail(
  token: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const user = await User.findOne({
       where: {
        emailVerificationToken: token,
        emailVerificationExpiry: {
          [Op.gt]: new Date(), // check that expiry is still valid
        },
      },
    });

    if (!user) {
      return { success: false, error: 'Invalid or expired verification token' };
    }

    

    await user.update({
      isEmailVerified: true,
      emailVerificationToken: undefined,
      emailVerificationExpiry: undefined
    });

    return { success: true };
  } catch (error: any) {
    console.error('Email verification error:', error);
    return { success: false, error: 'Email verification failed' };
  }
}

export async function sendPhoneVerification(
  phoneNumber: string,
  countryCode: string = 'ZA'
): Promise<{ success: boolean; error?: string }> {
  try {
    const user = await User.findOne({ where: { phoneNumber } });

    if (!user) {
      return { success: false, error: 'User not found' };
    }

    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
    const phoneVerificationExpiry = new Date(Date.now() + 10 * 60 * 1000);

    await user.update({
      phoneVerificationToken: verificationCode,
      phoneVerificationExpiry
    });

    const smsResult = await smsService.sendVerificationCode(
      phoneNumber,
      verificationCode,
      countryCode as 'ZA' | 'NG'
    );

    if (!smsResult.success) {
      return {
        success: false,
        error: `Failed to send verification code: ${smsResult.error}`
      };
    }

    return { success: true };
  } catch (error: any) {
    console.error('Phone verification sending error:', error);
    return { success: false, error: 'Failed to send phone verification' };
  }
}

export async function verifyUserPhone(
  phoneNumber: string,
  code: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const user = await User.findOne({
      where: {
        phoneNumber,
        phoneVerificationToken: code,
        phoneVerificationExpiry: {
          [Op.gt]: new Date()
        }
      }
    });

    if (!user) {
      return { success: false, error: 'Invalid or expired verification code' };
    }

    await user.update({
      isPhoneVerified: true,
      phoneVerificationToken: undefined,
      phoneVerificationExpiry: undefined
    });

    return { success: true };
  } catch (error: any) {
    console.error('Phone verification error:', error);
    return { success: false, error: 'Phone verification failed' };
  }
}


export async function userAddTransactionPin(
  userId: string,
  pin: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const user = await User.findByPk(userId);

    if (!user) {
      return { success: false, error: 'User not found' };
    }

    if (user.hasTransactionPin) {
      return { success: false, error: 'Transaction PIN already set' };
    }

    const hashedPin = await bcrypt.hash(pin, 12);

    await user.update({
      hasTransactionPin: true,
       transactionPin: hashedPin   
    });

    return { success: true };
  } catch (error: any) {
    console.error('Transaction PIN creation error:', error);
    return { success: false, error: 'Failed to create transaction PIN' };
  }
}
