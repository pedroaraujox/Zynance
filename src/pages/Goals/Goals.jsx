// Arquivo: src/pages/Goals/Goals.jsx (VERSÃO ATUALIZADA)
import React, { useState } from 'react';
import './Goals.css';
import { BiPlus } from 'react-icons/bi';
import { useGoals } from '../../context/GoalsContext';
import Modal from '../../components/ui/Modal/Modal';
import GoalForm from '../../components/forms/GoalForm/GoalForm';
import GoalCard from '../../components/ui/GoalCard/GoalCard';

const Goals = () => {
  const { goals } = useGoals();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleOpenModal = () => setIsModalOpen(true);
  const handleCloseModal = () => setIsModalOpen(false);

  return (
    <div className="goals-page">
      <div className="goals-header">
        <h1 className="page-title">Minhas Metas</h1>
        <button className="btn btn-primary" onClick={handleOpenModal}>
          <BiPlus className="icon" />
          Adicionar Nova Meta
        </button>
      </div>

      <Modal isOpen={isModalOpen} onClose={handleCloseModal} title="Nova Meta Financeira">
        <GoalForm onClose={handleCloseModal} />
      </Modal>

      <div className="goals-container">
        {goals.length === 0 ? (
          <p className="empty-message">Você ainda não cadastrou nenhuma meta. Comece a sonhar!</p>
        ) : (
          goals.map(goal => <GoalCard key={goal.id} goal={goal} />)
        )}
      </div>
    </div>
  ) ;
};

export default Goals;