import { Request, Response } from 'express';
import { getAllUsersValidation, getUserByIdValidation } from './validator';
import { getAllUsers, getUserById } from './service';

export const getUserByIdController = async (req: Request, res: Response): Promise<void> => {
  try {
    const { error, value } = getUserByIdValidation.validate({ id: req.params.id });
    
    if (error) {
     
      res.status(400).json({
        success: false,
        error: error.details[0].message
      });
      return;
    }

    const result = await getUserById(value.id, (req as any).user?.userId, req);

    if (!result.success) {
      res.status(404).json(result);
      return;
    }

    res.status(200).json({
      success: true,
      data: result.data
    });

  } catch (error: any) {
    console.error('Get user by ID controller error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
};

export const getAllUsersController = async (req: Request, res: Response): Promise<void> => {
  try {
    const { error, value } = getAllUsersValidation.validate(req.query);
    
    if (error) {
    
      res.status(400).json({
        success: false,
        error: error.details[0].message
      });
      return;
    }

    const result = await getAllUsers(value, (req as any).user?.userId, req);

    if (!result.success) {
      res.status(400).json(result);
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Users retrieved successfully',
      data: result.data
    });

  } catch (error: any) {
    console.error('Get all users controller error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
};