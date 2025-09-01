import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { UserToken } from '../../models/auth/userToke';
import { User } from '../../models/auth/user';

interface JwtPayload {
  userId: string;
  role: string;
  type: string;
}

export const authMiddleware = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        success: false,
        error: 'Access token required'
      });
      return;
    }

    const token = authHeader.substring(7);

    // Verify JWT token
    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET || 'access_secret') as JwtPayload;

    // Check if token exists in database and is not used
    const userToken = await UserToken.findOne({
      where: {
        token,
        tokenType: 'access_token',
        isUsed: false,
        expiresAt: {
          $gt: new Date()
        }
      }
    });

    if (!userToken) {
      res.status(401).json({
        success: false,
        error: 'Invalid or expired token'
      });
      return;
    }

    // Get user details
    const user = await User.findByPk(decoded.userId);

    if (!user) {
      res.status(401).json({
        success: false,
        error: 'User not found'
      });
      return;
    }

    // Add user info to request object
    (req as any).user = {
      userId: user.id,
      email: user.email,
      role: user.role,
      adminType: user.adminType
    };

    next();

  } catch (error: any) {
    console.error('Auth middleware error:', error);
    res.status(401).json({
      success: false,
      error: 'Invalid token'
    });
  }
};
