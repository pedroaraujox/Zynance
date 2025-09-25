// Arquivo: src/components/layout/Layout.jsx (VERSÃO COM HEADER)
import React, { useState } from 'react';
import Sidebar from './Sidebar/Sidebar';
import Header from './Header/Header';
import './Layout.css';

const Layout = ({ children }) => {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const toggleMobileSidebar = () => {
    setIsMobileSidebarOpen(!isMobileSidebarOpen);
  };

  return (
    // Usamos um Fragment <> para evitar divs desnecessários
    <>
      <Header onMenuClick={toggleMobileSidebar} />
      <Sidebar 
        isMobileOpen={isMobileSidebarOpen}
        onClose={toggleMobileSidebar}
      />
      <div className="page-container">
        <main className="main-content">
          {children}
        </main>
      </div>
    </>
  );
};

export default Layout;