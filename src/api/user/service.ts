import { User } from "../../models/auth/user";
import { Wallet } from "../../models/auth/wallet";
import { Op } from 'sequelize';
interface GetAllUsersParams {
  page: number;
  limit: number;
  search?: string;
  userType?: string;
  adminType?: string;
  dateFrom?: Date;
  dateTo?: Date;
  sortBy: string;
  sortOrder: 'ASC' | 'DESC';
}

export const getUserById = async (id: string, requestUserId?: string, req?: any): Promise<{ success: boolean; data?: any; error?: string }> => {
  try {
    const user = await User.findByPk(id, {
      attributes: { exclude: ['password', 'emailVerificationToken', 'phoneVerificationToken'] },
      include: [
        {
          model: Wallet,
          as: 'wallet'
        }
      ]
    });

    if (!user) {
      
      return {
        success: false,
        error: 'User not found'
      };
    }
    return {
      success: true,
      data: user
    };

  } catch (error: any) {
    return {
      success: false,
      error: error.message || 'Failed to get user'
    };
  }
};

export const getAllUsers = async (params: GetAllUsersParams, requestUserId?: string, req?: any): Promise<{ success: boolean; data?: any; error?: string }> => {
  try {
    const { page, limit, search, userType, adminType, dateFrom, dateTo, sortBy, sortOrder } = params;
    
    const offset = (page - 1) * limit;
    
    // Build where clause
    const whereClause: any = {};
    
    // Search by name or email
    if (search) {
      whereClause[Op.or] = [
        { firstName: { [Op.iLike]: `%${search}%` } },
        { lastName: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } }
      ];
    }
    
    // Filter by user type
    if (userType) {
      whereClause.role = userType;
    }
    
    // Filter by admin type
    if (adminType) {
      whereClause.adminType = adminType;
    }
    
    // Filter by date range
    if (dateFrom && dateTo) {
      whereClause.createdAt = {
        [Op.between]: [dateFrom, dateTo]
      };
    } else if (dateFrom) {
      whereClause.createdAt = {
        [Op.gte]: dateFrom
      };
    } else if (dateTo) {
      whereClause.createdAt = {
        [Op.lte]: dateTo
      };
    }

    const { count, rows } = await User.findAndCountAll({
      where: whereClause,
      attributes: { exclude: ['password', 'emailVerificationToken', 'phoneVerificationToken'] },
      include: [
        {
          model: Wallet,
          as: 'wallet'
        }
      ],
      limit,
      offset,
      order: [[sortBy, sortOrder]],
    });


    return {
      success: true,
      data: {
        users: rows,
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
      error: error.message || 'Failed to get users'
    };
  }
};