// Arquivo: src/utils/formatters.js (VERSÃO ATUALIZADA)

export const formatCurrency = (value) => {
  if (typeof value !== 'number') {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(0);
  }
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
};

// NOVA FUNÇÃO ADICIONADA
export const getTodayDate = () => {
  return new Date().toISOString().split('T')[0];
};