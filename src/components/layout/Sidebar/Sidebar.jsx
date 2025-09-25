// Arquivo: src/components/layout/Sidebar/Sidebar.jsx (VERSÃO COMPLETA)
import React from 'react';
import { NavLink } from 'react-router-dom';
import './Sidebar.css';
import { BiHomeAlt, BiTransfer, BiLineChart, BiCog, BiTargetLock, BiWallet, BiBarChart, BiLogOut, BiUser } from 'react-icons/bi';
import { useAuth } from '../../../context/AuthContext';
import logo from '../../../assets/images/logo1.jpg';

const Sidebar = ({ isMobileOpen, onClose }) => {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Erro ao fazer logout:', error);
    }
  };

  return (
    <>
      {isMobileOpen && <div className="sidebar-backdrop" onClick={onClose}></div>}
      
      <aside className={`sidebar ${isMobileOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <img src={logo} alt="Logo da Marca" className="sidebar-logo" />
        </div>
        <nav className="sidebar-nav">
          <ul>
            <li className="animate-slide-in-left" style={{ animationDelay: '0.1s' }}>
              <NavLink to="/" onClick={onClose} className="hover-scale">
                <BiHomeAlt className="icon" /> Dashboard
              </NavLink>
            </li>
            <li className="animate-slide-in-left" style={{ animationDelay: '0.2s' }}>
              <NavLink to="/transacoes" onClick={onClose} className="hover-scale">
                <BiTransfer className="icon" /> Transações
              </NavLink>
            </li>
            <li className="animate-slide-in-left" style={{ animationDelay: '0.3s' }}>
              <NavLink to="/metas" onClick={onClose} className="hover-scale">
                <BiTargetLock className="icon" /> Metas
              </NavLink>
            </li>
            <li className="animate-slide-in-left" style={{ animationDelay: '0.4s' }}>
              <NavLink to="/analytics" onClick={onClose} className="hover-scale">
                <BiBarChart className="icon" /> Analytics
              </NavLink>
            </li>
            <li className="animate-slide-in-left" style={{ animationDelay: '0.7s' }}>
              <NavLink to="/configuracoes" onClick={onClose} className="hover-scale">
                <BiCog className="icon" /> Configurações
              </NavLink>
            </li>
          </ul>
        </nav>
        
        <div className="sidebar-footer">
          <div className="user-info-mobile">
            <div className="user-details">
              <BiUser className="user-icon" />
              <div className="user-text">
                <p className="user-name-mobile">{user?.displayName || 'Usuário'}</p>
                <p className="user-email-mobile">{user?.email}</p>
              </div>
            </div>
            <button className="logout-button-mobile" onClick={handleLogout}>
              <BiLogOut />
              <span>Sair</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;