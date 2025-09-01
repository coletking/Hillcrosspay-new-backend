import { Op } from 'sequelize';
import { Wallet } from '../../models/auth/wallet';
import { User } from '../../models';

interface GetAllWalletsParams {
  page: number;
  limit: number;
  userId?: string;
  dateFrom?: Date;
  dateTo?: Date;
  sortBy: string;
  sortOrder: 'ASC' | 'DESC';
}

export const getWalletById = async (id: string, requestUserId?: string, req?: any): Promise<{ success: boolean; data?: any; error?: string }> => {
  try {
    const wallet = await Wallet.findByPk(id, {
      include: [
        {
          model: User,
          as: 'user',
          attributes: { exclude: ['password', 'emailVerificationToken', 'phoneVerificationToken'] }
        }
      ]
    });

    if (!wallet) {
      
      return {
        success: false,
        error: 'Wallet not found'
      };
    }


    return {
      success: true,
      data: wallet
    };

  } catch (error: any) {
    return {
      success: false,
      error: error.message || 'Failed to get wallet'
    };
  }
};

export const getAllWallets = async (params: GetAllWalletsParams): Promise<{ success: boolean; data?: any; error?: string }> => {
  try {
    const { page, limit, userId, dateFrom, dateTo, sortBy, sortOrder } = params;
    
    const offset = (page - 1) * limit;
    
    // Build where clause for wallets
    const walletWhereClause: any = {};
    
    // Filter by user ID
    if (userId) {
      walletWhereClause.userId = userId;
    }
    
    // Filter by date range
    if (dateFrom && dateTo) {
      walletWhereClause.createdAt = {
        [Op.between]: [dateFrom, dateTo]
      };
    } else if (dateFrom) {
      walletWhereClause.createdAt = {
        [Op.gte]: dateFrom
      };
    } else if (dateTo) {
      walletWhereClause.createdAt = {
        [Op.lte]: dateTo
      };
    }

    const { count, rows } = await Wallet.findAndCountAll({
      where: walletWhereClause,
      include: [
        {
          model: User,
          as: 'user',
          attributes: { exclude: ['password', 'emailVerificationToken', 'phoneVerificationToken'] }
        }
      ],
      limit,
      offset,
      order: [[sortBy, sortOrder]],
    });



    return {
      success: true,
      data: {
        wallets: rows,
        pagination: {
          total: count,
          page,
          limit,
          totalPages: Math.ceil(count / limit)
        }
      }
    };

  } catch (error: any) {
    return {
      success: false,
      error: error.message || 'Failed to get wallets'
    };
  }
};
