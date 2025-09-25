// Arquivo: src/pages/Dashboard/components/InsightsPanel/InsightsPanel.jsx (VERSÃO EXPANDIDA)
import React, { useMemo } from 'react';
import './InsightsPanel.css';
import { useTransactions } from '../../../../context/TransactionsContext';
import { formatCurrency } from '../../../../utils/formatters';
import { BiBulb, BiBadgeCheck, BiTrendingUp, BiTrendingDown, BiTargetLock, BiCalendar, BiMoney } from 'react-icons/bi';

const InsightsPanel = () => {
  const { transactions } = useTransactions();

  const insights = useMemo(() => {
    // --- Lógica de Datas ---
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    // Calcula o mês anterior corretamente, lidando com a virada do ano
    const prevMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const prevMonth = prevMonthDate.getMonth();
    const prevMonthYear = prevMonthDate.getFullYear();

    // --- Função Auxiliar para Filtrar Transações ---
    const getTransactionsByMonth = (type, month, year) => {
      return transactions.filter(t => {
        const transactionDate = new Date(t.date + 'T00:00:00-03:00');
        return (
          t.type === type &&
          transactionDate.getMonth() === month &&
          transactionDate.getFullYear() === year
        );
      });
    };

    const getTransactionsLastDays = (days) => {
      const cutoffDate = new Date(now.getTime() - (days * 24 * 60 * 60 * 1000));
      return transactions.filter(t => {
        const transactionDate = new Date(t.date + 'T00:00:00-03:00');
        return transactionDate >= cutoffDate;
      });
    };

    // --- Cálculos ---
    const currentMonthExpenses = getTransactionsByMonth('despesa', currentMonth, currentYear);
    const currentMonthIncome = getTransactionsByMonth('receita', currentMonth, currentYear);
    const prevMonthExpenses = getTransactionsByMonth('despesa', prevMonth, prevMonthYear);
    const prevMonthIncome = getTransactionsByMonth('receita', prevMonth, prevMonthYear);

    const totalCurrentMonthExpenses = currentMonthExpenses.reduce((sum, t) => sum + t.amount, 0);
    const totalCurrentMonthIncome = currentMonthIncome.reduce((sum, t) => sum + t.amount, 0);
    const totalPrevMonthExpenses = prevMonthExpenses.reduce((sum, t) => sum + t.amount, 0);
    const totalPrevMonthIncome = prevMonthIncome.reduce((sum, t) => sum + t.amount, 0);

    const recentTransactions = getTransactionsLastDays(7);
    const recentExpenses = recentTransactions.filter(t => t.type === 'despesa');

    const allInsights = [];

    // --- Insights Expandidos ---

    // 1. Saldo Positivo do Mês
    if (totalCurrentMonthIncome > totalCurrentMonthExpenses) {
      const monthlyBalance = totalCurrentMonthIncome - totalCurrentMonthExpenses;
      allInsights.push({
        type: 'positive',
        icon: BiBadgeCheck,
        title: '🎉 Parabéns! Mês no Verde',
        message: `Você está com saldo positivo de ${formatCurrency(monthlyBalance)} este mês. Continue assim!`,
        priority: 10
      });
    }

    // 2. Melhoria em relação ao mês anterior (gastos)
    if (totalCurrentMonthExpenses < totalPrevMonthExpenses && totalPrevMonthExpenses > 0) {
      const difference = totalPrevMonthExpenses - totalCurrentMonthExpenses;
      const percentageImprovement = ((difference / totalPrevMonthExpenses) * 100).toFixed(1);
      allInsights.push({
        type: 'positive',
        icon: BiTrendingUp,
        title: '📈 Gastos Controlados',
        message: `Você gastou ${formatCurrency(difference)} (${percentageImprovement}%) a menos que no mês passado!`,
        priority: 9
      });
    }

    // 3. Aumento de receita
    if (totalCurrentMonthIncome > totalPrevMonthIncome && totalPrevMonthIncome > 0) {
      const difference = totalCurrentMonthIncome - totalPrevMonthIncome;
      const percentageIncrease = ((difference / totalPrevMonthIncome) * 100).toFixed(1);
      allInsights.push({
        type: 'positive',
        icon: BiMoney,
        title: '💰 Receita em Alta',
        message: `Sua receita aumentou ${formatCurrency(difference)} (${percentageIncrease}%) em relação ao mês anterior!`,
        priority: 8
      });
    }

    // 4. Alerta de gastos aumentando
    if (totalCurrentMonthExpenses > totalPrevMonthExpenses && totalPrevMonthExpenses > 0) {
      const difference = totalCurrentMonthExpenses - totalPrevMonthExpenses;
      const percentageIncrease = ((difference / totalPrevMonthExpenses) * 100).toFixed(1);
      allInsights.push({
        type: 'warning',
        icon: BiTrendingDown,
        title: '⚠️ Atenção aos Gastos',
        message: `Seus gastos aumentaram ${formatCurrency(difference)} (${percentageIncrease}%) em relação ao mês passado.`,
        priority: 7
      });
    }

    // 5. Categoria com maior gasto
    if (currentMonthExpenses.length > 0) {
      const expensesByCategory = currentMonthExpenses.reduce((acc, transaction) => {
        const { category, amount } = transaction;
        acc[category] = (acc[category] || 0) + amount;
        return acc;
      }, {});

      const highestSpendingCategory = Object.keys(expensesByCategory).reduce((a, b) => 
        expensesByCategory[a] > expensesByCategory[b] ? a : b
      );

      const categoryAmount = expensesByCategory[highestSpendingCategory];
      const categoryPercentage = ((categoryAmount / totalCurrentMonthExpenses) * 100).toFixed(1);

      allInsights.push({
        type: 'neutral',
        icon: BiTargetLock,
        title: '🎯 Maior Categoria de Gasto',
        message: `"${highestSpendingCategory}" representa ${categoryPercentage}% dos seus gastos (${formatCurrency(categoryAmount)}).`,
        priority: 6
      });
    }

    // 6. Atividade recente
    if (recentExpenses.length > 0) {
      const recentTotal = recentExpenses.reduce((sum, t) => sum + t.amount, 0);
      const dailyAverage = recentTotal / 7;
      allInsights.push({
        type: 'neutral',
        icon: BiCalendar,
        title: '📅 Atividade dos Últimos 7 Dias',
        message: `Você teve ${recentExpenses.length} gastos totalizando ${formatCurrency(recentTotal)}. Média diária: ${formatCurrency(dailyAverage)}.`,
        priority: 5
      });
    }

    // 7. Motivação para economia
    if (totalCurrentMonthExpenses > 0 && totalCurrentMonthIncome > 0) {
      const savingsRate = ((totalCurrentMonthIncome - totalCurrentMonthExpenses) / totalCurrentMonthIncome * 100);
      if (savingsRate > 0) {
        allInsights.push({
          type: 'positive',
          icon: BiBulb,
          title: '💡 Taxa de Poupança',
          message: `Você está poupando ${savingsRate.toFixed(1)}% da sua renda este mês. Excelente disciplina financeira!`,
          priority: 4
        });
      }
    }

    // 8. Mensagem motivacional padrão
    if (allInsights.length === 0) {
      allInsights.push({
        type: 'neutral',
        icon: BiBulb,
        title: '🌟 Comece Sua Jornada',
        message: 'Adicione suas primeiras transações para receber insights personalizados sobre suas finanças!',
        priority: 1
      });
    }

    // Ordenar por prioridade e retornar os 3 melhores
    return allInsights.sort((a, b) => b.priority - a.priority).slice(0, 3);

  }, [transactions]);

  return (
    <div className="insights-panel-container">
      <h3 className="insights-title">💡 Insights Inteligentes</h3>
      <div className="insights-list">
        {insights.map((insight, index) => {
          const IconComponent = insight.icon;
          return (
            <div key={index} className={`insight-card ${insight.type}`}>
              <div className="insight-header">
                <IconComponent className="insight-icon" />
                <h4 className="insight-title-text">{insight.title}</h4>
              </div>
              <p className="insight-message">{insight.message}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default InsightsPanel;