// Arquivo: src/pages/Analytics/components/PeriodFilter/PeriodFilter.jsx
import React from 'react';
import './PeriodFilter.css';
import { BiCalendar } from 'react-icons/bi';

const PeriodFilter = ({ period, dateRange, onPeriodChange, onDateRangeChange }) => {
  const formatDate = (date) => {
    return date.toISOString().split('T')[0];
  };

  const handleStartDateChange = (e) => {
    const newStartDate = new Date(e.target.value);
    onDateRangeChange({
      startDate: newStartDate,
      endDate: dateRange.endDate
    });
  };

  const handleEndDateChange = (e) => {
    const newEndDate = new Date(e.target.value);
    onDateRangeChange({
      startDate: dateRange.startDate,
      endDate: newEndDate
    });
  };

  return (
    <div className="period-filter">
      <div className="filter-buttons">
        <button 
          className={`filter-btn ${period === 'month' ? 'active' : ''}`}
          onClick={() => onPeriodChange('month')}
        >
          Mês Atual
        </button>
        <button 
          className={`filter-btn ${period === 'quarter' ? 'active' : ''}`}
          onClick={() => onPeriodChange('quarter')}
        >
          Trimestre
        </button>
        <button 
          className={`filter-btn ${period === 'year' ? 'active' : ''}`}
          onClick={() => onPeriodChange('year')}
        >
          Ano
        </button>
        <button 
          className={`filter-btn ${period === 'custom' ? 'active' : ''}`}
          onClick={() => onPeriodChange('custom')}
        >
          Personalizado
        </button>
      </div>

      {period === 'custom' && (
        <div className="date-range-picker">
          <div className="date-input-group">
            <label htmlFor="start-date">De:</label>
            <div className="date-input-wrapper">
              <BiCalendar className="calendar-icon" />
              <input 
                type="date" 
                id="start-date"
                value={formatDate(dateRange.startDate)}
                onChange={handleStartDateChange}
              />
            </div>
          </div>
          <div className="date-input-group">
            <label htmlFor="end-date">Até:</label>
            <div className="date-input-wrapper">
              <BiCalendar className="calendar-icon" />
              <input 
                type="date" 
                id="end-date"
                value={formatDate(dateRange.endDate)}
                onChange={handleEndDateChange}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PeriodFilter;