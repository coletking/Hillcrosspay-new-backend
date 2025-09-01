// routes/user.routes.ts
import { Router } from 'express';
import { getAllUsersController, getUserByIdController } from './controller';

const userRouter = Router();

// User routes
userRouter.get('/', getAllUsersController);
userRouter.get('/:id', getUserByIdController);

export default userRouter;