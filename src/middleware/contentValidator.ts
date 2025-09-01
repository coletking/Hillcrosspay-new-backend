import { Request, Response, NextFunction } from "express";

export const contentTypeValidation = (req: Request, res: Response, next: NextFunction) => {
  // Skip content-type check for GET, DELETE, HEAD, OPTIONS requests
  if (['GET', 'DELETE', 'HEAD', 'OPTIONS'].includes(req.method)) {
    return next();
  }

  const contentType = req.get('Content-Type');
  
  if (!contentType) {
    return res.status(400).json({
      success: false,
      message: 'Content-Type header is required'
    });
  }

  // Allow application/json and application/x-www-form-urlencoded
  if (!contentType.includes('application/json') && !contentType.includes('application/x-www-form-urlencoded')) {
    return res.status(400).json({
      success: false,
      message: 'Content-Type must be application/json or application/x-www-form-urlencoded'
    });
  }

  next();
};

export const enhancedSqlInjectionDetector = (req: Request, res: Response, next: NextFunction) => {
  const sqlPatterns = [
    // Basic SQL keywords
    /\b(SELECT|INSERT|UPDATE|DELETE|DROP|UNION|CREATE|ALTER|TRUNCATE)\b/i,
    // SQL injection patterns
    /(\bOR\b|\bAND\b)\s+\d+\s*=\s*\d+/i,
    /\bOR\b\s+['"]\w*['"]?\s*=\s*['"]\w*['"]?/i,
    // Comment patterns
    /(--|\#|\/\*|\*\/)/,
    // Union based injections
    /\bUNION\b.*\bSELECT\b/i,
    // Boolean based injections
    /\b(true|false)\b.*\b(AND|OR)\b.*\b(true|false)\b/i,
    // Time based injections
    /\b(SLEEP|DELAY|WAITFOR)\b/i,
    // Function calls that could be dangerous
    /\b(EXEC|EXECUTE|SP_|XP_)\b/i,
    // Hex values that might be used in injections
    /0x[0-9a-f]+/i,
  ];

  const checkForSqlInjection = (value: string): boolean => {
    return sqlPatterns.some(pattern => pattern.test(value));
  };

  const checkObject = (obj: any, path: string = ''): string[] => {
    const vulnerabilities: string[] = [];
    
    if (obj && typeof obj === 'object') {
      for (const key in obj) {
        if (obj.hasOwnProperty(key)) {
          const value = obj[key];
          const currentPath = path ? `${path}.${key}` : key;
          
          if (typeof value === 'string' && checkForSqlInjection(value)) {
            vulnerabilities.push(`Potential SQL injection detected in ${currentPath}: ${value.substring(0, 50)}...`);
          } else if (typeof value === 'object' && value !== null) {
            vulnerabilities.push(...checkObject(value, currentPath));
          }
        }
      }
    }
    
    return vulnerabilities;
  };

  const bodyVulns = req.body ? checkObject(req.body, 'body') : [];
  const queryVulns = checkObject(req.query, 'query');
  const paramsVulns = checkObject(req.params, 'params');
  
  const allVulns = [...bodyVulns, ...queryVulns, ...paramsVulns];
  
  if (allVulns.length > 0) {
    console.warn('SQL Injection attempt detected:', {
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      url: req.originalUrl,
      method: req.method,
      vulnerabilities: allVulns
    });

    return res.status(400).json({
      success: false,
      message: 'Security validation failed',
      errors: allVulns
    });
  }

  next();
};