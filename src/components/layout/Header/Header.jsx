// Arquivo: src/components/layout/Header/Header.jsx (VERSÃO COMPLETA)
import React, { useState } from 'react';
import './Header.css';
import { BiMenu, BiUser, BiLogOut } from 'react-icons/bi';
import { useAuth } from '../../../context/AuthContext';
import logo from '../../../assets/images/logo1.jpg';

const Header = ({ onMenuClick }) => {
  const { user, logout } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Erro ao fazer logout:', error);
    }
  };

  const toggleUserMenu = () => {
    setShowUserMenu(!showUserMenu);
  };

  return (
    <header className="mobile-header">
      {/* Logo apenas no mobile */}
      <img src={logo} alt="Logo da Marca" className="mobile-logo mobile-only" />
      <div className="header-actions">
        {/* Menu do usuário - apenas no desktop */}
        <div className="user-menu-container desktop-only">
          <button className="user-button" onClick={toggleUserMenu}>
            <BiUser />
            <span className="user-name">{user?.displayName || user?.email}</span>
          </button>
          
          {showUserMenu && (
            <div className="user-dropdown">
              <div className="user-info">
                <p className="user-email">{user?.email}</p>
                {user?.displayName && (
                  <p className="user-display-name">{user.displayName}</p>
                )}
              </div>
              <button className="logout-button" onClick={handleLogout}>
                <BiLogOut />
                Sair
              </button>
            </div>
          )}
        </div>
        
        {/* Menu hambúrguer apenas no mobile */}
        <button className="menu-button mobile-only" onClick={onMenuClick}>
          <BiMenu />
        </button>
      </div>
    </header>
  );
};

export default Header;