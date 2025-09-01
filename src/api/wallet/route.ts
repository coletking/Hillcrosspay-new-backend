import { Router } from 'express';
import { getAllWalletsController, getWalletByIdController } from './controller';

const walletRouter = Router();
walletRouter.get('/', getAllWalletsController);
walletRouter.get('/:id', getWalletByIdController);

export default walletRouter;