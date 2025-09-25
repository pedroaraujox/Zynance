// Sistema de LocalStorage com suporte a múltiplos usuários
import { v4 as uuidv4 } from 'uuid';

// Chaves do LocalStorage
const STORAGE_KEYS = {
  USERS: 'financial_app_users',
  CURRENT_USER: 'financial_app_current_user',
  USER_DATA: 'financial_app_user_data'
};

// Utilitários de criptografia simples (para MVP)
const hashPassword = (password) => {
  // Implementação simples para MVP - em produção usar bcrypt
  return btoa(password + 'salt_key_mvp');
};

const verifyPassword = (password, hash) => {
  return hashPassword(password) === hash;
};

// ==================== CATEGORIAS PADRÃO ====================

const getDefaultCategories = () => [
  { id: 'cat-alimentacao', name: 'Alimentação', type: 'expense', color: '#FF6B6B' },
  { id: 'cat-transporte', name: 'Transporte', type: 'expense', color: '#4ECDC4' },
  { id: 'cat-moradia', name: 'Moradia', type: 'expense', color: '#45B7D1' },
  { id: 'cat-saude', name: 'Saúde', type: 'expense', color: '#96CEB4' },
  { id: 'cat-educacao', name: 'Educação', type: 'expense', color: '#FFEAA7' },
  { id: 'cat-entretenimento', name: 'Lazer', type: 'expense', color: '#DDA0DD' },
  { id: 'cat-salario', name: 'Salário', type: 'income', color: '#00B894' },
  { id: 'cat-freelancer', name: 'Freelance', type: 'income', color: '#00CEC9' },
  { id: 'cat-investimentos', name: 'Investimentos', type: 'income', color: '#6C5CE7' }
];

// ==================== GERENCIAMENTO DE USUÁRIOS ====================

export const userStorage = {
  // Registrar novo usuário
  register: (userData) => {
    const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '{}');
    
    // Verificar se usuário já existe
    if (users[userData.email]) {
      throw new Error('Usuário já existe com este email');
    }

    // Criar novo usuário
    const userId = uuidv4();
    const newUser = {
      id: userId,
      name: userData.name,
      email: userData.email,
      password: hashPassword(userData.password),
      createdAt: new Date().toISOString()
    };

    // Salvar usuário
    users[userData.email] = newUser;
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));

    // Inicializar dados do usuário
    const allUserData = JSON.parse(localStorage.getItem(STORAGE_KEYS.USER_DATA) || '{}');
    allUserData[userId] = {
      transactions: [],
      categories: getDefaultCategories(),
      goals: [],
      recurringTransactions: []
    };
    localStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(allUserData));

    return { ...newUser, password: undefined }; // Não retornar senha
  },

  // Login do usuário
  login: (email, password) => {
    const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '{}');
    const user = users[email];

    if (!user) {
      throw new Error('Usuário não encontrado');
    }

    if (!verifyPassword(password, user.password)) {
      throw new Error('Senha incorreta');
    }

    // Definir usuário atual
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, email);
    
    return { ...user, password: undefined }; // Não retornar senha
  },

  // Logout
  logout: () => {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  },

  // Obter usuário atual
  getCurrentUser: () => {
    const currentUserEmail = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    if (!currentUserEmail) return null;

    const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '{}');
    const user = users[currentUserEmail];
    
    return user ? { ...user, password: undefined } : null;
  },

  // Listar todos os usuários (para troca rápida)
  getAllUsers: () => {
    const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '{}');
    return Object.values(users).map(user => ({ ...user, password: undefined }));
  },

  // Trocar usuário
  switchUser: (email) => {
    const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '{}');
    if (!users[email]) {
      throw new Error('Usuário não encontrado');
    }
    
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, email);
    return { ...users[email], password: undefined };
  }
};

// ==================== GERENCIAMENTO DE DADOS POR USUÁRIO ====================

const getCurrentUserId = () => {
  const currentUser = userStorage.getCurrentUser();
  console.log('getCurrentUserId - currentUser:', currentUser);
  return currentUser?.id;
};

const getUserData = (userId = null) => {
  const targetUserId = userId || getCurrentUserId();
  console.log('getUserData - targetUserId:', targetUserId);
  if (!targetUserId) return null;

  const allUserData = JSON.parse(localStorage.getItem(STORAGE_KEYS.USER_DATA) || '{}');
  console.log('getUserData - allUserData:', allUserData);
  console.log('getUserData - userData for user:', allUserData[targetUserId]);
  return allUserData[targetUserId] || null;
};

const setUserData = (data, userId = null) => {
  const targetUserId = userId || getCurrentUserId();
  console.log('setUserData - targetUserId:', targetUserId);
  console.log('setUserData - data to save:', data);
  if (!targetUserId) throw new Error('Nenhum usuário logado');

  const allUserData = JSON.parse(localStorage.getItem(STORAGE_KEYS.USER_DATA) || '{}');
  console.log('setUserData - current allUserData:', allUserData);
  allUserData[targetUserId] = { ...allUserData[targetUserId], ...data };
  console.log('setUserData - updated allUserData:', allUserData);
  localStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(allUserData));
  console.log('setUserData - data saved to localStorage');
};

// ==================== TRANSAÇÕES ====================

export const transactionStorage = {
  // Obter todas as transações do usuário atual
  getAll: () => {
    console.log('transactionStorage.getAll called');
    const userData = getUserData();
    console.log('getUserData returned:', userData);
    const transactions = userData?.transactions || [];
    console.log('Returning transactions:', transactions);
    return transactions;
  },

  // Adicionar nova transação
  add: (transaction) => {
    console.log('transactionStorage.add called with:', transaction);
    const userData = getUserData();
    console.log('Current userData:', userData);
    if (!userData) throw new Error('Usuário não logado');

    const newTransaction = {
      ...transaction,
      id: uuidv4(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    console.log('New transaction created:', newTransaction);

    const updatedTransactions = [...userData.transactions, newTransaction];
    console.log('Updated transactions array:', updatedTransactions);
    setUserData({ transactions: updatedTransactions });
    console.log('Transaction saved to storage');
    
    return newTransaction;
  },

  // Atualizar transação
  update: (id, updates) => {
    const userData = getUserData();
    if (!userData) throw new Error('Usuário não logado');

    const transactions = userData.transactions.map(transaction =>
      transaction.id === id
        ? { ...transaction, ...updates, updatedAt: new Date().toISOString() }
        : transaction
    );

    setUserData({ transactions });
    return transactions.find(t => t.id === id);
  },

  // Deletar transação
  delete: (id) => {
    const userData = getUserData();
    if (!userData) throw new Error('Usuário não logado');

    const transactions = userData.transactions.filter(transaction => transaction.id !== id);
    setUserData({ transactions });
  }
};

// ==================== CATEGORIAS ====================

export const categoryStorage = {
  // Obter todas as categorias do usuário atual
  getAll: () => {
    const userData = getUserData();
    return userData?.categories || getDefaultCategories();
  },

  // Adicionar nova categoria
  add: (category) => {
    const userData = getUserData();
    if (!userData) throw new Error('Usuário não logado');

    const newCategory = {
      ...category,
      id: uuidv4(),
      createdAt: new Date().toISOString()
    };

    const updatedCategories = [...userData.categories, newCategory];
    setUserData({ categories: updatedCategories });
    
    return newCategory;
  },

  // Atualizar categoria
  update: (id, updates) => {
    const userData = getUserData();
    if (!userData) throw new Error('Usuário não logado');

    const categories = userData.categories.map(category =>
      category.id === id ? { ...category, ...updates } : category
    );

    setUserData({ categories });
    return categories.find(c => c.id === id);
  },

  // Deletar categoria
  delete: (id) => {
    const userData = getUserData();
    if (!userData) throw new Error('Usuário não logado');

    const categories = userData.categories.filter(category => category.id !== id);
    setUserData({ categories });
  }
};

// ==================== METAS ====================

export const goalStorage = {
  // Obter todas as metas do usuário atual
  getAll: () => {
    const userData = getUserData();
    return userData?.goals || [];
  },

  // Adicionar nova meta
  add: (goal) => {
    const userData = getUserData();
    if (!userData) throw new Error('Usuário não logado');

    const newGoal = {
      ...goal,
      id: uuidv4(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const updatedGoals = [...userData.goals, newGoal];
    setUserData({ goals: updatedGoals });
    
    return newGoal;
  },

  // Atualizar meta
  update: (id, updates) => {
    const userData = getUserData();
    if (!userData) throw new Error('Usuário não logado');

    const goals = userData.goals.map(goal =>
      goal.id === id
        ? { ...goal, ...updates, updatedAt: new Date().toISOString() }
        : goal
    );

    setUserData({ goals });
    return goals.find(g => g.id === id);
  },

  // Deletar meta
  delete: (id) => {
    const userData = getUserData();
    if (!userData) throw new Error('Usuário não logado');

    const goals = userData.goals.filter(goal => goal.id !== id);
    setUserData({ goals });
  }
};

// ==================== UTILITÁRIOS ====================

export const storageUtils = {
  // Limpar todos os dados (para desenvolvimento)
  clearAll: () => {
    localStorage.removeItem(STORAGE_KEYS.USERS);
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    localStorage.removeItem(STORAGE_KEYS.USER_DATA);
  },

  // Exportar dados do usuário atual
  exportUserData: () => {
    const currentUser = userStorage.getCurrentUser();
    const userData = getUserData();
    
    return {
      user: currentUser,
      data: userData,
      exportedAt: new Date().toISOString()
    };
  },

  // Importar dados do usuário
  importUserData: (importData) => {
    if (!importData.user || !importData.data) {
      throw new Error('Dados de importação inválidos');
    }
    
    setUserData(importData.data);
  }
};