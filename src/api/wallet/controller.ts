import { Request, Response } from 'express';
import { Logger } from '../logger/controller/logger';
import { getAllWalletsValidation, getWalletByIdValidation } from './validator';
import { getAllWallets, getWalletById } from './service';

const logger = Logger.getInstance();

export const getWalletByIdController = async (req: Request, res: Response): Promise<void> => {
  try {
    const { error, value } = getWalletByIdValidation.validate({ id: req.params.id });
    
    if (error) {
      logger.logError(new Error(error.details[0].message), req, res.locals.requestId);
      res.status(400).json({
        success: false,
        error: error.details[0].message
      });
      return;
    }

    const result = await getWalletById(value.id);

    if (!result.success) {
      res.status(404).json(result);
      return;
    }

    res.status(200).json({
      success: true,
      data: result.data
    });

  } catch (error: any) {
    logger.logError(error, req, res.locals.requestId);
    console.error('Get wallet by ID controller error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
};

export const getAllWalletsController = async (req: Request, res: Response): Promise<void> => {
  try {
    const { error, value } = getAllWalletsValidation.validate(req.query);
    
    if (error) {
      logger.logError(new Error(error.details[0].message), req, res.locals.requestId);
      res.status(400).json({
        success: false,
        error: error.details[0].message
      });
      return;
    }

    const result = await getAllWallets(value);

    if (!result.success) {
      res.status(400).json(result);
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Wallets retrieved successfully',
      data: result.data
    });

  } catch (error: any) {
    logger.logError(error, req, res.locals.requestId);
    console.error('Get all wallets controller error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
};