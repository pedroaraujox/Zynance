// Arquivo: src/pages/Dashboard/components/RecentTransactions/RecentTransactions.jsx (VERSÃO ATUALIZADA)
import React from 'react';
import './RecentTransactions.css';
import { formatCurrency } from '../../../../utils/formatters';

// Mapa de cores para as categorias (idêntico ao da outra tabela)
const categoryColors = {
  moradia: '#F97316',   // Orange
  alimentacao: '#EF4444', // Red
  transporte: '#3B82F6', // Blue
  lazer: '#A855F7',     // Purple
  saude: '#EC4899',     // Pink
  renda: '#10B981',      // Green
  metas: '#6366F1',     // Indigo
  outro: '#64748B',     // Slate
};

const RecentTransactions = React.memo(({ transactions = [] }) => {
  return (
    <div className="recent-transactions-container">
      <h3 className="transactions-title">Últimos Lançamentos</h3>
      <div className="table-wrapper"> {/* Wrapper para o scroll */}
        <table className="transactions-table">
          <thead>
            <tr>
              <th>Descrição</th>
              <th>Data</th>
              <th>Categoria</th>
              <th className="align-right">Valor</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((transaction, index) => {
              const tagColor = categoryColors[transaction.category] || categoryColors.outro;
              return (
                <tr key={transaction.id} className="animate-fade-in" style={{ animationDelay: `${index * 0.1}s` }}>
                  <td>{transaction.description}</td>
                  <td>{new Date(transaction.date + 'T00:00:00-03:00').toLocaleDateString('pt-BR')}</td>
                  <td>
                    <span 
                      className="category-tag"
                      style={{ backgroundColor: `${tagColor}20`, color: tagColor }}
                    >
                      {transaction.category}
                    </span>
                  </td>
                  <td className={`align-right ${transaction.type === 'receita' ? 'valor-receita' : 'valor-despesa'}`}>
                    {transaction.type === 'receita' ? '+ ' : '- '}
                    {formatCurrency(transaction.amount)}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
});

RecentTransactions.displayName = 'RecentTransactions';

export default RecentTransactions;