// Utilitário para tratamento centralizado de erros
import { useState, useEffect } from 'react';

// Global notification function - will be set by NotificationProvider
let globalNotify = null;

export const setGlobalNotify = (notifyFn) => {
  globalNotify = notifyFn;
};

class ErrorHandler {
  static handleNetworkError(error, context = '') {
    console.error(`Erro de rede em ${context}:`, error);
    
    let userMessage;
    let type;
    
    // Verificar se é erro de conectividade
    if (!navigator.onLine) {
      type = 'NETWORK_OFFLINE';
      userMessage = 'Sem conexão com a internet';
    }
    // Verificar se é timeout
    else if (error.name === 'TimeoutError' || error.code === 'NETWORK_TIMEOUT') {
      type = 'NETWORK_TIMEOUT';
      userMessage = 'Tempo limite excedido';
    }
    // Verificar se é erro de servidor
    else if (error.status >= 500) {
      type = 'SERVER_ERROR';
      userMessage = 'Erro do servidor';
    }
    // Verificar se é erro de autenticação
    else if (error.status === 401 || error.status === 403) {
      type = 'AUTH_ERROR';
      userMessage = 'Sessão expirada';
    }
    // Verificar se é erro de dados não encontrados
    else if (error.status === 404) {
      type = 'NOT_FOUND';
      userMessage = 'Dados não encontrados';
    }
    // Erro genérico de rede
    else {
      type = 'NETWORK_ERROR';
      userMessage = 'Erro de conexão';
    }
    
    if (globalNotify) {
      globalNotify.showError(userMessage);
    }
    
    return {
      type,
      message: userMessage,
      originalError: error,
      context,
      timestamp: new Date()
    };
  }
  
  static handleStorageError(error, operation = '') {
    console.error(`Erro de armazenamento em ${operation}:`, error);
    
    let userMessage;
    let type;
    
    // Verificar se é erro de quota excedida
    if (error.name === 'QuotaExceededError') {
      type = 'STORAGE_QUOTA_EXCEEDED';
      userMessage = 'Armazenamento cheio';
    }
    // Verificar se o localStorage não está disponível
    else if (error.name === 'SecurityError') {
      type = 'STORAGE_SECURITY_ERROR';
      userMessage = 'Erro de armazenamento';
    }
    else {
      type = 'STORAGE_ERROR';
      userMessage = 'Erro ao salvar dados';
    }
    
    if (globalNotify) {
      globalNotify.showError(userMessage);
    }
    
    return {
      type,
      message: userMessage,
      originalError: error,
      context: operation,
      timestamp: new Date()
    };
  }
  
  static handleValidationError(errors, context = '') {
    console.error(`Erro de validação em ${context}:`, errors);
    
    const userMessage = 'Verifique os dados informados';
    
    if (globalNotify) {
      globalNotify.showWarning(userMessage);
    }
    
    return {
      type: 'VALIDATION_ERROR',
      message: userMessage,
      originalError: errors,
      context,
      details: errors,
      timestamp: new Date()
    };
  }
  
  static handleGenericError(error, context = '') {
    console.error(`Erro genérico em ${context}:`, error);
    
    const userMessage = 'Algo deu errado';
    
    if (globalNotify) {
      globalNotify.showError(userMessage);
    }
    
    return {
      type: 'GENERIC_ERROR',
      message: userMessage,
      originalError: error,
      context,
      timestamp: new Date()
    };
  }
}

// Hook para detectar status de conectividade
export function useNetworkStatus() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);
  
  return isOnline;
}

// Função para retry automático com backoff exponencial
export async function retryOperation(operation, maxRetries = 3, baseDelay = 1000) {
  let lastError;
  
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      
      // Não fazer retry para erros de validação ou autenticação
      if (error.status === 400 || error.status === 401 || error.status === 403) {
        throw error;
      }
      
      // Se não é a última tentativa, aguardar antes de tentar novamente
      if (attempt < maxRetries - 1) {
        const delay = baseDelay * Math.pow(2, attempt); // Backoff exponencial
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  
  throw lastError;
}

// Wrapper para operações com tratamento de erro automático
export async function safeOperation(operation, context = '', options = {}) {
  const { 
    showNotification = true, 
    retries = 0,
    onError = null 
  } = options;
  
  try {
    if (retries > 0) {
      return await retryOperation(operation, retries);
    } else {
      return await operation();
    }
  } catch (error) {
    const handledError = ErrorHandler.handleNetworkError(error, context);
    
    if (showNotification && window.showNotification) {
      window.showNotification(handledError.userMessage, 'error');
    }
    
    if (onError) {
      onError(handledError);
    }
    
    throw handledError;
  }
}

export { ErrorHandler };