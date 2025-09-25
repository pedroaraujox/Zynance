// Arquivo: src/components/forms/TransactionForm/TransactionForm.jsx (VERSÃO CORRIGIDA)
import React, { useState, useEffect } from 'react';
import './TransactionForm.css';
import { useCurrencyInput } from '../../../hooks/useCurrencyInput';
import { getTodayDate } from '../../../utils/formatters';
import { useCategories } from '../../../context/CategoriesContext';
import { TransactionValidation, useFormValidation } from '../../../utils/formValidation';
import { useNotification } from '../../NotificationSystem/NotificationSystem';

const TransactionForm = ({ onClose, onSave, initialData }) => {
  const { showError, showSuccess } = useNotification();
  const { errors, validateForm, clearErrors, getFieldError } = useFormValidation();
  
  const [type, setType] = useState('despesa');
  const [description, setDescription] = useState('');
  // AGORA PEGAMOS O 4º ELEMENTO CORRETAMENTE
  const [formattedAmount, handleAmountChange, rawAmount, setAmountRaw] = useCurrencyInput(0);
  const [date, setDate] = useState(getTodayDate());
  const [category, setCategory] = useState('');
  const { categories } = useCategories();

  useEffect(() => {
    if (initialData) {
      setType(initialData.type);
      setDescription(initialData.description);
      // USAMOS A FUNÇÃO CORRETA AQUI
      setAmountRaw(initialData.amount);
      setDate(initialData.date);
      setCategory(initialData.categoryId || '');
    } else {
      setType('despesa');
      setDescription('');
      setAmountRaw(0);
      setDate(getTodayDate());
      setCategory('');
    }
  }, [initialData, setAmountRaw]);

  const handleSubmit = (event) => {
    event.preventDefault();
    
    // Validar formulário usando o sistema de validação
    const validator = TransactionValidation.validate(
      description, 
      rawAmount, 
      date, 
      category, 
      categories
    );

    if (!validateForm(validator)) {
      showError(validator.getAllErrorsAsString());
      return;
    }
    
    // Debug logs
    console.log('Form data before save:', {
      type,
      description,
      amount: rawAmount,
      date,
      category,
      categoryId: parseInt(category)
    });
    
    // Criar objeto de dados sem incluir id para novas transações
    const dataToSave = { 
      type, 
      description, 
      amount: rawAmount, 
      date, 
      categoryId: category // Manter como string
    };
    
    // Adicionar id apenas se estivermos editando
    if (initialData && initialData.id) {
      dataToSave.id = initialData.id;
    }
    
    console.log('Data to save:', dataToSave);
    
    try {
      onSave(dataToSave);
      showSuccess(initialData ? 'Transação atualizada com sucesso!' : 'Transação criada com sucesso!');
      // Garantir que o modal feche após salvar
      onClose();
    } catch (error) {
      showError('Erro ao salvar transação');
    }
  };

  return (
    <form className="transaction-form" onSubmit={handleSubmit}>
      <div className="form-group type-selector">
        <button type="button" className={`type-btn ${type === 'despesa' ? 'active' : ''}`} onClick={() => setType('despesa')}>Despesa</button>
        <button type="button" className={`type-btn ${type === 'receita' ? 'active' : ''}`} onClick={() => setType('receita')}>Receita</button>
      </div>

      <div className="form-group">
        <label htmlFor="description">Descrição</label>
        <input 
          type="text" 
          id="description" 
          placeholder="Ex: Almoço no restaurante" 
          value={description} 
          onChange={(e) => {
            setDescription(e.target.value);
            clearErrors();
          }}
          className={getFieldError('description') ? 'error' : ''}
        />
        {getFieldError('description') && (
          <span className="field-error">{getFieldError('description')}</span>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="amount">Valor</label>
        <input 
          type="text" 
          inputMode="decimal"
          id="amount" 
          placeholder="R$ 0,00" 
          value={formattedAmount}
          onChange={(e) => {
            handleAmountChange(e);
            clearErrors();
          }}
          className={getFieldError('amount') ? 'error' : ''}
        />
        {getFieldError('amount') && (
          <span className="field-error">{getFieldError('amount')}</span>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="date">Data</label>
        <input 
          type="date" 
          id="date" 
          value={date} 
          onChange={(e) => {
            setDate(e.target.value);
            clearErrors();
          }}
          className={getFieldError('date') ? 'error' : ''}
        />
        {getFieldError('date') && (
          <span className="field-error">{getFieldError('date')}</span>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="category">Categoria</label>
        <select 
          id="category" 
          value={category} 
          onChange={(e) => {
            setCategory(e.target.value);
            clearErrors();
          }}
          className={getFieldError('category') ? 'error' : ''}
        >
          <option value="">Selecione uma categoria</option>
          {categories.map(cat => (
            <option key={cat.id} value={cat.id}>{cat.name}</option>
          ))}
        </select>
        {getFieldError('category') && (
          <span className="field-error">{getFieldError('category')}</span>
        )}
      </div>

      <div className="form-actions">
        <button type="button" className="btn btn-secondary hover-scale click-effect" onClick={onClose}>Cancelar</button>
        <button type="submit" className="btn btn-primary hover-scale click-effect">Salvar</button>
      </div>
    </form>
  );
};

export default TransactionForm;