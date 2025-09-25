// Arquivo: src/components/forms/SimulationForm/SimulationForm.jsx (VERSÃO ATUALIZADA)
import React from 'react';
import './SimulationForm.css';
import { useCurrencyInput } from '../../../hooks/useCurrencyInput'; // 1. IMPORTANDO

const SimulationForm = ({ onClose, onSimulate, goalName }) => {
  // 2. SUBSTITUINDO
  const [formattedMonthlyAmount, handleMonthlyAmountChange, rawMonthlyAmount] = useCurrencyInput(0);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (rawMonthlyAmount <= 0) {
      alert('Por favor, insira um valor mensal válido.');
      return;
    }
    onSimulate(rawMonthlyAmount); // 3. USANDO VALOR REAL
    onClose();
  };

  return (
    <form className="simulation-form" onSubmit={handleSubmit}>
      <p className="form-description">
        Para a meta <strong>"{goalName}"</strong>, quanto você planeja guardar por mês?
      </p>
      <div className="form-group">
        <label htmlFor="monthly-amount">Valor Mensal</label>
        {/* 4. ATUALIZANDO O INPUT */}
        <input
          type="text"
          inputMode="decimal"
          id="monthly-amount"
          placeholder="R$ 0,00"
          value={formattedMonthlyAmount}
          onChange={handleMonthlyAmountChange}
          autoFocus
        />
      </div>
      <div className="form-actions">
        <button type="button" className="btn-cancel" onClick={onClose}>Cancelar</button>
        <button type="submit" className="btn-save">Calcular Tempo</button>
      </div>
    </form>
  );
};

export default SimulationForm;