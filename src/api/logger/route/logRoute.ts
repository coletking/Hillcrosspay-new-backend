import { Router, Request, Response } from 'express';
import { Logger } from '../controller/logger';
import { ResponseFormatter } from '../../../type/response';
import router from '../../auth/route';

const logRoutes = Router();

// GET /logs - Retrieve logs with filtering
logRoutes.get('/', (req: Request, res: Response) => {
  try {
    const {
      startDate,
      endDate,
      level,
      limit = '100'
    } = req.query;

    const logs = Logger.getInstance().getLogs(
      startDate as string,
      endDate as string,
      level as string,
      parseInt(limit as string)
    );

    return ResponseFormatter.success(
      res,
      'Logs retrieved successfully',
      {
        logs,
        count: logs.length,
        filters: { startDate, endDate, level, limit }
      }
    );
  } catch (error) {
    console.error('Error retrieving logs:', error);
    return ResponseFormatter.error(
      res,
      'Failed to retrieve logs',
      500,
      error instanceof Error ? error.message : 'Unknown error'
    );
  }
});

// GET /logs/stats - Get logging statistics
router.get('/stats', (req: Request, res: Response) => {
  try {
    const stats = Logger.getInstance().getStats();

    return ResponseFormatter.success(
      res,
      'Log statistics retrieved successfully',
      stats
    );
  } catch (error) {
    console.error('Error retrieving log stats:', error);
    return ResponseFormatter.error(
      res,
      'Failed to retrieve log statistics',
      500,
      error instanceof Error ? error.message : 'Unknown error'
    );
  }
});

// GET /logs/levels - Get available log levels
router.get('/levels', (req: Request, res: Response) => {
  const levels = ['info', 'warn', 'error', 'debug'];
  
  return ResponseFormatter.success(
    res,
    'Log levels retrieved successfully',
    { levels }
  );
});

// GET /logs/search - Search logs by criteria
router.get('/search', (req: Request, res: Response) => {
  try {
    const {
      query,
      method,
      statusCode,
      clientIp,
      startDate,
      endDate,
      limit = '50'
    } = req.query;

    let logs = Logger.getInstance().getLogs(
      startDate as string,
      endDate as string,
      undefined,
      parseInt(limit as string) * 2 // Get more to filter
    );

    // Apply additional filters
    if (query) {
      logs = logs.filter(log => 
        log.url.toLowerCase().includes((query as string).toLowerCase())
      );
    }

    if (method) {
      logs = logs.filter(log => log.method === method);
    }

    if (statusCode) {
      logs = logs.filter(log => log.statusCode === parseInt(statusCode as string));
    }

    if (clientIp) {
      logs = logs.filter(log => log.clientIp === clientIp);
    }

    // Limit results
    logs = logs.slice(0, parseInt(limit as string));

    return ResponseFormatter.success(
      res,
      'Search completed successfully',
      {
        logs,
        count: logs.length,
        searchCriteria: { query, method, statusCode, clientIp, startDate, endDate }
      }
    );
  } catch (error) {
    console.error('Error searching logs:', error);
    return ResponseFormatter.error(
      res,
      'Failed to search logs',
      500,
      error instanceof Error ? error.message : 'Unknown error'
    );
  }
});

export default logRoutes;