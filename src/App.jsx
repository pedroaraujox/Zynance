// Arquivo: src/App.jsx (VERSÃO ATUALIZADA)
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Suspense, lazy } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { TransactionsProvider } from './context/TransactionsContext';
import { CategoriesProvider } from './context/CategoriesContext';
import { GoalsProvider } from './context/GoalsContext';
import { ThemeProvider } from './context/ThemeContext';
import { NotificationProvider } from './components/NotificationSystem/NotificationSystem';
import Layout from './components/layout/Layout';
import LoginForm from './components/Auth/LoginForm';
import NotificationSystem from './components/NotificationSystem';
import ErrorBoundary from './components/ErrorBoundary/ErrorBoundary';
import LoadingSpinner from './components/ui/LoadingSpinner/LoadingSpinner';

// Lazy loading das páginas principais
const Dashboard = lazy(() => import('./pages/Dashboard/Dashboard'));
const Transactions = lazy(() => import('./pages/Transactions/Transactions'));
const Analytics = lazy(() => import('./pages/Analytics/Analytics'));
const Goals = lazy(() => import('./pages/Goals/Goals'));
const Settings = lazy(() => import('./pages/Settings/Settings'));

// Componente para proteger rotas autenticadas
function ProtectedRoute({ children }) {
  const { currentUser, loading } = useAuth();
  
  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        fontSize: '18px'
      }}>
        Carregando...
      </div>
    );
  }
  
  return currentUser ? children : <LoginForm />;
}

// Componente para redirecionar usuários autenticados
function PublicRoute({ children }) {
  const { currentUser, loading } = useAuth();
  
  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        fontSize: '18px'
      }}>
        Carregando...
      </div>
    );
  }
  
  return currentUser ? <Navigate to="/" replace /> : children;
}

function App() {
  return (
    <ErrorBoundary>
      <NotificationProvider>
        <AuthProvider>
          <ThemeProvider>
        <Routes>
          {/* Rota de login */}
          <Route path="/login" element={
            <PublicRoute>
              <LoginForm />
            </PublicRoute>
          } />
          
          {/* Rotas protegidas (autenticadas) */}
          <Route path="/" element={
            <ProtectedRoute>
              <CategoriesProvider>
                <TransactionsProvider>
                  <GoalsProvider>
                    <Layout>
                      <Suspense fallback={<LoadingSpinner message="Carregando Dashboard..." />}>
                        <Dashboard />
                      </Suspense>
                      <NotificationSystem />
                    </Layout>
                  </GoalsProvider>
                </TransactionsProvider>
              </CategoriesProvider>
            </ProtectedRoute>
          } />
          <Route path="/transacoes" element={
            <ProtectedRoute>
              <CategoriesProvider>
                <TransactionsProvider>
                  <GoalsProvider>
                    <Layout>
                      <Suspense fallback={<LoadingSpinner message="Carregando Transações..." />}>
                        <Transactions />
                      </Suspense>
                      <NotificationSystem />
                    </Layout>
                  </GoalsProvider>
                </TransactionsProvider>
              </CategoriesProvider>
            </ProtectedRoute>
          } />
          <Route path="/metas" element={
            <ProtectedRoute>
              <CategoriesProvider>
                <TransactionsProvider>
                  <GoalsProvider>
                    <Layout>
                      <Suspense fallback={<LoadingSpinner message="Carregando Metas..." />}>
                        <Goals />
                      </Suspense>
                      <NotificationSystem />
                    </Layout>
                  </GoalsProvider>
                </TransactionsProvider>
              </CategoriesProvider>
            </ProtectedRoute>
          } />
          <Route path="/analytics" element={
            <ProtectedRoute>
              <CategoriesProvider>
                <TransactionsProvider>
                  <GoalsProvider>
                    <Layout>
                      <Suspense fallback={<LoadingSpinner message="Carregando Analytics..." />}>
                        <Analytics />
                      </Suspense>
                      <NotificationSystem />
                    </Layout>
                  </GoalsProvider>
                </TransactionsProvider>
              </CategoriesProvider>
            </ProtectedRoute>
          } />
          <Route path="/configuracoes" element={
            <ProtectedRoute>
              <CategoriesProvider>
                <TransactionsProvider>
                  <GoalsProvider>
                    <Layout>
                      <Suspense fallback={<LoadingSpinner message="Carregando Configurações..." />}>
                        <Settings />
                      </Suspense>
                      <NotificationSystem />
                    </Layout>
                  </GoalsProvider>
                </TransactionsProvider>
              </CategoriesProvider>
            </ProtectedRoute>
          } />
        </Routes>
          </ThemeProvider>
        </AuthProvider>
      </NotificationProvider>
    </ErrorBoundary>
  )
}

export default App;