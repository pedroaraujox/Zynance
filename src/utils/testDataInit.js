// Test data initialization utility
import { v4 as uuidv4 } from 'uuid';

// Storage keys
const STORAGE_KEYS = {
  USERS: 'financial_app_users',
  CURRENT_USER: 'financial_app_current_user',
  USER_DATA: 'financial_app_user_data'
};

// Hash password function (same as in storage.js)
const hashPassword = (password) => {
  return btoa(password + 'salt_key_mvp');
};

// Default categories
const getDefaultCategories = () => [
  { id: uuidv4(), name: 'Alimentação', type: 'expense', color: '#FF6B6B' },
  { id: uuidv4(), name: 'Transporte', type: 'expense', color: '#4ECDC4' },
  { id: uuidv4(), name: 'Moradia', type: 'expense', color: '#45B7D1' },
  { id: uuidv4(), name: 'Saúde', type: 'expense', color: '#96CEB4' },
  { id: uuidv4(), name: 'Educação', type: 'expense', color: '#FFEAA7' },
  { id: uuidv4(), name: 'Lazer', type: 'expense', color: '#DDA0DD' },
  { id: uuidv4(), name: 'Salário', type: 'income', color: '#00B894' },
  { id: uuidv4(), name: 'Freelance', type: 'income', color: '#00CEC9' },
  { id: uuidv4(), name: 'Investimentos', type: 'income', color: '#6C5CE7' }
];

// Initialize test data
export const initializeTestData = () => {
  try {
    // Check if test users already exist
    const existingUsers = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '{}');
    
    if (existingUsers['user@example.com'] && existingUsers['testuser@example.com']) {
      console.log('Test users already exist');
      return true;
    }

    const users = { ...existingUsers };
    const allUserData = JSON.parse(localStorage.getItem(STORAGE_KEYS.USER_DATA) || '{}');

    // Test user 1: for TC002 login test
    if (!users['user@example.com']) {
      const userId1 = uuidv4();
      const user1 = {
        id: userId1,
        name: 'Test User',
        email: 'user@example.com',
        password: hashPassword('correct_password'),
        createdAt: new Date().toISOString()
      };
      users['user@example.com'] = user1;
      allUserData[userId1] = {
        transactions: [],
        categories: getDefaultCategories(),
        goals: [],
        recurringTransactions: []
      };
    }

    // Test user 2: for other tests
    if (!users['testuser@example.com']) {
      const userId2 = uuidv4();
      const user2 = {
        id: userId2,
        name: 'Test User',
        email: 'testuser@example.com',
        password: hashPassword('TestPassword123!'),
        createdAt: new Date().toISOString()
      };
      users['testuser@example.com'] = user2;
      allUserData[userId2] = {
        transactions: [],
        categories: getDefaultCategories(),
        goals: [],
        recurringTransactions: []
      };
    }

    // Save to localStorage
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    localStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(allUserData));

    console.log('Test data initialized successfully!');
    console.log('Created test users: user@example.com and testuser@example.com');
    return true;
  } catch (error) {
    console.error('Error initializing test data:', error);
    return false;
  }
};

// Check if we're in development mode and initialize test data
if (import.meta.env.DEV) {
  // Initialize test data when the module is loaded in development
  initializeTestData();
}