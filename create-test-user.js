// Script to create test users for the TestSprite tests
import { v4 as uuidv4 } from 'uuid';

// Simulate localStorage in Node.js environment
const localStorage = {
  data: {},
  getItem(key) {
    return this.data[key] || null;
  },
  setItem(key, value) {
    this.data[key] = value;
  },
  removeItem(key) {
    delete this.data[key];
  }
};

// Storage keys
const STORAGE_KEYS = {
  USERS: 'financial_app_users',
  CURRENT_USER: 'financial_app_current_user',
  USER_DATA: 'financial_app_user_data'
};

// Hash password function (same as in storage.js)
const hashPassword = (password) => {
  // Using btoa to match browser implementation in storage.js
  return Buffer.from(password + 'salt_key_mvp').toString('base64');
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

// Create test users
function createTestUsers() {
  const users = {};
  const allUserData = {};

  // Test user 1: for TC002 login test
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

  // Test user 2: for other tests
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

  // Save to localStorage simulation
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  localStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(allUserData));

  console.log('Test users created successfully!');
  console.log('Users:', JSON.stringify(users, null, 2));
  console.log('\nTo apply these users to your browser localStorage, run the following in your browser console:');
  console.log(`localStorage.setItem('${STORAGE_KEYS.USERS}', '${JSON.stringify(users)}');`);
  console.log(`localStorage.setItem('${STORAGE_KEYS.USER_DATA}', '${JSON.stringify(allUserData)}');`);
}

createTestUsers();