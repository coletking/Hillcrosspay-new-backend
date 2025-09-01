import { Router } from 'express';
import { addTransactionPin, register, sendPhoneVerification, verifyPhoneNumber, verifyUserEmail } from './controller';
import { authMiddleware } from '../../middleware/auth/authMiddleware';

const authRouter = Router();
authRouter.post('/register', register);
authRouter.post('/verify-email', verifyUserEmail);
authRouter.post('/send-phone-verification', sendPhoneVerification);
authRouter.post('/verify-phone', verifyPhoneNumber);
authRouter.post('/add-transaction-pin', authMiddleware, addTransactionPin);

export default authRouter;