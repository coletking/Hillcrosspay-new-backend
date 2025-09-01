import Joi from 'joi';

export const registerValidation = Joi.object({
  firstName: Joi.string()
    .min(2)
    .max(50)
    .pattern(/^[a-zA-Z\s]+$/)
    .required()
    .messages({
      'string.pattern.base': 'First name should only contain letters and spaces',
      'string.min': 'First name must be at least 2 characters long',
      'string.max': 'First name cannot exceed 50 characters'
    }),

  lastName: Joi.string()
    .min(2)
    .max(50)
    .pattern(/^[a-zA-Z\s]+$/)
    .required()
    .messages({
      'string.pattern.base': 'Last name should only contain letters and spaces',
      'string.min': 'Last name must be at least 2 characters long',
      'string.max': 'Last name cannot exceed 50 characters'
    }),

  email: Joi.string()
    .email()
    .required()
    .messages({
      'string.email': 'Please provide a valid email address'
    }),

  phoneNumber: Joi.string()
    .pattern(/^[\+]?[\d\s\-\(\)]+$/)
    .required()
    .messages({
      'string.pattern.base': 'Please provide a valid phone number'
    }),

  password: Joi.string()
    .min(8)
    .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .required()
    .messages({
      'string.min': 'Password must be at least 8 characters long',
      'string.pattern.base': 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'
    }),

  countryCode: Joi.string()
    .valid('ZA', 'NG')
    .default('ZA')
    .messages({
      'any.only': 'Country code must be either ZA or NG'
    })
});

export const verifyEmailValidation = Joi.object({
  token: Joi.string()
    .required()
    .messages({
      'string.empty': 'Verification token is required'
    })
});

export const verifyPhoneValidation = Joi.object({
  phoneNumber: Joi.string()
    .pattern(/^[\+]?[\d\s\-\(\)]+$/)
    .required(),
  
  code: Joi.string()
    .length(6)
    .pattern(/^\d+$/)
    .required()
    .messages({
      'string.length': 'Verification code must be 6 digits',
      'string.pattern.base': 'Verification code must contain only numbers'
    })
});

export const addTransactionPinValidation = Joi.object({
  pin: Joi.string()
    .length(4)
    .pattern(/^\d+$/)
    .required()
    .messages({
      'string.length': 'Transaction PIN must be 4 digits',
      'string.pattern.base': 'Transaction PIN must contain only numbers'
    }),

  confirmPin: Joi.string()
    .valid(Joi.ref('pin'))
    .required()
    .messages({
      'any.only': 'PIN confirmation does not match'
    })
});