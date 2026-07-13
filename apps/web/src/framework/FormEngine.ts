import React, { useState, useEffect } from 'react';

// A lightweight mock of a robust Form Engine wrapping react-hook-form + zod conceptually.
export interface FormConfig<T> {
  defaultValues: T;
  validate?: (values: T) => Partial<Record<keyof T, string>>;
  onSubmit: (values: T) => Promise<void>;
}

export function useFormEngine<T extends Record<string, any>>(config: FormConfig<T>) {
  const [values, setValues] = useState<T>(config.defaultValues);
  const [errors, setErrors] = useState<Partial<Record<keyof T, string>>>({});
  const [isDirty, setIsDirty] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Unsaved changes protection
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  const handleChange = (field: keyof T, value: any) => {
    setValues(v => ({ ...v, [field]: value }));
    setIsDirty(true);
    if (errors[field]) {
      setErrors(e => ({ ...e, [field]: undefined }));
    }
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    
    if (config.validate) {
      const validationErrors = config.validate(values);
      if (Object.keys(validationErrors).length > 0) {
        setErrors(validationErrors);
        return;
      }
    }

    setIsSubmitting(true);
    try {
      await config.onSubmit(values);
      setIsDirty(false); // Reset dirty state on successful save
    } catch (err) {
      console.error("Form submission failed", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    values,
    errors,
    isDirty,
    isSubmitting,
    handleChange,
    handleSubmit,
    reset: () => {
      setValues(config.defaultValues);
      setIsDirty(false);
      setErrors({});
    }
  };
}
