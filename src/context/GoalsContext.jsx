// Arquivo: src/context/GoalsContext.jsx (USANDO LOCALSTORAGE)
import React, { createContext, useState, useContext, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { goalStorage } from '../utils/storage';

const GoalsContext = createContext();

export const GoalsProvider = ({ children }) => {
  const { currentUser } = useAuth();
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);

  // Carregar dados do localStorage quando usuário estiver logado
  useEffect(() => {
    if (!currentUser) {
      setGoals([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      // Carregar metas do localStorage
      const userGoals = goalStorage.getAll();
      setGoals(userGoals);
    } catch (error) {
      console.error('Erro ao carregar metas:', error);
    } finally {
      setLoading(false);
    }
  }, [currentUser]);

  // Remover listener do Firestore (não usado no localStorage)
  // useEffect(() => {
  //   if (!currentUser) return;
  //   const unsubscribe = firestoreGoals.onSnapshot(...);
  //   return unsubscribe;
  // }, [currentUser]);

  const addGoal = async (newGoal) => {
    if (!currentUser) return;
    
    try {
      const goalWithDetails = { 
        ...newGoal, 
        amountSaved: 0,
      };
      const addedGoal = goalStorage.add(goalWithDetails);
      setGoals(prevGoals => [...prevGoals, addedGoal]);
      return addedGoal;
    } catch (error) {
      console.error('Erro ao adicionar meta:', error);
      throw error;
    }
  };

  const addFundsToGoal = async (goalId, amount) => {
    if (!currentUser) return;
    
    try {
      const goal = goals.find(g => g.id === goalId);
      if (goal) {
        const newAmountSaved = goal.amountSaved + amount;
        // Garante que o valor guardado não ultrapasse o total da meta
        const finalAmount = Math.min(newAmountSaved, goal.totalAmount);
        const updatedGoal = goalStorage.update(goalId, { amountSaved: finalAmount });
        setGoals(prevGoals => prevGoals.map(g => g.id === goalId ? updatedGoal : g));
        return updatedGoal;
      }
    } catch (error) {
      console.error('Erro ao adicionar fundos à meta:', error);
      throw error;
    }
  };

  // Função para atualizar uma meta existente
  const updateGoal = async (updatedGoal) => {
    if (!currentUser) return;
    
    try {
      const updated = goalStorage.update(updatedGoal.id, updatedGoal);
      setGoals(prevGoals => prevGoals.map(g => g.id === updatedGoal.id ? updated : g));
      return updated;
    } catch (error) {
      console.error('Erro ao atualizar meta:', error);
      throw error;
    }
  };

  // Função para excluir uma meta
  const deleteGoal = async (goalId) => {
    if (!currentUser) return;
    
    try {
      goalStorage.delete(goalId);
      setGoals(prevGoals => prevGoals.filter(g => g.id !== goalId));
    } catch (error) {
      console.error('Erro ao excluir meta:', error);
      throw error;
    }
  };

  const clearAllGoals = async () => {
    if (!currentUser) return;
    
    try {
      // Deletar todas as metas do usuário
      goals.forEach(goal => goalStorage.delete(goal.id));
      setGoals([]);
    } catch (error) {
      console.error('Erro ao limpar metas:', error);
      throw error;
    }
  };

  const value = {
    goals,
    loading,
    addGoal,
    addFundsToGoal,
    updateGoal,
    deleteGoal,
    clearAllGoals
  };

  return (
    <GoalsContext.Provider value={value}>
      {children}
    </GoalsContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useGoals = () => {
  const context = useContext(GoalsContext);
  if (context === undefined) {
    throw new Error('useGoals must be used within a GoalsProvider');
  }
  return context;
};