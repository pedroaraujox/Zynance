// Arquivo: src/utils/firestore.js
// Utilitários para interação com o Firestore

import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  query,
  where,
  orderBy,
  onSnapshot,
  writeBatch
} from 'firebase/firestore';
import { db } from '../config/firebase';

// ==================== TRANSAÇÕES ====================

export const firestoreTransactions = {
  // Buscar todas as transações do usuário
  async getAll(userId) {
    try {
      const q = query(
        collection(db, 'transactions'),
        where('userId', '==', userId),
        orderBy('date', 'desc')
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Erro ao buscar transações:', error);
      throw error;
    }
  },

  // Adicionar nova transação
  async add(userId, transaction) {
    try {
      const transactionData = {
        ...transaction,
        userId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      const docRef = await addDoc(collection(db, 'transactions'), transactionData);
      return { id: docRef.id, ...transactionData };
    } catch (error) {
      console.error('Erro ao adicionar transação:', error);
      throw error;
    }
  },

  // Atualizar transação
  async update(transactionId, updates) {
    try {
      const transactionRef = doc(db, 'transactions', transactionId);
      const updateData = {
        ...updates,
        updatedAt: new Date().toISOString()
      };
      await updateDoc(transactionRef, updateData);
      return { id: transactionId, ...updates };
    } catch (error) {
      console.error('Erro ao atualizar transação:', error);
      throw error;
    }
  },

  // Deletar transação
  async delete(transactionId) {
    try {
      await deleteDoc(doc(db, 'transactions', transactionId));
      return transactionId;
    } catch (error) {
      console.error('Erro ao deletar transação:', error);
      throw error;
    }
  },

  // Escutar mudanças em tempo real
  onSnapshot(userId, callback) {
    const q = query(
      collection(db, 'transactions'),
      where('userId', '==', userId),
      orderBy('date', 'desc')
    );
    
    return onSnapshot(q, (querySnapshot) => {
      const transactions = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      callback(transactions);
    });
  }
};

// ==================== TRANSAÇÕES RECORRENTES ====================

export const firestoreRecurringTransactions = {
  // Buscar todas as transações recorrentes do usuário
  async getAll(userId) {
    try {
      const q = query(
        collection(db, 'recurringTransactions'),
        where('userId', '==', userId),
        orderBy('createdAt', 'desc')
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Erro ao buscar transações recorrentes:', error);
      throw error;
    }
  },

  // Adicionar nova transação recorrente
  async add(userId, recurringTransaction) {
    try {
      const recurringData = {
        ...recurringTransaction,
        userId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        isActive: true,
        lastProcessed: null
      };
      const docRef = await addDoc(collection(db, 'recurringTransactions'), recurringData);
      return { id: docRef.id, ...recurringData };
    } catch (error) {
      console.error('Erro ao adicionar transação recorrente:', error);
      throw error;
    }
  },

  // Atualizar transação recorrente
  async update(recurringId, updates) {
    try {
      const recurringRef = doc(db, 'recurringTransactions', recurringId);
      const updateData = {
        ...updates,
        updatedAt: new Date().toISOString()
      };
      await updateDoc(recurringRef, updateData);
      return { id: recurringId, ...updates };
    } catch (error) {
      console.error('Erro ao atualizar transação recorrente:', error);
      throw error;
    }
  },

  // Deletar transação recorrente
  async delete(recurringId) {
    try {
      await deleteDoc(doc(db, 'recurringTransactions', recurringId));
      return recurringId;
    } catch (error) {
      console.error('Erro ao deletar transação recorrente:', error);
      throw error;
    }
  },

  // Escutar mudanças em tempo real
  onSnapshot(userId, callback) {
    const q = query(
      collection(db, 'recurringTransactions'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    
    return onSnapshot(q, (querySnapshot) => {
      const recurringTransactions = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      callback(recurringTransactions);
    });
  }
};

// ==================== CATEGORIAS ====================

export const firestoreCategories = {
  // Buscar todas as categorias do usuário
  async getAll(userId) {
    try {
      const q = query(
        collection(db, 'categories'),
        where('userId', '==', userId),
        orderBy('name', 'asc')
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Erro ao buscar categorias:', error);
      throw error;
    }
  },

  // Adicionar nova categoria
  async add(userId, category) {
    try {
      const categoryData = {
        ...category,
        userId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      const docRef = await addDoc(collection(db, 'categories'), categoryData);
      return { id: docRef.id, ...categoryData };
    } catch (error) {
      console.error('Erro ao adicionar categoria:', error);
      throw error;
    }
  },

  // Atualizar categoria
  async update(categoryId, updates) {
    try {
      const categoryRef = doc(db, 'categories', categoryId);
      const updateData = {
        ...updates,
        updatedAt: new Date().toISOString()
      };
      await updateDoc(categoryRef, updateData);
      return { id: categoryId, ...updates };
    } catch (error) {
      console.error('Erro ao atualizar categoria:', error);
      throw error;
    }
  },

  // Deletar categoria
  async delete(categoryId) {
    try {
      await deleteDoc(doc(db, 'categories', categoryId));
      return categoryId;
    } catch (error) {
      console.error('Erro ao deletar categoria:', error);
      throw error;
    }
  },

  // Escutar mudanças em tempo real
  onSnapshot(userId, callback) {
    const q = query(
      collection(db, 'categories'),
      where('userId', '==', userId),
      orderBy('name', 'asc')
    );
    
    return onSnapshot(q, (querySnapshot) => {
      const categories = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      callback(categories);
    });
  }
};

// ==================== METAS ====================

export const firestoreGoals = {
  // Buscar todas as metas do usuário
  async getAll(userId) {
    try {
      const q = query(
        collection(db, 'goals'),
        where('userId', '==', userId),
        orderBy('createdAt', 'desc')
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Erro ao buscar metas:', error);
      throw error;
    }
  },

  // Adicionar nova meta
  async add(userId, goal) {
    try {
      const goalData = {
        ...goal,
        userId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      const docRef = await addDoc(collection(db, 'goals'), goalData);
      return { id: docRef.id, ...goalData };
    } catch (error) {
      console.error('Erro ao adicionar meta:', error);
      throw error;
    }
  },

  // Atualizar meta
  async update(goalId, updates) {
    try {
      const goalRef = doc(db, 'goals', goalId);
      const updateData = {
        ...updates,
        updatedAt: new Date().toISOString()
      };
      await updateDoc(goalRef, updateData);
      return { id: goalId, ...updates };
    } catch (error) {
      console.error('Erro ao atualizar meta:', error);
      throw error;
    }
  },

  // Deletar meta
  async delete(goalId) {
    try {
      await deleteDoc(doc(db, 'goals', goalId));
      return goalId;
    } catch (error) {
      console.error('Erro ao deletar meta:', error);
      throw error;
    }
  },

  // Escutar mudanças em tempo real
  onSnapshot(userId, callback) {
    const q = query(
      collection(db, 'goals'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    
    return onSnapshot(q, (querySnapshot) => {
      const goals = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      callback(goals);
    });
  }
};

// ==================== MIGRAÇÃO DE DADOS ====================

export const migrateLocalDataToFirestore = async (userId, localData) => {
  try {
    const batch = writeBatch(db);
    let migratedCount = 0;

    // Migrar transações
    if (localData.transactions && localData.transactions.length > 0) {
      for (const transaction of localData.transactions) {
        const transactionRef = doc(collection(db, 'transactions'));
        batch.set(transactionRef, {
          ...transaction,
          userId,
          createdAt: transaction.createdAt || new Date().toISOString(),
          updatedAt: new Date().toISOString()
        });
        migratedCount++;
      }
    }

    // Migrar metas
    if (localData.goals && localData.goals.length > 0) {
      for (const goal of localData.goals) {
        const goalRef = doc(collection(db, 'goals'));
        batch.set(goalRef, {
          ...goal,
          userId,
          createdAt: goal.createdAt || new Date().toISOString(),
          updatedAt: new Date().toISOString()
        });
        migratedCount++;
      }
    }

    await batch.commit();
    console.log(`Migração concluída: ${migratedCount} itens migrados`);
    
    return { success: true, migratedCount };
  } catch (error) {
    console.error('Erro na migração:', error);
    throw error;
  }
};