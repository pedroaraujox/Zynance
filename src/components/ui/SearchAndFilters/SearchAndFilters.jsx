// Arquivo: src/components/ui/SearchAndFilters/SearchAndFilters.jsx
import React, { useState } from 'react';
import { BiSearch, BiFilterAlt, BiDownload, BiCalendar, BiDollarCircle, BiSortAlt2, BiX } from 'react-icons/bi';
import './SearchAndFilters.css';

const SearchAndFilters = ({
  searchTerm,
  onSearchChange,
  filterType,
  onFilterTypeChange,
  filterCategory,
  onFilterCategoryChange,
  dateRange,
  onDateRangeChange,
  amountRange,
  onAmountRangeChange,
  sortBy,
  onSortByChange,
  sortOrder,
  onSortOrderChange,
  categories,
  onClearFilters,
  onExportData,
  showAdvanced,
  onToggleAdvanced
}) => {
  const [exportFormat, setExportFormat] = useState('csv');

  const handleExport = () => {
    onExportData(exportFormat);
  };

  return (
    <div className="search-filters-container">
      <div className="basic-filters">
        <div className="search-container">
          <BiSearch className="search-icon" />
          <input 
            type="text" 
            placeholder="Buscar por descrição ou categoria..." 
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="search-input"
          />
          {searchTerm && (
            <button 
              className="clear-search-btn"
              onClick={() => onSearchChange('')}
              title="Limpar busca"
            >
              <BiX />
            </button>
          )}
        </div>
        
        <div className="filter-controls">
          <div className="filter-group">
            <label htmlFor="type-filter">Tipo:</label>
            <select 
              id="type-filter" 
              value={filterType}
              onChange={(e) => onFilterTypeChange(e.target.value)}
              className="filter-select"
            >
              <option value="all">Todos</option>
              <option value="receita">Receitas</option>
              <option value="despesa">Despesas</option>
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="category-filter">Categoria:</label>
            <select 
              id="category-filter" 
              value={filterCategory}
              onChange={(e) => onFilterCategoryChange(e.target.value)}
              className="filter-select"
            >
              <option value="all">Todas</option>
              {categories.map(category => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="sort-by">Ordenar por:</label>
            <select 
              id="sort-by" 
              value={sortBy}
              onChange={(e) => onSortByChange(e.target.value)}
              className="filter-select"
            >
              <option value="date">Data</option>
              <option value="amount">Valor</option>
              <option value="description">Descrição</option>
              <option value="category">Categoria</option>
            </select>
          </div>

          <button 
            className="sort-order-btn"
            onClick={() => onSortOrderChange(sortOrder === 'asc' ? 'desc' : 'asc')}
            title={`Ordenação ${sortOrder === 'asc' ? 'crescente' : 'decrescente'}`}
          >
            <BiSortAlt2 className={`sort-icon ${sortOrder}`} />
          </button>

          <button 
            className={`advanced-filters-btn ${showAdvanced ? 'active' : ''}`}
            onClick={onToggleAdvanced}
          >
            <BiFilterAlt /> Filtros Avançados
          </button>

          <div className="export-controls">
            <select 
              value={exportFormat}
              onChange={(e) => setExportFormat(e.target.value)}
              className="export-format-select"
            >
              <option value="csv">CSV</option>
              <option value="json">JSON</option>
            </select>
            <button 
              className="export-btn"
              onClick={handleExport}
              title="Exportar dados"
            >
              <BiDownload /> Exportar
            </button>
          </div>

          <button 
            className="clear-filters-btn"
            onClick={onClearFilters}
            title="Limpar todos os filtros"
          >
            <BiX /> Limpar
          </button>
        </div>
      </div>

      {showAdvanced && (
        <div className="advanced-filters">
          <div className="advanced-filters-grid">
            <div className="filter-group">
              <label htmlFor="date-start">Data inicial:</label>
              <input 
                type="date" 
                id="date-start"
                value={dateRange.start}
                onChange={(e) => onDateRangeChange({ ...dateRange, start: e.target.value })}
                className="filter-input"
              />
            </div>

            <div className="filter-group">
              <label htmlFor="date-end">Data final:</label>
              <input 
                type="date" 
                id="date-end"
                value={dateRange.end}
                onChange={(e) => onDateRangeChange({ ...dateRange, end: e.target.value })}
                className="filter-input"
              />
            </div>

            <div className="filter-group">
              <label htmlFor="amount-min">Valor mínimo:</label>
              <input 
                type="number" 
                id="amount-min"
                placeholder="R$ 0,00"
                value={amountRange.min}
                onChange={(e) => onAmountRangeChange({ ...amountRange, min: e.target.value })}
                className="filter-input"
                min="0"
                step="0.01"
              />
            </div>

            <div className="filter-group">
              <label htmlFor="amount-max">Valor máximo:</label>
              <input 
                type="number" 
                id="amount-max"
                placeholder="R$ 0,00"
                value={amountRange.max}
                onChange={(e) => onAmountRangeChange({ ...amountRange, max: e.target.value })}
                className="filter-input"
                min="0"
                step="0.01"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchAndFilters;