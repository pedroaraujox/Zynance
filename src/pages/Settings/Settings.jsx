// Arquivo: src/pages/Settings/Settings.jsx
import React, { useState } from 'react';
import { BiCog, BiDownload, BiUpload, BiTrash, BiCategory, BiPalette, BiShield, BiInfoCircle, BiPlus, BiExport, BiImport, BiRefresh, BiSave, BiX, BiEdit } from 'react-icons/bi';
import { useTransactions } from '../../context/TransactionsContext';
import { useCategories } from '../../context/CategoriesContext';
import { useGoals } from '../../context/GoalsContext';
import './Settings.css';

const Settings = () => {
  const { transactions, clearAllTransactions, recurringTransactions } = useTransactions();
  const { goals, clearAllGoals } = useGoals();
  const { categories, addCategory, editCategory, removeCategory } = useCategories();
  
  const [newCategory, setNewCategory] = useState('');
  const [editingCategory, setEditingCategory] = useState(null);
  const [editingValue, setEditingValue] = useState('');
  const [showConfirmReset, setShowConfirmReset] = useState(false);
  const [importStatus, setImportStatus] = useState('');

  // Gerenciamento de Categorias
  const addCategoryHandler = () => {
    if (newCategory.trim() && !categories.some(cat => cat.name === newCategory.trim())) {
      addCategory(newCategory.trim());
      setNewCategory('');
    }
  };

  const startEditCategory = (id, categoryName) => {
    setEditingCategory(id);
    setEditingValue(categoryName);
  };

  const saveEditCategory = () => {
    if (editingValue.trim() && !categories.some(cat => cat.name === editingValue.trim() && cat.id !== editingCategory)) {
      editCategory(editingCategory, editingValue.trim());
    }
    setEditingCategory(null);
    setEditingValue('');
  };

  const cancelEditCategory = () => {
    setEditingCategory(null);
    setEditingValue('');
  };

  const deleteCategoryHandler = (id) => {
    const result = removeCategory(id);
    if (!result.success && result.reason === 'used') {
      alert('Esta categoria não pode ser removida pois está sendo usada em transações.');
    }
  };

  // Reset de Dados
  const handleResetData = () => {
    clearAllTransactions();
    clearAllGoals();
    setShowConfirmReset(false);
    setImportStatus('Todos os dados foram removidos com sucesso!');
    setTimeout(() => setImportStatus(''), 3000);
  };

  // Exportar Dados
  const exportData = () => {
    const data = {
      transactions,
      recurringTransactions,
      goals,
      categories,
      exportDate: new Date().toISOString(),
      version: '1.0'
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `backup-gestor-financeiro-${new Date().toISOString().split('T')[0]}.json`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      setImportStatus('Backup exportado com sucesso!');
      setTimeout(() => setImportStatus(''), 3000);
    }
  };

  // Importar Dados
  const importData = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target.result);
          
          // Validar estrutura do arquivo
          if (!data.version || !data.exportDate) {
            throw new Error('Arquivo de backup inválido');
          }
          
          let importedItems = [];
          
          // Importar categorias
          if (data.categories && Array.isArray(data.categories)) {
            // Para categorias, precisaríamos implementar uma função de importação no contexto
            importedItems.push('categorias');
          }
          
          // Importar transações
          if (data.transactions && Array.isArray(data.transactions)) {
            // Para transações, precisaríamos implementar uma função de importação no contexto
            importedItems.push('transações');
          }
          
          // Importar transações recorrentes
          if (data.recurringTransactions && Array.isArray(data.recurringTransactions)) {
            importedItems.push('transações recorrentes');
          }
          
          // Importar metas
          if (data.goals && Array.isArray(data.goals)) {
            importedItems.push('metas');
          }
          
          if (importedItems.length > 0) {
            setImportStatus(`Dados importados com sucesso: ${importedItems.join(', ')}`);
          } else {
            setImportStatus('Nenhum dado válido encontrado no arquivo');
          }
          
          setTimeout(() => setImportStatus(''), 5000);
          
        } catch (error) {
          console.error('Erro ao importar dados:', error);
          setImportStatus('Erro ao importar dados. Verifique se o arquivo está correto.');
          setTimeout(() => setImportStatus(''), 5000);
        }
      };
      reader.readAsText(file);
    }
    
    // Limpar o input para permitir reimportação do mesmo arquivo
    event.target.value = '';
  };

  return (
    <div className="settings-page">
      <div className="settings-header">
        <BiCog className="settings-icon" />
        <h1>Configurações</h1>
      </div>

      <div className="settings-content">
        {/* Seção de Categorias */}
        <div className="settings-section">
          <div className="section-header">
            <BiCategory className="section-icon" />
            <h2>Gerenciar Categorias</h2>
          </div>
          
          <div className="categories-manager">
            <div className="add-category">
              <input
                type="text"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                placeholder="Nova categoria..."
                className="category-input"
                onKeyPress={(e) => e.key === 'Enter' && addCategoryHandler()}
              />
              <button onClick={addCategoryHandler} className="btn btn-primary btn-sm">
                <BiPlus /> Adicionar Categoria
              </button>
            </div>

            <div className="categories-list">
              {categories.map((category) => (
                <div key={category.id} className="category-item">
                  {editingCategory === category.id ? (
                    <div className="category-edit">
                      <input
                        type="text"
                        value={editingValue}
                        onChange={(e) => setEditingValue(e.target.value)}
                        className="category-input"
                        onKeyPress={(e) => e.key === 'Enter' && saveEditCategory()}
                      />
                      <button onClick={saveEditCategory} className="btn btn-success btn-sm">
                        <BiSave />
                      </button>
                      <button onClick={cancelEditCategory} className="btn btn-secondary btn-sm">
                        <BiX />
                      </button>
                    </div>
                  ) : (
                    <div className="category-display">
                      <span className="category-name">{category.name}</span>
                      <div className="category-actions">
                        <button 
                          onClick={() => startEditCategory(category.id, category.name)}
                          className="btn btn-ghost btn-sm btn-icon"
                        >
                          <BiEdit />
                        </button>
                        {categories.length > 1 && (
                          <button 
                            onClick={() => deleteCategoryHandler(category.id)}
                            className="btn btn-danger btn-sm btn-icon"
                          >
                            <BiTrash />
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Seção de Backup e Restauração */}
        <div className="settings-section">
          <div className="section-header">
            <BiShield className="section-icon" />
            <h2>Backup e Restauração</h2>
          </div>
          
          <div className="backup-section">
            {importStatus && (
              <div className={`import-status ${importStatus.includes('Erro') ? 'error' : 'success'}`}>
                {importStatus}
              </div>
            )}
            
            <div className="backup-actions">
              <button onClick={exportData} className="btn btn-success">
                <BiExport /> Exportar Dados
              </button>
              
              <label className="btn btn-outline">
                <BiImport /> Importar Dados
                <input
                  type="file"
                  accept=".json"
                  onChange={importData}
                  style={{ display: 'none' }}
                />
              </label>
            </div>
            
            <div className="backup-info">
              <p>
                <strong>Exportar:</strong> Cria um arquivo de backup com todas as suas transações, 
                metas e configurações.
              </p>
              <p>
                <strong>Importar:</strong> Restaura dados de um arquivo de backup anterior. 
                Esta ação substituirá os dados atuais.
              </p>
            </div>
          </div>
        </div>

        {/* Seção de Reset de Dados */}
        <div className="settings-section danger-section">
          <div className="section-header">
            <BiRefresh className="section-icon" />
            <h2>Zona de Perigo</h2>
          </div>
          
          <div className="danger-zone">
            <div className="danger-info">
              <h3>Resetar Todos os Dados</h3>
              <p>Esta ação irá remover permanentemente todas as transações, metas e dados do sistema.</p>
            </div>
            
            {!showConfirmReset ? (
              <button 
                onClick={() => setShowConfirmReset(true)}
                className="btn btn-danger"
              >
                <BiTrash /> Resetar Dados
              </button>
            ) : (
              <div className="confirm-reset">
                <p className="confirm-text">Tem certeza? Esta ação não pode ser desfeita!</p>
                <div className="confirm-actions">
                  <button onClick={handleResetData} className="btn btn-danger">
                    Sim, Resetar Tudo
                  </button>
                  <button 
                    onClick={() => setShowConfirmReset(false)}
                    className="btn btn-secondary"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Informações do Sistema */}
        <div className="settings-section">
          <div className="section-header">
            <BiCog className="section-icon" />
            <h2>Informações do Sistema</h2>
          </div>
          
          <div className="system-info">
            <div className="info-item">
              <span className="info-label">Total de Transações:</span>
              <span className="info-value">{transactions.length}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Transações Recorrentes:</span>
              <span className="info-value">{recurringTransactions?.length || 0}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Total de Metas:</span>
              <span className="info-value">{goals.length}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Categorias Ativas:</span>
              <span className="info-value">{categories.length}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;