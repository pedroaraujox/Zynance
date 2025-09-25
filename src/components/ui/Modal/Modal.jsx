// Arquivo: src/components/ui/Modal/Modal.jsx
import React from 'react';
import './Modal.css';
import { BiX } from 'react-icons/bi';

const Modal = ({ isOpen, onClose, title, children }) => {
  console.log('Modal renderizado com props:', { isOpen, title, hasChildren: !!children });
  
  if (!isOpen) {
    console.log('Modal não está aberto, retornando null');
    return null;
  }

  console.log('Modal está aberto, renderizando conteúdo');

  return (
    <div className="modal-backdrop modal-backdrop-enter modal-backdrop-enter-active" onClick={onClose}>
      <div className="modal-content modal-enter modal-enter-active" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{title}</h2>
          <button onClick={onClose} className="close-btn hover-scale click-effect">
            <BiX />
          </button>
        </div>
        <div className="modal-body">
          {children}
        </div>
      </div>
    </div>
  );
};

export default Modal;