// Arquivo: src/components/forms/AddFundsForm/AddFundsForm.jsx (VERSÃO ATUALIZADA)
import React from 'react';
import './AddFundsForm.css';
import { useTransactions } from '../../../context/TransactionsContext';
import { useCurrencyInput } from '../../../hooks/useCurrencyInput'; // 1. IMPORTANDO

const AddFundsForm = ({ onClose, onSave, goalName }) => {
  const { saldoTotal } = useTransactions();
  // 2. SUBSTITUINDO
  const [formattedAmount, handleAmountChange, rawAmount] = useCurrencyInput(0);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (rawAmount <= 0) {
      alert('Por favor, insira um valor válido.');
      return;
    }
    if (rawAmount > saldoTotal) {
      alert(`Saldo insuficiente! Você não pode guardar um valor maior que o seu saldo atual de R$ ${saldoTotal.toFixed(2)}.`);
      return;
    }
    onSave(rawAmount); // 3. USANDO VALOR REAL
    onClose();
  };

  return (
    <form className="add-funds-form" onSubmit={handleSubmit}>
      <p className="form-description">
        Quanto você deseja guardar para a meta <strong>"{goalName}"</strong>?
      </p>
      <div className="form-group">
        <label htmlFor="fund-amount">Valor a Guardar</label>
        {/* 4. ATUALIZANDO O INPUT */}
        <input
          type="text"
          inputMode="decimal"
          id="fund-amount"
          placeholder="R$ 0,00"
          value={formattedAmount}
          onChange={handleAmountChange}
          autoFocus
        />
      </div>
      <div className="form-actions">
        <button type="button" className="btn-cancel hover-scale click-effect" onClick={onClose}>Cancelar</button>
        <button type="submit" className="btn-save hover-scale click-effect">Confirmar</button>
      </div>
    </form>
  );
};

export default AddFundsForm;