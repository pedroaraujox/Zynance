// Arquivo: src/components/forms/GoalForm/GoalForm.jsx (VERSÃO ATUALIZADA)
import React, { useState, useEffect } from 'react';
import { useGoals } from '../../../context/GoalsContext';
import { useCurrencyInput } from '../../../hooks/useCurrencyInput';
import { GoalValidation, useFormValidation } from '../../../utils/formValidation';
import { useNotification } from '../../../components/NotificationSystem/NotificationSystem';
import './GoalForm.css';

const GoalForm = ({ onClose, onSave, initialData = {}, isEditing = false }) => {
  const { addGoal } = useGoals();
  const { showError, showSuccess } = useNotification();
  const { errors, validateForm, clearErrors, getFieldError } = useFormValidation();
  
  const [name, setName] = useState(initialData.name || '');
  const [formattedTotalAmount, handleTotalAmountChange, rawTotalAmount] = useCurrencyInput(initialData.totalAmount || 0);
  
  useEffect(() => {
    if (initialData.name) {
      setName(initialData.name);
    }
  }, [initialData]);

  const handleSubmit = (event) => {
    event.preventDefault();
    
    // Validar formulário usando o sistema de validação
    const validator = GoalValidation.validate(name, rawTotalAmount);

    if (!validateForm(validator)) {
      showError(validator.getAllErrorsAsString());
      return;
    }

    const goalData = {
      name,
      totalAmount: rawTotalAmount,
    };

    try {
      if (isEditing && onSave) {
        onSave(goalData);
        showSuccess('Meta atualizada com sucesso!');
      } else {
        addGoal(goalData);
        showSuccess('Meta criada com sucesso!');
      }
      
      onClose();
    } catch (error) {
      showError('Erro ao salvar meta');
    }
  };

  return (
    <form className="goal-form" onSubmit={handleSubmit}>
      <div className="form-group">
        <label htmlFor="goal-name">Nome da Meta</label>
        <input
          type="text"
          id="goal-name"
          placeholder="Ex: Viagem para a Europa"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            clearErrors();
          }}
          className={getFieldError('name') ? 'error' : ''}
        />
        {getFieldError('name') && (
          <span className="field-error">{getFieldError('name')}</span>
        )}
      </div>
      <div className="form-group">
        <label htmlFor="goal-total-amount">Valor Total</label>
        {/* 4. ATUALIZANDO O INPUT */}
        <input
          type="text"
          inputMode="decimal"
          id="goal-total-amount"
          placeholder="R$ 0,00"
          value={formattedTotalAmount}
          onChange={(e) => {
            handleTotalAmountChange(e);
            clearErrors();
          }}
          className={getFieldError('totalAmount') ? 'error' : ''}
        />
        {getFieldError('totalAmount') && (
          <span className="field-error">{getFieldError('totalAmount')}</span>
        )}
      </div>
      <div className="form-actions">
        <button type="button" className="btn-cancel hover-scale click-effect" onClick={onClose}>Cancelar</button>
        <button type="submit" className="btn-save hover-scale click-effect">Salvar Meta</button>
      </div>
    </form>
  );
};

export default GoalForm;