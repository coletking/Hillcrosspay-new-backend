import { Express } from "express";
import logRoutes from "../api/logger/route/logRoute";
import authRoutes from "../api/auth/route";
import { authMiddleware } from "../middleware/auth/authMiddleware";
import userRouter from "../api/user/route";
import walletRouter from "../api/wallet/route";

export interface RouteConfig {
  path: string;
  handler: any;
  middlewares?: any[];
}

export const routes: RouteConfig[] = [
  {
    path: "/v1/api/auth",
    handler: authRoutes,
    middlewares: [] 
  },

    {
    path: "/v1/api/logs",
    handler: logRoutes,
    middlewares: [] 
  },

  {
    path: "/v1/api/users",
    handler: userRouter,
    middlewares: [authMiddleware] 
  },

  {
    path: "/v1/api/wallets",
    handler: walletRouter,
    middlewares: [authMiddleware] 
  }

];

export const applyRoutes = (app: Express) => {
  routes.forEach(route => {
    if (route.middlewares && route.middlewares.length > 0) {
      app.use(route.path, ...route.middlewares, route.handler);
    } else {
      app.use(route.path, route.handler);
    }
  });
};