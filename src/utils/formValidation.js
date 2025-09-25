// Arquivo: src/utils/formValidation.js
// Utilitário para validação de formulários com mensagens de erro consistentes

import React from 'react';

export class FormValidator {
  constructor() {
    this.errors = {};
  }

  // Limpar todos os erros
  clearErrors() {
    this.errors = {};
    return this;
  }

  // Adicionar erro
  addError(field, message) {
    if (!this.errors[field]) {
      this.errors[field] = [];
    }
    this.errors[field].push(message);
    return this;
  }

  // Verificar se há erros
  hasErrors() {
    return Object.keys(this.errors).length > 0;
  }

  // Obter todos os erros
  getErrors() {
    return this.errors;
  }

  // Obter primeiro erro de um campo
  getFieldError(field) {
    return this.errors[field] ? this.errors[field][0] : null;
  }

  // Obter todos os erros como string
  getAllErrorsAsString() {
    const allErrors = [];
    Object.values(this.errors).forEach(fieldErrors => {
      allErrors.push(...fieldErrors);
    });
    return allErrors.join('\n');
  }

  // Validações específicas
  validateRequired(value, fieldName) {
    if (!value || (typeof value === 'string' && value.trim() === '')) {
      this.addError(fieldName, `${fieldName} é obrigatório`);
    }
    return this;
  }

  validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (email && !emailRegex.test(email)) {
      this.addError('email', 'Email deve ter um formato válido');
    }
    return this;
  }

  validatePassword(password, minLength = 4) {
    if (password && password.length < minLength) {
      this.addError('password', `Senha deve ter pelo menos ${minLength} caracteres`);
    }
    return this;
  }

  validatePasswordConfirmation(password, confirmPassword) {
    if (password && confirmPassword && password !== confirmPassword) {
      this.addError('confirmPassword', 'Senhas não coincidem');
    }
    return this;
  }

  validateAmount(amount, fieldName = 'valor') {
    if (amount !== undefined && amount !== null) {
      const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
      if (isNaN(numAmount) || numAmount <= 0) {
        this.addError('amount', `${fieldName} deve ser um número positivo`);
      }
    }
    return this;
  }

  validateDate(date, fieldName = 'data') {
    if (date) {
      const dateObj = new Date(date);
      if (isNaN(dateObj.getTime())) {
        this.addError('date', `${fieldName} deve ser uma data válida`);
      }
    }
    return this;
  }

  validateSelect(value, fieldName, options = []) {
    if (value && options.length > 0) {
      const isValid = options.some(option => 
        option.value === value || option.id === value || option === value
      );
      if (!isValid) {
        this.addError(fieldName, `${fieldName} deve ser uma opção válida`);
      }
    }
    return this;
  }

  validateLength(value, fieldName, minLength, maxLength) {
    if (value) {
      const length = value.toString().length;
      if (minLength && length < minLength) {
        this.addError(fieldName, `${fieldName} deve ter pelo menos ${minLength} caracteres`);
      }
      if (maxLength && length > maxLength) {
        this.addError(fieldName, `${fieldName} deve ter no máximo ${maxLength} caracteres`);
      }
    }
    return this;
  }
}

// Validações específicas para diferentes formulários
export const AuthValidation = {
  validateLogin(email, password) {
    const validator = new FormValidator();
    
    validator
      .validateRequired(email, 'Email')
      .validateEmail(email)
      .validateRequired(password, 'Senha');

    return validator;
  },

  validateRegister(name, email, password, confirmPassword) {
    const validator = new FormValidator();
    
    validator
      .validateRequired(name, 'Nome')
      .validateLength(name, 'Nome', 2, 50)
      .validateRequired(email, 'Email')
      .validateEmail(email)
      .validateRequired(password, 'Senha')
      .validatePassword(password, 4)
      .validateRequired(confirmPassword, 'Confirmação de senha')
      .validatePasswordConfirmation(password, confirmPassword);

    return validator;
  }
};

export const TransactionValidation = {
  validate(description, amount, date, categoryId, categories = []) {
    const validator = new FormValidator();
    
    validator
      .validateRequired(description, 'Descrição')
      .validateLength(description, 'Descrição', 3, 100)
      .validateRequired(amount, 'Valor')
      .validateAmount(amount, 'Valor')
      .validateRequired(date, 'Data')
      .validateDate(date, 'Data')
      .validateRequired(categoryId, 'Categoria');

    // Validar se a categoria existe
    if (categoryId && categories.length > 0) {
      const categoryExists = categories.some(cat => cat.id === categoryId || cat.id === parseInt(categoryId));
      if (!categoryExists) {
        validator.addError('category', 'Categoria selecionada não é válida');
      }
    }

    return validator;
  }
};

export const GoalValidation = {
  validate(name, totalAmount) {
    const validator = new FormValidator();
    
    validator
      .validateRequired(name, 'Nome da meta')
      .validateLength(name, 'Nome da meta', 3, 50)
      .validateRequired(totalAmount, 'Valor total')
      .validateAmount(totalAmount, 'Valor total');

    return validator;
  }
};

// Hook personalizado para usar validação em componentes
export const useFormValidation = () => {
  const [errors, setErrors] = React.useState({});
  const [isValidating, setIsValidating] = React.useState(false);

  const validateForm = (validator) => {
    setIsValidating(true);
    
    if (validator.hasErrors()) {
      setErrors(validator.getErrors());
      setIsValidating(false);
      return false;
    }
    
    setErrors({});
    setIsValidating(false);
    return true;
  };

  const clearErrors = () => {
    setErrors({});
  };

  const getFieldError = (field) => {
    return errors[field] ? errors[field][0] : null;
  };

  return {
    errors,
    isValidating,
    validateForm,
    clearErrors,
    getFieldError
  };
};

export default FormValidator;