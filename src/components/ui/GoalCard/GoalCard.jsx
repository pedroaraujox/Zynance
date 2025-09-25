// Arquivo: src/components/ui/GoalCard/GoalCard.jsx (VERSÃO ATUALIZADA)
import React, { useState } from 'react';
import './GoalCard.css';
import { formatCurrency, getTodayDate } from '../../../utils/formatters';
import Modal from '../Modal/Modal';
import AddFundsForm from '../../forms/AddFundsForm/AddFundsForm';
import SimulationForm from '../../forms/SimulationForm/SimulationForm';
import GoalForm from '../../forms/GoalForm/GoalForm';
import { useGoals } from '../../../context/GoalsContext';
import { useTransactions } from '../../../context/TransactionsContext';
// Importando ícones
import { BiPlus, BiTimeFive, BiInfoCircle, BiSolidTrophy, BiPencil, BiTrash } from 'react-icons/bi';

const GoalCard = ({ goal }) => {
  const { addFundsToGoal, updateGoal, deleteGoal } = useGoals();
  const { addTransaction } = useTransactions();
  
  const [isAddFundsModalOpen, setIsAddFundsModalOpen] = useState(false);
  const [isSimModalOpen, setIsSimModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [simulationResult, setSimulationResult] = useState('');

  const { id, name, amountSaved, totalAmount } = goal;
  const progress = totalAmount > 0 ? (amountSaved / totalAmount) * 100 : 0;

  // 2. LÓGICA PARA VERIFICAR SE A META FOI CONCLUÍDA
  const isCompleted = progress >= 100;

  const handleSaveFunds = (amount) => {
    addFundsToGoal(id, amount);
    addTransaction({
      type: 'despesa',
      description: `Economia para a meta: ${name}`,
      amount: amount,
      date: getTodayDate(),
      category: 'metas',
    });
  };
  
  const handleSimulate = (monthlyAmount) => {
    const remainingAmount = totalAmount - amountSaved;
    if (remainingAmount <= 0) {
      setSimulationResult('🎉 Você já alcançou esta meta!');
      return;
    }
    const monthsNeeded = Math.ceil(remainingAmount / monthlyAmount);
    const years = Math.floor(monthsNeeded / 12);
    const months = monthsNeeded % 12;

    let resultText = 'Levará aproximadamente ';
    if (years > 0) resultText += `${years} ano(s) `;
    if (months > 0) resultText += `${months} mes(es)`;
    
    setSimulationResult(resultText.trim() + ' para alcançar sua meta.');
    setIsSimModalOpen(true);
  };
  
  // Funções para editar e excluir metas
  const handleEdit = () => {
    setIsEditModalOpen(true);
  };
  
  const handleUpdate = (updatedGoalData) => {
    // Preserva o ID e o valor já economizado
    updateGoal({
      ...updatedGoalData,
      id,
      amountSaved
    });
    setIsEditModalOpen(false);
  };
  
  const handleDelete = () => {
    if (window.confirm(`Tem certeza que deseja excluir a meta "${name}"?`)) {
      deleteGoal(id);
    }
  };

  return (
    <>
      {/* 3. ADICIONANDO UMA CLASSE CONDICIONAL AO CARD */}
      <div className={`goal-card ${isCompleted ? 'completed' : ''} animate-scale-in hover-lift`}>
        <div className="goal-card-header">
          <h3 className="goal-name">{name}</h3>
          <div className="goal-actions">
            <button className="btn btn-ghost btn-sm btn-icon hover-scale click-effect" onClick={handleEdit} title="Editar meta">
              <BiPencil />
            </button>
            <button className="btn btn-danger btn-sm btn-icon hover-scale click-effect" onClick={handleDelete} title="Excluir meta">
              <BiTrash />
            </button>
          </div>
          <span className="goal-progress-text">{progress.toFixed(0)}%</span>
        </div>
        <div className="progress-bar-container">
          <div className="progress-bar" style={{ width: `${progress}%` }}></div>
        </div>
        <div className="goal-card-footer">
          <div>
            <span className="amount-saved">{formatCurrency(amountSaved)}</span>
            <span className="total-amount"> de {formatCurrency(totalAmount)}</span>
          </div>
          {/* 4. RENDERIZAÇÃO CONDICIONAL: OU OS BOTÕES, OU A MENSAGEM */}
          {!isCompleted ? (
            <div className="goal-actions">
              <button className="btn btn-outline btn-sm" onClick={() => setIsSimModalOpen(true)}>
                <BiTimeFive /> Simular
              </button>
              <button className="btn btn-primary btn-sm" onClick={() => setIsAddFundsModalOpen(true)}>
                <BiPlus /> Guardar
              </button>
            </div>
          ) : (
            <div className="goal-completed-badge">
              <BiSolidTrophy /> Concluído!
            </div>
          )}
        </div>
        {simulationResult && !isCompleted && (
          <div className="simulation-result">
            <BiInfoCircle /> {simulationResult}
          </div>
        )}
      </div>

      <Modal isOpen={isAddFundsModalOpen} onClose={() => setIsAddFundsModalOpen(false)} title="Guardar Dinheiro">
        <AddFundsForm 
          onClose={() => setIsAddFundsModalOpen(false)} 
          onSave={handleSaveFunds}
          goalName={name}
        />
      </Modal>

      <Modal isOpen={isSimModalOpen} onClose={() => setIsSimModalOpen(false)} title="Simular Tempo para Meta">
        <SimulationForm
          onClose={() => setIsSimModalOpen(false)}
          onSimulate={handleSimulate}
          goalName={name}
        />
      </Modal>

      <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="Editar Meta">
        <GoalForm 
          onClose={() => setIsEditModalOpen(false)} 
          onSave={handleUpdate}
          initialData={{
            name,
            totalAmount
          }}
          isEditing={true}
        />
      </Modal>
    </>
  );
};

export default GoalCard;