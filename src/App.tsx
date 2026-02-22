import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './contexts/AuthContext';
import { RequireAuth } from './components/guards/RequireAuth';
import { RouteGuard } from './components/guards/RouteGuard';
import MainLayout from './components/layout/MainLayout/MainLayout';
import LoginPage from './pages/Login/LoginPage';
import MfaPage from './pages/Mfa/MfaPage';
import PlaceholderPage from './pages/PlaceholderPage';
import { CoreDashboard, CorePaymentsList } from './pages/core';
import CustomersListPage from './modules/core/pages/Customers/CustomersListPage';
import CustomerDetailsPage from './modules/core/pages/Customers/CustomerDetailsPage';
import AccountsListPage from './modules/core/pages/Accounts/AccountsListPage';
import AccountDetailsPage from './modules/core/pages/Accounts/AccountDetailsPage';
import InternationalTransfersListPage from './modules/core/pages/Transfers/InternationalTransfersListPage';
import InternationalTransferNewPage from './modules/core/pages/Transfers/InternationalTransferNewPage';
import InternationalTransferDetailsPage from './modules/core/pages/Transfers/InternationalTransferDetailsPage';
import BeneficiariesListPage from './modules/core/pages/Beneficiaries/BeneficiariesListPage';
import BeneficiaryNewPage from './modules/core/pages/Beneficiaries/BeneficiaryNewPage';
import BeneficiaryDetailsPage from './modules/core/pages/Beneficiaries/BeneficiaryDetailsPage';
import { PERMISSIONS } from './constants/permissions';
import './App.css';

const queryClient = new QueryClient();

function App() {
  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f0f0f0' }}>
      <BrowserRouter>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/mfa" element={<MfaPage />} />

              <Route
                path="/"
                element={
                  <RequireAuth>
                    <MainLayout />
                  </RequireAuth>
                }
              >
                <Route index element={<Navigate to="/core" replace />} />

                {/* Core Banking */}
                <Route
                  path="core"
                  element={
                    <RouteGuard anyOf={[PERMISSIONS.CORE_MONITORING_READ, PERMISSIONS.CORE_ACCOUNTS_READ]}>
                      <Outlet />
                    </RouteGuard>
                  }
                >
                  <Route index element={<CoreDashboard />} />
                  <Route path="customers" element={<RouteGuard permission={PERMISSIONS.CORE_CUSTOMERS_READ}><CustomersListPage /></RouteGuard>} />
                  <Route path="customers/:customerId" element={<RouteGuard permission={PERMISSIONS.CORE_CUSTOMERS_READ}><CustomerDetailsPage /></RouteGuard>} />
                  <Route path="accounts" element={<RouteGuard permission={PERMISSIONS.CORE_ACCOUNTS_READ}><AccountsListPage /></RouteGuard>} />
                  <Route path="accounts/:accountId" element={<RouteGuard permission={PERMISSIONS.CORE_ACCOUNTS_READ}><AccountDetailsPage /></RouteGuard>} />
                  <Route path="payments" element={<RouteGuard permission={PERMISSIONS.CORE_PAYMENTS_READ}><CorePaymentsList /></RouteGuard>} />
                  <Route path="transfers/international" element={<RouteGuard permission={PERMISSIONS.CORE_TRANSFERS_INTERNATIONAL_READ}><InternationalTransfersListPage /></RouteGuard>} />
                  <Route path="transfers/international/new" element={<RouteGuard permission={PERMISSIONS.CORE_TRANSFERS_INTERNATIONAL_CREATE}><InternationalTransferNewPage /></RouteGuard>} />
                  <Route path="transfers/international/:transferId" element={<RouteGuard permission={PERMISSIONS.CORE_TRANSFERS_INTERNATIONAL_READ}><InternationalTransferDetailsPage /></RouteGuard>} />
                  <Route path="beneficiaries" element={<RouteGuard permission={PERMISSIONS.CORE_BENEFICIARIES_READ}><BeneficiariesListPage /></RouteGuard>} />
                  <Route path="beneficiaries/new" element={<RouteGuard permission={PERMISSIONS.CORE_BENEFICIARIES_CREATE}><BeneficiaryNewPage /></RouteGuard>} />
                  <Route path="beneficiaries/:beneficiaryId" element={<RouteGuard permission={PERMISSIONS.CORE_BENEFICIARIES_READ}><BeneficiaryDetailsPage /></RouteGuard>} />
                  <Route path="fx/rates" element={<RouteGuard permission={PERMISSIONS.CORE_FX_RATES_READ}><PlaceholderPage titleKey="nav.fxRates" /></RouteGuard>} />
                  <Route path="fx/spreads" element={<RouteGuard permission={PERMISSIONS.CORE_FX_SPREADS_READ}><PlaceholderPage titleKey="nav.fxSpreads" /></RouteGuard>} />
                  <Route path="reconciliation" element={<RouteGuard permission={PERMISSIONS.CORE_RECONCILIATION_READ}><PlaceholderPage titleKey="nav.reconciliation" /></RouteGuard>} />
                  <Route path="approvals" element={<RouteGuard permission={PERMISSIONS.CORE_APPROVALS_READ}><PlaceholderPage titleKey="nav.approvals" /></RouteGuard>} />
                  <Route path="lending" element={<RouteGuard permission={PERMISSIONS.CORE_LENDING_DASHBOARD_READ}><PlaceholderPage titleKey="nav.lending" /></RouteGuard>} />
                  <Route path="monitoring" element={<RouteGuard permission={PERMISSIONS.CORE_MONITORING_READ}><PlaceholderPage titleKey="nav.monitoring" /></RouteGuard>} />
                </Route>

                {/* CRM */}
                <Route
                  path="crm"
                  element={
                    <RouteGuard anyOf={[PERMISSIONS.CRM_CASES_READ, PERMISSIONS.CRM_TASKS_READ]}>
                      <Outlet />
                    </RouteGuard>
                  }
                >
                  <Route index element={<PlaceholderPage titleKey="nav.crmDashboard" />} />
                  <Route path="leads" element={<RouteGuard permission={PERMISSIONS.CRM_LEADS_READ}><PlaceholderPage titleKey="nav.leads" /></RouteGuard>} />
                  <Route path="customers" element={<RouteGuard permission={PERMISSIONS.CRM_CUSTOMERS_READ}><PlaceholderPage titleKey="nav.crmCustomers" /></RouteGuard>} />
                  <Route path="cases" element={<RouteGuard permission={PERMISSIONS.CRM_CASES_READ}><PlaceholderPage titleKey="nav.cases" /></RouteGuard>} />
                  <Route path="tasks" element={<RouteGuard permission={PERMISSIONS.CRM_TASKS_READ}><PlaceholderPage titleKey="nav.tasks" /></RouteGuard>} />
                  <Route path="complaints" element={<RouteGuard permission={PERMISSIONS.CRM_COMPLAINTS_READ}><PlaceholderPage titleKey="nav.complaints" /></RouteGuard>} />
                </Route>

                {/* Cards */}
                <Route
                  path="cards"
                  element={
                    <RouteGuard permission={PERMISSIONS.CARDS_CARDS_READ}>
                      <Outlet />
                    </RouteGuard>
                  }
                >
                  <Route index element={<PlaceholderPage titleKey="nav.cardsDashboard" />} />
                  <Route path="cards" element={<PlaceholderPage titleKey="nav.cardsList" />} />
                  <Route path="issuance" element={<RouteGuard permission={PERMISSIONS.CARDS_ISSUANCE_READ}><PlaceholderPage titleKey="nav.issuance" /></RouteGuard>} />
                  <Route path="fraud" element={<RouteGuard permission={PERMISSIONS.CARDS_FRAUD_READ}><PlaceholderPage titleKey="nav.fraud" /></RouteGuard>} />
                  <Route path="disputes" element={<RouteGuard permission={PERMISSIONS.CARDS_DISPUTES_READ}><PlaceholderPage titleKey="nav.disputes" /></RouteGuard>} />
                </Route>

                {/* Compliance */}
                <Route
                  path="compliance"
                  element={
                    <RouteGuard permission={PERMISSIONS.COMPLIANCE_AML_READ}>
                      <Outlet />
                    </RouteGuard>
                  }
                >
                  <Route index element={<Navigate to="/compliance/aml" replace />} />
                  <Route path="aml" element={<PlaceholderPage titleKey="nav.aml" />} />
                  <Route path="kyc/reviews" element={<RouteGuard permission={PERMISSIONS.COMPLIANCE_KYC_REVIEWS_READ}><PlaceholderPage titleKey="nav.kycReviews" /></RouteGuard>} />
                </Route>

                {/* Regulatory */}
                <Route
                  path="regulatory"
                  element={
                    <RouteGuard permission={PERMISSIONS.REGULATORY_HOME_VIEW}>
                      <Outlet />
                    </RouteGuard>
                  }
                >
                  <Route index element={<PlaceholderPage titleKey="nav.regulatoryHome" />} />
                  <Route path="reports" element={<RouteGuard permission={PERMISSIONS.REGULATORY_REPORTS_VIEW}><PlaceholderPage titleKey="nav.reports" /></RouteGuard>} />
                  <Route path="audit" element={<RouteGuard permission={PERMISSIONS.REGULATORY_AUDIT_VIEW}><PlaceholderPage titleKey="nav.audit" /></RouteGuard>} />
                  <Route path="aml" element={<RouteGuard permission={PERMISSIONS.REGULATORY_AML_VIEW}><PlaceholderPage titleKey="nav.regulatoryAml" /></RouteGuard>} />
                  <Route path="requests" element={<RouteGuard permission={PERMISSIONS.REGULATORY_REQUESTS_VIEW}><PlaceholderPage titleKey="nav.requests" /></RouteGuard>} />
                </Route>

                {/* Admin */}
                <Route
                  path="admin"
                  element={
                    <RouteGuard permission={PERMISSIONS.ADMIN_USERS_READ}>
                      <Outlet />
                    </RouteGuard>
                  }
                >
                  <Route index element={<Navigate to="/admin/users" replace />} />
                  <Route path="users" element={<PlaceholderPage titleKey="nav.adminUsers" />} />
                  <Route path="roles" element={<RouteGuard permission={PERMISSIONS.ADMIN_ROLES_READ}><PlaceholderPage titleKey="nav.adminRoles" /></RouteGuard>} />
                  <Route path="products" element={<RouteGuard permission={PERMISSIONS.ADMIN_PRODUCTS_READ}><PlaceholderPage titleKey="nav.adminProducts" /></RouteGuard>} />
                  <Route path="pricing" element={<RouteGuard permission={PERMISSIONS.ADMIN_PRICING_READ}><PlaceholderPage titleKey="nav.adminPricing" /></RouteGuard>} />
                  <Route path="limits" element={<RouteGuard permission={PERMISSIONS.ADMIN_LIMITS_READ}><PlaceholderPage titleKey="nav.adminLimits" /></RouteGuard>} />
                  <Route path="integrations/providers" element={<RouteGuard permission={PERMISSIONS.ADMIN_PROVIDERS_READ}><PlaceholderPage titleKey="nav.providers" /></RouteGuard>} />
                  <Route path="integrations/health" element={<RouteGuard permission={PERMISSIONS.ADMIN_HEALTH_READ}><PlaceholderPage titleKey="nav.health" /></RouteGuard>} />
                </Route>
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AuthProvider>
        </QueryClientProvider>
      </BrowserRouter>
    </div>
  );
}

export default App;
