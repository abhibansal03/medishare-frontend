// src/utils/validation.js

// Common validation patterns
const VALIDATION_PATTERNS = {
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  phone: /^[\+]?[1-9][\d]{0,15}$/,
  password: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
  name: /^[a-zA-Z\s]{2,50}$/,
  pincode: /^\d{6}$/,
  medicineCode: /^[A-Z0-9]{6,20}$/,
  quantity: /^\d+$/,
  date: /^\d{4}-\d{2}-\d{2}$/
};

// Validation error messages
const ERROR_MESSAGES = {
  required: (field) => `${field} is required`,
  email: 'Please enter a valid email address',
  phone: 'Please enter a valid phone number',
  password: 'Password must be at least 8 characters with uppercase, lowercase, number, and special character',
  name: 'Name must be 2-50 characters and contain only letters and spaces',
  pincode: 'Pincode must be exactly 6 digits',
  medicineCode: 'Medicine code must be 6-20 characters (letters and numbers only)',
  quantity: 'Quantity must be a positive number',
  date: 'Please enter a valid date',
  minLength: (field, length) => `${field} must be at least ${length} characters`,
  maxLength: (field, length) => `${field} must be no more than ${length} characters`,
  match: (field1, field2) => `${field1} and ${field2} do not match`,
  userType: 'Please select a valid user type',
  expiry: 'Medicine expiry date must be in the future'
};

// Individual validation functions
export const validators = {
  // Basic validators
  required: (value) => {
    if (!value || (typeof value === 'string' && value.trim() === '')) {
      return false;
    }
    return true;
  },

  email: (value) => {
    if (!value) return true; // Let required validator handle empty values
    return VALIDATION_PATTERNS.email.test(value);
  },

  phone: (value) => {
    if (!value) return true;
    return VALIDATION_PATTERNS.phone.test(value.replace(/\s/g, ''));
  },

  password: (value) => {
    if (!value) return true;
    return VALIDATION_PATTERNS.password.test(value);
  },

  name: (value) => {
    if (!value) return true;
    return VALIDATION_PATTERNS.name.test(value.trim());
  },

  pincode: (value) => {
    if (!value) return true;
    return VALIDATION_PATTERNS.pincode.test(value);
  },

  medicineCode: (value) => {
    if (!value) return true;
    return VALIDATION_PATTERNS.medicineCode.test(value);
  },

  quantity: (value) => {
    if (!value) return true;
    return VALIDATION_PATTERNS.quantity.test(value) && parseInt(value) > 0;
  },

  date: (value) => {
    if (!value) return true;
    return VALIDATION_PATTERNS.date.test(value) && !isNaN(new Date(value).getTime());
  },

  minLength: (min) => (value) => {
    if (!value) return true;
    return value.length >= min;
  },

  maxLength: (max) => (value) => {
    if (!value) return true;
    return value.length <= max;
  },

  match: (otherValue) => (value) => {
    return value === otherValue;
  },

  userType: (value) => {
    const validTypes = ['donor', 'needy'];
    return validTypes.includes(value);
  },

  futureDate: (value) => {
    if (!value) return true;
    const inputDate = new Date(value);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return inputDate > today;
  }
};

// Validation rule creator
export const createValidationRule = (validatorName, message, ...args) => {
  return {
    validator: args.length > 0 ? validators[validatorName](...args) : validators[validatorName],
    message: message || ERROR_MESSAGES[validatorName]
  };
};

// Field validator function
export const validateField = (value, rules) => {
  for (const rule of rules) {
    if (!rule.validator(value)) {
      return {
        isValid: false,
        error: typeof rule.message === 'function' ? rule.message() : rule.message
      };
    }
  }
  return { isValid: true, error: null };
};

// Form validator function
export const validateForm = (formData, validationSchema) => {
  const errors = {};
  let isValid = true;

  Object.keys(validationSchema).forEach(field => {
    const fieldResult = validateField(formData[field], validationSchema[field]);
    if (!fieldResult.isValid) {
      errors[field] = fieldResult.error;
      isValid = false;
    }
  });

  return { isValid, errors };
};

// Predefined validation schemas
export const validationSchemas = {
  // Authentication schemas
  login: {
    email: [
      createValidationRule('required', ERROR_MESSAGES.required('Email')),
      createValidationRule('email', ERROR_MESSAGES.email)
    ],
    password: [
      createValidationRule('required', ERROR_MESSAGES.required('Password'))
    ]
  },

  signup: {
    name: [
      createValidationRule('required', ERROR_MESSAGES.required('Name')),
      createValidationRule('name', ERROR_MESSAGES.name)
    ],
    email: [
      createValidationRule('required', ERROR_MESSAGES.required('Email')),
      createValidationRule('email', ERROR_MESSAGES.email)
    ],
    phone: [
      createValidationRule('required', ERROR_MESSAGES.required('Phone')),
      createValidationRule('phone', ERROR_MESSAGES.phone)
    ],
    password: [
      createValidationRule('required', ERROR_MESSAGES.required('Password')),
      createValidationRule('password', ERROR_MESSAGES.password)
    ],
    confirmPassword: [
      createValidationRule('required', ERROR_MESSAGES.required('Confirm Password'))
    ],
    userType: [
      createValidationRule('required', ERROR_MESSAGES.required('User Type')),
      createValidationRule('userType', ERROR_MESSAGES.userType)
    ],
    address: [
      createValidationRule('required', ERROR_MESSAGES.required('Address')),
      createValidationRule('minLength', ERROR_MESSAGES.minLength('Address', 10), 10)
    ],
    pincode: [
      createValidationRule('required', ERROR_MESSAGES.required('Pincode')),
      createValidationRule('pincode', ERROR_MESSAGES.pincode)
    ]
  },

  // Medicine donation schema
  medicineDonattion: {
    medicineName: [
      createValidationRule('required', ERROR_MESSAGES.required('Medicine Name')),
      createValidationRule('minLength', ERROR_MESSAGES.minLength('Medicine Name', 2), 2)
    ],
    medicineCode: [
      createValidationRule('medicineCode', ERROR_MESSAGES.medicineCode)
    ],
    quantity: [
      createValidationRule('required', ERROR_MESSAGES.required('Quantity')),
      createValidationRule('quantity', ERROR_MESSAGES.quantity)
    ],
    expiryDate: [
      createValidationRule('required', ERROR_MESSAGES.required('Expiry Date')),
      createValidationRule('date', ERROR_MESSAGES.date),
      createValidationRule('futureDate', ERROR_MESSAGES.expiry)
    ],
    description: [
      createValidationRule('maxLength', ERROR_MESSAGES.maxLength('Description', 500), 500)
    ]
  },

  // Medicine request schema
  medicineRequest: {
    medicineName: [
      createValidationRule('required', ERROR_MESSAGES.required('Medicine Name')),
      createValidationRule('minLength', ERROR_MESSAGES.minLength('Medicine Name', 2), 2)
    ],
    quantity: [
      createValidationRule('required', ERROR_MESSAGES.required('Quantity')),
      createValidationRule('quantity', ERROR_MESSAGES.quantity)
    ],
    urgency: [
      createValidationRule('required', ERROR_MESSAGES.required('Urgency Level'))
    ],
    reason: [
      createValidationRule('required', ERROR_MESSAGES.required('Reason')),
      createValidationRule('minLength', ERROR_MESSAGES.minLength('Reason', 10), 10)
    ]
  },

  // Profile update schema
  profileUpdate: {
    name: [
      createValidationRule('required', ERROR_MESSAGES.required('Name')),
      createValidationRule('name', ERROR_MESSAGES.name)
    ],
    phone: [
      createValidationRule('required', ERROR_MESSAGES.required('Phone')),
      createValidationRule('phone', ERROR_MESSAGES.phone)
    ],
    address: [
      createValidationRule('required', ERROR_MESSAGES.required('Address')),
      createValidationRule('minLength', ERROR_MESSAGES.minLength('Address', 10), 10)
    ],
    pincode: [
      createValidationRule('required', ERROR_MESSAGES.required('Pincode')),
      createValidationRule('pincode', ERROR_MESSAGES.pincode)
    ]
  }
};

// Real-time validation hook
export const useValidation = (initialData = {}, schema = {}) => {
  const [data, setData] = React.useState(initialData);
  const [errors, setErrors] = React.useState({});
  const [touched, setTouched] = React.useState({});

  const validateSingleField = (fieldName, value) => {
    if (schema[fieldName]) {
      const result = validateField(value, schema[fieldName]);
      setErrors(prev => ({
        ...prev,
        [fieldName]: result.error
      }));
      return result.isValid;
    }
    return true;
  };

  const handleChange = (fieldName, value) => {
    setData(prev => ({
      ...prev,
      [fieldName]: value
    }));

    // Validate field if it has been touched
    if (touched[fieldName]) {
      validateSingleField(fieldName, value);
    }
  };

  const handleBlur = (fieldName) => {
    setTouched(prev => ({
      ...prev,
      [fieldName]: true
    }));
    validateSingleField(fieldName, data[fieldName]);
  };

  const validateAll = () => {
    const result = validateForm(data, schema);
    setErrors(result.errors);
    setTouched(
      Object.keys(schema).reduce((acc, key) => {
        acc[key] = true;
        return acc;
      }, {})
    );
    return result.isValid;
  };

  const reset = () => {
    setData(initialData);
    setErrors({});
    setTouched({});
  };

  return {
    data,
    errors,
    touched,
    handleChange,
    handleBlur,
    validateAll,
    reset,
    isValid: Object.keys(errors).length === 0
  };
};

// Utility functions
export const sanitizeInput = (input) => {
  return input.toString().trim().replace(/[<>]/g, '');
};

export const formatPhoneNumber = (phone) => {
  return phone.replace(/\D/g, '').replace(/(\d{3})(\d{3})(\d{4})/, '($1) $2-$3');
};

export const capitalizeWords = (str) => {
  return str.replace(/\b\w/g, l => l.toUpperCase());
};

export default {
  validators,
  validateField,
  validateForm,
  validationSchemas,
  useValidation,
  createValidationRule,
  sanitizeInput,
  formatPhoneNumber,
  capitalizeWords
};