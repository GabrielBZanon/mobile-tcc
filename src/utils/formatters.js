// Funções de formatação
export const formatCurrency = (value) => {
    if (value === null || value === undefined) return 'R$ 0,00';
    
    const number = typeof value === 'string' ? parseFloat(value) : value;
    
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(number || 0);
  };
  
  export const formatDate = (dateString) => {
    if (!dateString) return 'Data não informada';
    
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      });
    } catch (error) {
      return 'Data inválida';
    }
  };
  
  export const formatDateTime = (dateString) => {
    if (!dateString) return 'Data não informada';
    
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch (error) {
      return 'Data inválida';
    }
  };
  
  export const formatTime = (dateString) => {
    if (!dateString) return 'Hora não informada';
    
    try {
      const date = new Date(dateString);
      return date.toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch (error) {
      return 'Hora inválida';
    }
  };
  
  export const formatPhone = (phone) => {
    if (!phone) return '';
    
    const cleaned = phone.replace(/\D/g, '');
    
    if (cleaned.length === 11) {
      return cleaned.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
    }
    
    if (cleaned.length === 10) {
      return cleaned.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
    }
    
    return phone;
  };
  
  export const formatCNPJ = (cnpj) => {
    if (!cnpj) return '';
    
    const cleaned = cnpj.replace(/\D/g, '');
    
    if (cleaned.length === 14) {
      return cleaned.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5');
    }
    
    return cnpj;
  };
  
  export const formatCPF = (cpf) => {
    if (!cpf) return '';
    
    const cleaned = cpf.replace(/\D/g, '');
    
    if (cleaned.length === 11) {
      return cleaned.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
    }
    
    return cpf;
  };
  
  export const truncateText = (text, maxLength = 50) => {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };
  
  export const formatNumber = (number, decimals = 2) => {
    if (number === null || number === undefined) return '0';
    
    return new Intl.NumberFormat('pt-BR', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(number);
  };
  
  export const getInitials = (name) => {
    if (!name) return 'U';
    
    const parts = name.split(' ');
    let initials = '';
    
    if (parts.length === 1) {
      initials = parts[0].charAt(0).toUpperCase();
    } else {
      initials = parts[0].charAt(0).toUpperCase() + parts[parts.length - 1].charAt(0).toUpperCase();
    }
    
    return initials;
  };
  
  export const formatStatus = (status) => {
    const statusMap = {
      'ativo': { label: 'Ativo', color: 'success' },
      'inativo': { label: 'Inativo', color: 'error' },
      'pendente': { label: 'Pendente', color: 'warning' },
      'concluida': { label: 'Concluída', color: 'success' },
      'cancelada': { label: 'Cancelada', color: 'error' },
      'entrada': { label: 'Entrada', color: 'success' },
      'saida': { label: 'Saída', color: 'error' },
      'ajuste': { label: 'Ajuste', color: 'warning' },
    };
    
    return statusMap[status] || { label: status, color: 'gray' };
  };