import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import LoginSimple from './pages/Login/LoginSimple';
import Dashboard from './pages/Dashboard/Dashboard';
import Clients from './pages/Clients/Clients';
import ClientDetail from './pages/ClientDetail/ClientDetail';
import Transactions from './pages/Transactions/Transactions';
import Payments from './pages/Payments/Payments';
import CreditCards from './pages/CreditCards/CreditCards';
import ClientRegistration from './pages/ClientRegistration/ClientRegistration';
import Loans from './pages/Loans/Loans';
import Fees from './pages/Fees/Fees';
import LoanProducts from './pages/LoanProducts/LoanProducts';
import FeeTypes from './pages/FeeTypes/FeeTypes';
import AssignLoan from './pages/AssignLoan/AssignLoan';
import './App.css';

function App() {
  console.log('App component rendering...');
  
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    const token = localStorage.getItem('monox_auth_token');
    console.log('Initial auth state:', !!token);
    return !!token;
  });

  useEffect(() => {
    console.log('App mounted');
    const token = localStorage.getItem('monox_auth_token');
    setIsAuthenticated(!!token);
  }, []);

  console.log('Current auth state:', isAuthenticated);

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f0f0f0' }}>
      <BrowserRouter>
        <Routes>
          <Route 
            path="/login" 
            element={
              isAuthenticated ? (
                <Navigate to="/dashboard" replace />
              ) : (
                <LoginSimple onLogin={() => {
                  console.log('Login callback called');
                  setIsAuthenticated(true);
                }} />
              )
            } 
          />
          <Route 
            path="/dashboard" 
            element={
              isAuthenticated ? (
                <Dashboard />
              ) : (
                <Navigate to="/login" replace />
              )
            } 
          />
          <Route 
            path="/clients" 
            element={
              isAuthenticated ? (
                <Clients />
              ) : (
                <Navigate to="/login" replace />
              )
            } 
          />
          <Route 
            path="/clients/:id" 
            element={
              isAuthenticated ? (
                <ClientDetail />
              ) : (
                <Navigate to="/login" replace />
              )
            } 
          />
          <Route 
            path="/transactions" 
            element={
              isAuthenticated ? (
                <Transactions />
              ) : (
                <Navigate to="/login" replace />
              )
            } 
          />
          <Route 
            path="/payments" 
            element={
              isAuthenticated ? (
                <Payments />
              ) : (
                <Navigate to="/login" replace />
              )
            } 
          />
          <Route 
            path="/credit-cards" 
            element={
              isAuthenticated ? (
                <CreditCards />
              ) : (
                <Navigate to="/login" replace />
              )
            } 
          />
          <Route 
            path="/client-registration" 
            element={
              isAuthenticated ? (
                <ClientRegistration />
              ) : (
                <Navigate to="/login" replace />
              )
            } 
          />
          <Route 
            path="/loans" 
            element={
              isAuthenticated ? (
                <Loans />
              ) : (
                <Navigate to="/login" replace />
              )
            } 
          />
          <Route 
            path="/fees" 
            element={
              isAuthenticated ? (
                <Fees />
              ) : (
                <Navigate to="/login" replace />
              )
            } 
          />
          <Route 
            path="/loan-products" 
            element={
              isAuthenticated ? (
                <LoanProducts />
              ) : (
                <Navigate to="/login" replace />
              )
            } 
          />
          <Route 
            path="/fee-types" 
            element={
              isAuthenticated ? (
                <FeeTypes />
              ) : (
                <Navigate to="/login" replace />
              )
            } 
          />
          <Route 
            path="/loans/assign" 
            element={
              isAuthenticated ? (
                <AssignLoan />
              ) : (
                <Navigate to="/login" replace />
              )
            } 
          />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
