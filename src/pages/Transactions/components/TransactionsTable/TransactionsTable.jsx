// Arquivo: src/pages/Transactions/components/TransactionsTable/TransactionsTable.jsx (CÓDIGO COMPLETO)
import React from 'react';
import './TransactionsTable.css';
import { formatCurrency } from '../../../../utils/formatters';
import { BiPencil, BiTrash } from 'react-icons/bi';
import { useCategories } from '../../../../context/CategoriesContext';

const categoryColors = {
  moradia: '#F97316',
  alimentacao: '#EF4444',
  transporte: '#3B82F6',
  lazer: '#A855F7',
  saude: '#EC4899',
  renda: '#10B981',
  metas: '#6366F1',
  outro: '#64748B',
};

const TransactionsTable = ({ transactions, onEdit, onDelete }) => {
  const { categories } = useCategories();
  
  if (transactions.length === 0) {
    return <p className="empty-message">Nenhuma transação cadastrada ainda.</p>;
  }

  return (
    <div className="transactions-table-container">
      <table className="transactions-table">
        <thead>
          <tr>
            <th>Descrição</th>
            <th>Data</th>
            <th>Categoria</th>
            <th className="align-right">Valor</th>
            <th className="actions-header">Ações</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((transaction) => {
            const category = categories.find(c => c.id === transaction.categoryId);
            const categoryName = category ? category.name : 'Outro';
            const tagColor = categoryColors[categoryName.toLowerCase()] || categoryColors.outro;
            return (
              <tr key={transaction.id}>
                <td>{transaction.description}</td>
                <td>{new Date(transaction.date + 'T00:00:00-03:00').toLocaleDateString('pt-BR')}</td>
                <td>
                  <span 
                    className="category-tag" 
                    style={{ backgroundColor: `${tagColor}20`, color: tagColor }}
                  >
                    {categoryName}
                  </span>
                </td>
                <td className={`align-right ${transaction.type === 'receita' ? 'valor-receita' : 'valor-despesa'}`}>
                  {transaction.type === 'receita' ? '+ ' : '- '}
                  {formatCurrency(transaction.amount)}
                </td>
                <td className="actions-cell">
                  <button className="btn btn-ghost btn-sm btn-icon hover-scale click-effect" onClick={() => onEdit(transaction)}>
                    <BiPencil />
                  </button>
                  <button className="btn btn-danger btn-sm btn-icon hover-scale click-effect" onClick={() => onDelete(transaction.id)}>
                    <BiTrash />
                  </button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  );
};

export default TransactionsTable;