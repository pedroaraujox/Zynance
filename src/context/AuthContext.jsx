import React, { createContext, useContext, useEffect, useState } from 'react';
import { userStorage } from '../utils/storage';
import { ErrorHandler, safeOperation } from '../utils/errorHandler';

const AuthContext = createContext();

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Função para registrar usuário
  const register = async (userData) => {
    return await safeOperation(
      () => {
        const user = userStorage.register(userData);
        setCurrentUser(user);
        return user;
      },
      'registro de usuário',
      { 
        showNotification: true,
        onError: (error) => {
          console.error('Erro ao registrar usuário:', error);
        }
      }
    );
  };

  // Função para fazer login
  const login = async (email, password) => {
    return await safeOperation(
      () => {
        const user = userStorage.login(email, password);
        setCurrentUser(user);
        return user;
      },
      'login de usuário',
      { 
        showNotification: true,
        onError: (error) => {
          console.error('Erro ao fazer login:', error);
        }
      }
    );
  };

  // Função para fazer logout
  const logout = () => {
    try {
      userStorage.logout();
      setCurrentUser(null);
    } catch (error) {
      const handledError = ErrorHandler.handleStorageError(error, 'logout');
      console.error('Erro ao fazer logout:', handledError);
      // Mesmo com erro, limpar o estado do usuário
      setCurrentUser(null);
    }
  };

  // Função para trocar usuário
  const switchUser = async (email) => {
    return await safeOperation(
      () => {
        const user = userStorage.switchUser(email);
        setCurrentUser(user);
        return user;
      },
      'Erro ao trocar usuário',
      'switchUser'
    );
  };

  // Função para obter todos os usuários
  const getAllUsers = () => {
    return safeOperation(
      () => userStorage.getAllUsers(),
      'Erro ao obter lista de usuários',
      'getAllUsers'
    );
  };

  // Verificar se há usuário logado ao inicializar
  useEffect(() => {
    const initializeUser = async () => {
      await safeOperation(
        () => {
          const user = userStorage.getCurrentUser();
          setCurrentUser(user);
        },
        'Erro ao verificar usuário atual',
        'initializeUser',
        false // Não mostrar notificação para erro de inicialização
      );
      setLoading(false);
    };

    initializeUser();
  }, []);

  const value = {
    currentUser,
    register,
    login,
    logout,
    switchUser,
    getAllUsers,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;