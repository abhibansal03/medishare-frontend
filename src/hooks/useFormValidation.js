import { useState, useCallback } from 'react';
import { validateForm, validationSchemas } from '../utils/validation';

export const useFormValidation = (initialData = {}, schemaName = null) => {
  const [formData, setFormData] = useState(initialData);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Get validation schema
  const schema = schemaName ? validationSchemas[schemaName] : {};

  // Handle input changes
  const handleChange = useCallback((e) => {
    const { name, value, type, checked } = e.target;
    const fieldValue = type === 'checkbox' ? checked : value;
    
    setFormData(prev => ({
      ...prev,
      [name]: fieldValue
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: null
      }));
    }
  }, [errors]);

  // Handle field blur (for real-time validation)
  const handleBlur = useCallback((e) => {
    const { name } = e.target;
    setTouched(prev => ({
      ...prev,
      [name]: true
    }));

    // Validate single field on blur
    if (schema[name]) {
      const fieldValidation = validateForm({ [name]: formData[name] }, { [name]: schema[name] });
      if (!fieldValidation.isValid) {
        setErrors(prev => ({
          ...prev,
          [name]: fieldValidation.errors[name]
        }));
      }
    }
  }, [formData, schema]);

  // Validate entire form
  const validateAll = useCallback(() => {
    const validation = validateForm(formData, schema);
    setErrors(validation.errors);
    
    // Mark all fields as touched
    setTouched(
      Object.keys(schema).reduce((acc, key) => {
        acc[key] = true;
        return acc;
      }, {})
    );

    return validation.isValid;
  }, [formData, schema]);

  // Handle form submission
  const handleSubmit = useCallback((onSubmit) => {
    return async (e) => {
      e.preventDefault();
      setIsSubmitting(true);

      try {
        const isValid = validateAll();
        if (isValid) {
          await onSubmit(formData);
        }
      } catch (error) {
        console.error('Form submission error:', error);
        // Handle submission errors
        if (error.response?.data?.errors) {
          setErrors(error.response.data.errors);
        }
      } finally {
        setIsSubmitting(false);
      }
    };
  }, [formData, validateAll]);

  // Reset form
  const reset = useCallback(() => {
    setFormData(initialData);
    setErrors({});
    setTouched({});
    setIsSubmitting(false);
  }, [initialData]);

  // Update form data programmatically
  const updateFormData = useCallback((updates) => {
    setFormData(prev => ({
      ...prev,
      ...updates
    }));
  }, []);

  // Check if form is valid
  const isValid = Object.keys(errors).length === 0 && Object.keys(touched).length > 0;

  return {
    formData,
    errors,
    touched,
    isSubmitting,
    isValid,
    handleChange,
    handleBlur,
    handleSubmit,
    validateAll,
    reset,
    updateFormData
  };
};