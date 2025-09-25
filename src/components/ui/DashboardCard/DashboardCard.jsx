// Arquivo: src/components/ui/DashboardCard/DashboardCard.jsx (VERSÃO COMPLETA)
import React from 'react';
import './DashboardCard.css';

const DashboardCard = React.memo(({ title, value, change, icon, iconColor }) => {
  const isPositive = change >= 0;
  const changeText = isPositive ? `+${change}` : change;

  // Define um estilo padrão se nenhuma cor for passada
  const iconStyle = {
    color: iconColor || 'var(--text-primary)'
  };

  return (
    <div className="dashboard-card animate-scale-in hover-lift">
      <div className="card-header">
        <span className="card-title">{title}</span>
        <div className="card-icon" style={iconStyle}> {/* Estilo aplicado aqui */}
          {icon}
        </div>
      </div>
      <div className="card-body">
        <h2 className="card-value">{value}</h2>
        {change !== undefined && (
          <span className={`card-change ${isPositive ? 'positive' : 'negative'}`}>
            {changeText}%
          </span>
        )}
      </div>
    </div>
  );
});

DashboardCard.displayName = 'DashboardCard';

export default DashboardCard;