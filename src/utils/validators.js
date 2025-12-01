// Validações específicas para formulários
export const validators = {
    required: (value) => {
      if (!value || value.toString().trim() === '') {
        return 'Este campo é obrigatório';
      }
      return null;
    },
    
    email: (value) => {
      if (!value) return null;
      const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!regex.test(value)) {
        return 'Email inválido';
      }
      return null;
    },
    
    minLength: (min) => (value) => {
      if (!value) return null;
      if (value.length < min) {
        return `Mínimo ${min} caracteres`;
      }
      return null;
    },
    
    maxLength: (max) => (value) => {
      if (!value) return null;
      if (value.length > max) {
        return `Máximo ${max} caracteres`;
      }
      return null;
    },
    
    numeric: (value) => {
      if (!value) return null;
      if (isNaN(value) || value === '') {
        return 'Deve ser um número';
      }
      return null;
    },
    
    positive: (value) => {
      if (!value) return null;
      const num = parseFloat(value);
      if (isNaN(num) || num <= 0) {
        return 'Deve ser um número positivo';
      }
      return null;
    },
    
    phone: (value) => {
      if (!value) return null;
      const cleaned = value.replace(/\D/g, '');
      if (cleaned.length < 10 || cleaned.length > 11) {
        return 'Telefone inválido';
      }
      return null;
    },
    
    cnpj: (value) => {
      if (!value) return null;
      const cleaned = value.replace(/\D/g, '');
      if (cleaned.length !== 14) {
        return 'CNPJ inválido';
      }
      return null;
    },
    
    cpf: (value) => {
      if (!value) return null;
      const cleaned = value.replace(/\D/g, '');
      if (cleaned.length !== 11) {
        return 'CPF inválido';
      }
      return null;
    },
    
    date: (value) => {
      if (!value) return null;
      const date = new Date(value);
      if (isNaN(date.getTime())) {
        return 'Data inválida';
      }
      return null;
    },
    
    match: (fieldName) => (value, allValues) => {
      if (value !== allValues[fieldName]) {
        return 'Os valores não coincidem';
      }
      return null;
    },
  };
  
  // Função para validar múltiplos campos
  export const validateForm = (values, rules) => {
    const errors = {};
    
    Object.keys(rules).forEach(field => {
      const fieldRules = rules[field];
      const value = values[field];
      
      if (Array.isArray(fieldRules)) {
        for (const rule of fieldRules) {
          const error = typeof rule === 'function' ? rule(value, values) : null;
          if (error) {
            errors[field] = error;
            break;
          }
        }
      } else if (typeof fieldRules === 'function') {
        const error = fieldRules(value, values);
        if (error) {
          errors[field] = error;
        }
      }
    });
    
    return errors;
  };
  
  // Verifica se há erros no formulário
  export const hasErrors = (errors) => {
    return Object.keys(errors).length > 0;
  };