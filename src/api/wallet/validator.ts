
import Joi from 'joi';

export const getUserByIdValidation = Joi.object({
  id: Joi.string()
    .uuid()
    .required()
    .messages({
      'string.guid': 'Invalid user ID format',
      'any.required': 'User ID is required'
    })
});

export const getAllUsersValidation = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  search: Joi.string().optional().allow(''),
  userType: Joi.string().valid('user', 'agent', 'admin').optional(),
  adminType: Joi.string().valid('super_admin', 'staff').optional(),
  dateFrom: Joi.date().optional(),
  dateTo: Joi.date().optional(),
  sortBy: Joi.string().valid('createdAt', 'firstName', 'lastName', 'email').default('createdAt'),
  sortOrder: Joi.string().valid('ASC', 'DESC').default('DESC')
});

export const getWalletByIdValidation = Joi.object({
  id: Joi.string()
    .uuid()
    .required()
    .messages({
      'string.guid': 'Invalid wallet ID format',
      'any.required': 'Wallet ID is required'
    })
});

export const getAllWalletsValidation = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  userId: Joi.string().uuid().optional(),
  dateFrom: Joi.date().optional(),
  dateTo: Joi.date().optional(),
  sortBy: Joi.string().valid('createdAt', 'walletBalance', 'totalSaving').default('createdAt'),
  sortOrder: Joi.string().valid('ASC', 'DESC').default('DESC')
});
