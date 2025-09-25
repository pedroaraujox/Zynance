// Arquivo: src/context/CategoriesContext.jsx (MIGRADO PARA FIRESTORE)
// eslint-disable-next-line react-refresh/only-export-components
import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { categoryStorage, transactionStorage } from '../utils/storage';

const CategoriesContext = createContext();

// Categorias padrão do sistema - usando função para gerar IDs únicos
const getDefaultCategories = () => [
  { id: 'cat-alimentacao', name: 'Alimentação' },
  { id: 'cat-transporte', name: 'Transporte' },
  { id: 'cat-moradia', name: 'Moradia' },
  { id: 'cat-saude', name: 'Saúde' },
  { id: 'cat-educacao', name: 'Educação' },
  { id: 'cat-entretenimento', name: 'Entretenimento' },
  { id: 'cat-compras', name: 'Compras' },
  { id: 'cat-servicos', name: 'Serviços' },
  { id: 'cat-investimentos', name: 'Investimentos' },
  { id: 'cat-freelancer', name: 'Freelancer' },
  { id: 'cat-outros', name: 'Outros' }
];

export const CategoriesProvider = ({ children }) => {
  const { currentUser } = useAuth();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Carregar dados quando usuário estiver logado
  useEffect(() => {
    if (!currentUser) {
      setCategories([]);
      setLoading(false);
      return;
    }

    const loadUserCategories = () => {
      try {
        setLoading(true);

        // Carregar categorias do LocalStorage
        const userCategories = categoryStorage.getAll();
        
        // Se não há categorias, criar as padrão
        if (userCategories.length === 0) {
          console.log('Criando categorias padrão para novo usuário...');
          const defaultCategories = getDefaultCategories();
          defaultCategories.forEach(category => {
            categoryStorage.add(category);
          });
          
          // Recarregar após criar as padrão
          const updatedCategories = categoryStorage.getAll();
          setCategories(updatedCategories);
        } else {
          setCategories(userCategories);
        }
      } catch (error) {
        console.error('Erro ao carregar categorias:', error);
        // Em caso de erro, usar categorias padrão localmente
        setCategories(getDefaultCategories());
      } finally {
        setLoading(false);
      }
    };

    loadUserCategories();
  }, [currentUser]);

  // Adicionar nova categoria
  const addCategory = (categoryName) => {
    if (!currentUser) return false;
    
    const trimmedName = categoryName.trim();
    if (trimmedName && !categories.some(cat => cat.name === trimmedName)) {
      try {
        const newCategory = categoryStorage.add({ name: trimmedName });
        setCategories(prev => [...prev, newCategory]);
        return true;
      } catch (error) {
        console.error('Erro ao adicionar categoria:', error);
        return false;
      }
    }
    return false;
  };

  // Editar categoria existente
  const editCategory = (categoryId, newName) => {
    if (!currentUser) return false;
    
    const trimmedNewName = newName.trim();
    if (trimmedNewName && !categories.some(cat => cat.name === trimmedNewName && cat.id !== categoryId)) {
      try {
        const updatedCategory = categoryStorage.update(categoryId, { name: trimmedNewName });
        setCategories(prev => 
          prev.map(cat => cat.id === categoryId ? updatedCategory : cat)
        );
        return true;
      } catch (error) {
        console.error('Erro ao editar categoria:', error);
        return false;
      }
    }
    return false;
  };

  // Remover categoria
  const removeCategory = (categoryId) => {
    if (!currentUser) return { success: false, reason: 'no_user' };
    
    try {
      // Verificar se a categoria está sendo usada em transações
      const allTransactions = transactionStorage.getAll();
      const categoryInUse = allTransactions.some(transaction => 
        transaction.category === categories.find(cat => cat.id === categoryId)?.name
      );
      
      if (categoryInUse) {
        return { success: false, reason: 'used' };
      }
      
      categoryStorage.delete(categoryId);
      setCategories(prev => prev.filter(cat => cat.id !== categoryId));
      return { success: true };
    } catch (error) {
      console.error('Erro ao remover categoria:', error);
      return { success: false, reason: 'error' };
    }
  };

  // Resetar para categorias padrão
  const resetToDefault = () => {
    if (!currentUser) return;
    
    try {
      // Deletar todas as categorias existentes
      categories.forEach(cat => categoryStorage.delete(cat.id));
      
      // Criar categorias padrão
      const newCategories = [];
      const defaultCategories = getDefaultCategories();
      defaultCategories.forEach(category => {
        const newCategory = categoryStorage.add(category);
        newCategories.push(newCategory);
      });
      
      setCategories(newCategories);
    } catch (error) {
      console.error('Erro ao resetar categorias:', error);
    }
  };

  const value = {
    categories,
    loading,
    addCategory,
    editCategory,
    removeCategory,
    resetToDefault,
    defaultCategories: getDefaultCategories()
  };

  return (
    <CategoriesContext.Provider value={value}>
      {children}
    </CategoriesContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useCategories = () => {
  const context = useContext(CategoriesContext);
  if (!context) {
    throw new Error('useCategories deve ser usado dentro de um CategoriesProvider');
  }
  return context;
};

export default CategoriesContext;