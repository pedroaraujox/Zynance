import React, { useState, useEffect } from 'react';
import { userStorage } from '../../utils/storage';
import { useAuth } from '../../context/AuthContext';
import { AuthValidation, useFormValidation } from '../../utils/formValidation';
import { useNotification } from '../NotificationSystem/NotificationSystem';
import './LoginForm.css';

const LoginForm = () => {
  const { login, register, switchUser } = useAuth();
  const { showError, showSuccess } = useNotification();
  const { errors, validateForm, clearErrors, getFieldError } = useFormValidation();
  
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [welcomeMessage, setWelcomeMessage] = useState('');
  const [currentTime, setCurrentTime] = useState(new Date());

  // Lista de usuários existentes para troca rápida
  const [existingUsers] = useState(() => userStorage.getAllUsers());

  // Mensagens dinâmicas baseadas no horário
  const getWelcomeMessage = () => {
    const hour = new Date().getHours();
    const messages = {
      morning: [
        'Bom dia! ☀️ Pronto para organizar suas finanças?',
        'Que tal começar o dia controlando seus gastos? 🌅',
        'Bom dia! Vamos cuidar do seu dinheiro hoje? 💰'
      ],
      afternoon: [
        'Boa tarde! 🌤️ Como estão suas finanças hoje?',
        'Tarde perfeita para revisar seus gastos! ☀️',
        'Boa tarde! Vamos acompanhar suas transações? 📊'
      ],
      evening: [
        'Boa noite! 🌙 Hora de revisar o dia financeiro?',
        'Noite tranquila para organizar as contas! ✨',
        'Boa noite! Que tal fechar o dia no azul? 🌟'
      ]
    };

    let period = 'morning';
    if (hour >= 12 && hour < 18) period = 'afternoon';
    else if (hour >= 18) period = 'evening';

    const periodMessages = messages[period];
    return periodMessages[Math.floor(Math.random() * periodMessages.length)];
  };

  // Atualizar mensagem de boas-vindas
  useEffect(() => {
    setWelcomeMessage(getWelcomeMessage());
    const interval = setInterval(() => {
      setCurrentTime(new Date());
      setWelcomeMessage(getWelcomeMessage());
    }, 60000); // Atualiza a cada minuto

    return () => clearInterval(interval);
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Limpar erros quando usuário começar a digitar
    clearErrors();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validar formulário
    let validator;
    if (isLogin) {
      validator = AuthValidation.validateLogin(formData.email, formData.password);
    } else {
      validator = AuthValidation.validateRegister(
        formData.name, 
        formData.email, 
        formData.password, 
        formData.confirmPassword
      );
    }

    if (!validateForm(validator)) {
      showError(validator.getAllErrorsAsString());
      return;
    }
    
    setLoading(true);

    try {
      if (isLogin) {
        // Login
        await login(formData.email, formData.password);
        showSuccess('Login realizado com sucesso!');
      } else {
        // Cadastro
        await register({
          name: formData.name,
          email: formData.email,
          password: formData.password
        });
        showSuccess('Cadastro realizado com sucesso!');
      }
    } catch (err) {
      showError(err.message || 'Erro ao processar solicitação');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (email) => {
    try {
      await switchUser(email);
      showSuccess('Usuário alterado com sucesso!');
    } catch (err) {
      showError('Erro ao trocar usuário');
    }
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    clearErrors();
    setFormData({
      name: '',
      email: '',
      password: '',
      confirmPassword: ''
    });
  };

  return (
    <div className="login-container">
      <div className="login-background-animation">
        <div className="floating-icon">💰</div>
        <div className="floating-icon">📊</div>
        <div className="floating-icon">💳</div>
        <div className="floating-icon">📈</div>
        <div className="floating-icon">💵</div>
      </div>
      
      <div className="login-card">
        <div className="login-header">
          <div className="app-logo">
            <div className="logo-icon">💰</div>
            <h1>Gestor Financeiro</h1>
          </div>
          <div className="welcome-section">
            <p className="welcome-message">{welcomeMessage}</p>
            <p className="current-time">
              {currentTime.toLocaleDateString('pt-BR', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </p>
          </div>
        </div>

        <div className="login-tabs">
          <button 
            className={`tab ${isLogin ? 'active' : ''}`}
            onClick={() => setIsLogin(true)}
          >
            <span className="tab-icon">🔑</span>
            Entrar
          </button>
          <button 
            className={`tab ${!isLogin ? 'active' : ''}`}
            onClick={() => setIsLogin(false)}
          >
            <span className="tab-icon">👤</span>
            Cadastrar
          </button>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {!isLogin && (
            <div className="form-group">
              <label htmlFor="name">Nome</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="Seu nome completo"
                required={!isLogin}
                className={getFieldError('name') ? 'error' : ''}
              />
              {getFieldError('name') && (
                <span className="field-error">{getFieldError('name')}</span>
              )}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              placeholder="seu@email.com"
              required
              className={getFieldError('email') ? 'error' : ''}
            />
            {getFieldError('email') && (
              <span className="field-error">{getFieldError('email')}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="password">Senha</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleInputChange}
              placeholder="Sua senha"
              required
              className={getFieldError('password') ? 'error' : ''}
            />
            {getFieldError('password') && (
              <span className="field-error">{getFieldError('password')}</span>
            )}
          </div>

          {!isLogin && (
            <div className="form-group">
              <label htmlFor="confirmPassword">Confirmar Senha</label>
              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                placeholder="Confirme sua senha"
                required={!isLogin}
                className={getFieldError('confirmPassword') ? 'error' : ''}
              />
              {getFieldError('confirmPassword') && (
                <span className="field-error">{getFieldError('confirmPassword')}</span>
              )}
            </div>
          )}

          <button 
            type="submit" 
            className="submit-button"
            disabled={loading}
          >
            {loading ? 'Carregando...' : (isLogin ? 'Entrar' : 'Cadastrar')}
          </button>
        </form>

        {/* Troca rápida de usuários */}
        {existingUsers.length > 0 && (
          <div className="quick-login">
            <div className="quick-login-header">
              <h3>👋 Que bom te ver de novo!</h3>
              <p>Escolha seu perfil para acesso rápido:</p>
            </div>
            <div className="user-list">
              {existingUsers.map(user => (
                <button
                  key={user.id}
                  className="user-button"
                  onClick={() => handleQuickLogin(user.email)}
                >
                  <div className="user-avatar">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="user-info">
                    <span className="user-name">{user.name}</span>
                    <span className="user-email">{user.email}</span>
                  </div>
                  <div className="user-action">
                    <span className="action-icon">→</span>
                  </div>
                </button>
              ))}
            </div>
            <div className="quick-login-footer">
              <p>💡 Dica: Clique em qualquer usuário para entrar rapidamente!</p>
            </div>
          </div>
        )}

        <div className="login-footer">
          <p>
            {isLogin ? 'Não tem uma conta?' : 'Já tem uma conta?'}
            <button 
              type="button" 
              className="link-button"
              onClick={toggleMode}
            >
              {isLogin ? 'Cadastre-se' : 'Faça login'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;