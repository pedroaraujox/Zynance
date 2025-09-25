// Arquivo: src/pages/Transactions/Transactions.jsx (VERSÃO CORRIGIDA)
import React, { useState } from 'react';
import './Transactions.css';
import { BiPlus, BiSearch, BiFilterAlt, BiCalendar, BiDollarCircle, BiSortAlt2 } from 'react-icons/bi';
import Modal from '../../components/ui/Modal/Modal';
import TransactionForm from '../../components/forms/TransactionForm/TransactionForm';
import TransactionsTable from './components/TransactionsTable/TransactionsTable';
import SearchAndFilters from '../../components/ui/SearchAndFilters/SearchAndFilters';
import { useTransactions } from '../../context/TransactionsContext';
import { useCategories } from '../../context/CategoriesContext';


const Transactions = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [amountRange, setAmountRange] = useState({ min: '', max: '' });
  const [sortBy, setSortBy] = useState('date');
  const [sortOrder, setSortOrder] = useState('desc');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  
  const { 
    transactions, 
    addTransaction, 
    updateTransaction, 
    deleteTransaction,
    searchTransactions,
    filterTransactions
  } = useTransactions();
  const { categories } = useCategories();
  
  // Aplicar filtros avançados usando as funções do contexto
  const filteredTransactions = React.useMemo(() => {
    let result = [...transactions];

    // Busca por termo
    if (searchTerm) {
      result = searchTransactions(searchTerm);
    }

    // Aplicar filtros
    const filters = {};
    if (filterType !== 'all') filters.type = filterType;
    if (filterCategory !== 'all') filters.categoryId = filterCategory;
    if (dateRange.start) filters.startDate = dateRange.start;
    if (dateRange.end) filters.endDate = dateRange.end;
    if (amountRange.min) filters.minAmount = parseFloat(amountRange.min);
    if (amountRange.max) filters.maxAmount = parseFloat(amountRange.max);

    if (Object.keys(filters).length > 0) {
      result = filterTransactions(filters);
    }

    // Ordenação
    result.sort((a, b) => {
      let aValue, bValue;
      
      switch (sortBy) {
        case 'date':
          aValue = new Date(a.date);
          bValue = new Date(b.date);
          break;
        case 'amount':
          aValue = a.amount;
          bValue = b.amount;
          break;
        case 'description':
          aValue = a.description.toLowerCase();
          bValue = b.description.toLowerCase();
          break;
        case 'category': {
          const categoryA = categories.find(c => c.id === a.categoryId)?.name || '';
          const categoryB = categories.find(c => c.id === b.categoryId)?.name || '';
          aValue = categoryA.toLowerCase();
          bValue = categoryB.toLowerCase();
          break;
        }
        default:
          aValue = a.id;
          bValue = b.id;
      }

      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    return result;
  }, [transactions, searchTerm, filterType, filterCategory, dateRange, amountRange, sortBy, sortOrder, searchTransactions, filterTransactions, categories]);

  // Estatísticas das transações filtradas
  const stats = React.useMemo(() => {
    const income = filteredTransactions
      .filter(t => t.type === 'receita')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const expenses = filteredTransactions
      .filter(t => t.type === 'despesa')
      .reduce((sum, t) => sum + t.amount, 0);

    return {
      totalIncome: income,
      totalExpenses: expenses,
      balance: income - expenses,
      count: filteredTransactions.length
    };
  }, [filteredTransactions]);

  const clearFilters = () => {
    setSearchTerm('');
    setFilterType('all');
    setFilterCategory('all');
    setDateRange({ start: '', end: '' });
    setAmountRange({ min: '', max: '' });
    setSortBy('date');
    setSortOrder('desc');
  };

  const handleExportData = (format) => {
    console.log('handleExportData called with format:', format);
    console.log('filteredTransactions:', filteredTransactions);
    
    const dataToExport = filteredTransactions.map(transaction => ({
      ...transaction,
      category: categories.find(c => c.id === transaction.categoryId)?.name || 'Outro'
    }));

    console.log('dataToExport:', dataToExport);

    if (format === 'csv') {
      // Implementação local de exportação CSV
      const csvHeader = 'Data,Descrição,Categoria,Tipo,Valor\n';
      const csvData = dataToExport.map(transaction => {
        const date = new Date(transaction.date).toLocaleDateString('pt-BR');
        const value = transaction.type === 'receita' ? transaction.amount : -transaction.amount;
        return `${date},"${transaction.description}","${transaction.category}","${transaction.type}",${value}`;
      }).join('\n');

      const csvContent = csvHeader + csvData;
      console.log('CSV content:', csvContent);
      
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      
      if (link.download !== undefined) {
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `transacoes_filtradas_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        console.log('CSV export completed');
      }
    } else if (format === 'json') {
      // Implementação local de exportação JSON
      const jsonData = {
        exportDate: new Date().toISOString(),
        totalTransactions: dataToExport.length,
        transactions: dataToExport
      };

      console.log('JSON data:', jsonData);

      const blob = new Blob([JSON.stringify(jsonData, null, 2)], { type: 'application/json' });
      const link = document.createElement('a');
      
      if (link.download !== undefined) {
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `transacoes_filtradas_${new Date().toISOString().split('T')[0]}.json`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        console.log('JSON export completed');
      }
    }
  };

  const handleOpenModal = () => {
    console.log('handleOpenModal: Abrindo modal...');
    console.log('handleOpenModal: Estado atual isModalOpen:', isModalOpen);
    setIsModalOpen(true);
    console.log('handleOpenModal: setIsModalOpen(true) executado');
  };
  
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingTransaction(null);
  };

  const handleSaveTransaction = (transactionData) => {
    if (editingTransaction) {
      updateTransaction(editingTransaction.id, transactionData);
    } else {
      addTransaction(transactionData);
    }
    handleCloseModal();
  };

  const handleEdit = (transaction) => {
    console.log('handleEdit chamado com:', transaction);
    console.log('Estado atual isModalOpen:', isModalOpen);
    console.log('Estado atual editingTransaction:', editingTransaction);
    
    setEditingTransaction(transaction);
    console.log('setEditingTransaction executado');
    
    handleOpenModal();
    console.log('handleOpenModal executado');
    
    // Verificar se o estado foi atualizado
    setTimeout(() => {
      console.log('Estado após timeout - isModalOpen:', isModalOpen);
      console.log('Estado após timeout - editingTransaction:', editingTransaction);
    }, 100);
  };

  const handleDelete = (transactionId) => {
    if (window.confirm('Tem certeza que deseja excluir esta transação?')) {
      deleteTransaction(transactionId);
    }
  };

  return (
    <div className="transactions-page">
      <div className="transactions-header">
        <h1 className="page-title">Minhas Transações</h1>
        <button className="btn btn-primary hover-scale click-effect" onClick={handleOpenModal}>
          <BiPlus className="icon" /> Adicionar Nova Transação
        </button>
      </div>

      {/* Estatísticas das transações filtradas */}
      <div className="transactions-stats">
        <div className="stat-card">
          <div className="stat-icon income">
            <BiDollarCircle />
          </div>
          <div className="stat-info">
            <span className="stat-label">Total Receitas</span>
            <span className="stat-value income">
              R$ {stats.totalIncome.toLocaleString('pt-BR', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
              })}
            </span>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon expense">
            <BiDollarCircle />
          </div>
          <div className="stat-info">
            <span className="stat-label">Total Despesas</span>
            <span className="stat-value expense">
              R$ {stats.totalExpenses.toLocaleString('pt-BR', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
              })}
            </span>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon balance">
            <BiDollarCircle />
          </div>
          <div className="stat-info">
            <span className="stat-label">Saldo</span>
            <span className={`stat-value ${stats.balance >= 0 ? 'income' : 'expense'}`}>
              R$ {stats.balance.toLocaleString('pt-BR', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
              })}
            </span>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon count">
            <BiSearch />
          </div>
          <div className="stat-info">
            <span className="stat-label">Transações</span>
            <span className="stat-value">{stats.count}</span>
          </div>
        </div>
      </div>
      
      <SearchAndFilters
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        filterType={filterType}
        onFilterTypeChange={setFilterType}
        filterCategory={filterCategory}
        onFilterCategoryChange={setFilterCategory}
        dateRange={dateRange}
        onDateRangeChange={setDateRange}
        amountRange={amountRange}
        onAmountRangeChange={setAmountRange}
        sortBy={sortBy}
        onSortByChange={setSortBy}
        sortOrder={sortOrder}
        onSortOrderChange={setSortOrder}
        categories={categories}
        onClearFilters={clearFilters}
        onExportData={handleExportData}
        showAdvanced={showAdvancedFilters}
        onToggleAdvanced={() => setShowAdvancedFilters(!showAdvancedFilters)}
      />
      
      <Modal 
        isOpen={isModalOpen} 
        onClose={handleCloseModal} 
        title={editingTransaction ? 'Editar Transação' : 'Nova Transação'}
      >
        <TransactionForm 
          onClose={handleCloseModal}
          onSave={handleSaveTransaction}
          initialData={editingTransaction}
        />
      </Modal>

      <TransactionsTable 
        transactions={filteredTransactions}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />
    </div>
  );
};

export default Transactions;