// Arquivo: src/hooks/useCurrencyInput.js (VERSÃO CORRIGIDA)
import { useState, useCallback } from 'react';

const format = (value) => {
  // Garantir que o valor seja um número antes de formatar
  const numberValue = typeof value === 'number' ? value : 0;
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 2,
  }).format(numberValue);
};

export const useCurrencyInput = (initialValue = 0) => {
  const [rawValue, setRawValue] = useState(initialValue);
  
  // Usamos useCallback para garantir que a função não seja recriada desnecessariamente
  const setValue = useCallback((value) => {
    setRawValue(value);
  }, []);
  
  const formattedValue = format(rawValue);

  const handleChange = (event) => {
    const userInput = event.target.value.replace(/\D/g, '');
    if (userInput === '') {
      setValue(0);
      return;
    }
    const numberValue = parseInt(userInput, 10) / 100;
    setValue(numberValue);
  };

  // AGORA RETORNAMOS 4 ELEMENTOS, INCLUINDO A FUNÇÃO 'setValue'
  return [formattedValue, handleChange, rawValue, setValue];
};