/**
 * Route configuration: path, required permission(s), and i18n key for menu label.
 * Menu is built from this config filtered by user permissions.
 */
import { PERMISSIONS } from '../constants/permissions';

export interface RouteConfig {
  path: string;
  permission?: string;
  anyOf?: string[];
  labelKey: string;
  children?: RouteConfig[];
}

export const ROUTES: RouteConfig[] = [
  // Auth (no permission)
  { path: '/login', labelKey: 'nav.login' },
  { path: '/mfa', labelKey: 'nav.mfa' },
  { path: '/settings/profile', labelKey: 'nav.settingsProfile' },

  // Core Banking
  {
    path: '/core',
    labelKey: 'nav.core',
    anyOf: [PERMISSIONS.CORE_MONITORING_READ, PERMISSIONS.CORE_ACCOUNTS_READ],
    children: [
      { path: '/core', labelKey: 'nav.coreDashboard', anyOf: [PERMISSIONS.CORE_MONITORING_READ, PERMISSIONS.CORE_ACCOUNTS_READ] },
      { path: '/core/customers', labelKey: 'nav.coreCustomers', permission: PERMISSIONS.CORE_CUSTOMERS_READ },
      { path: '/core/accounts', labelKey: 'nav.coreAccounts', permission: PERMISSIONS.CORE_ACCOUNTS_READ },
      { path: '/core/payments', labelKey: 'nav.corePayments', permission: PERMISSIONS.CORE_PAYMENTS_READ },
      { path: '/core/transfers/international', labelKey: 'nav.internationalTransfers', permission: PERMISSIONS.CORE_TRANSFERS_INTERNATIONAL_READ },
      { path: '/core/beneficiaries', labelKey: 'nav.beneficiaries', permission: PERMISSIONS.CORE_BENEFICIARIES_READ },
      { path: '/core/fx/rates', labelKey: 'nav.fxRates', permission: PERMISSIONS.CORE_FX_RATES_READ },
      { path: '/core/fx/spreads', labelKey: 'nav.fxSpreads', permission: PERMISSIONS.CORE_FX_SPREADS_READ },
      { path: '/core/reconciliation', labelKey: 'nav.reconciliation', permission: PERMISSIONS.CORE_RECONCILIATION_READ },
      { path: '/core/approvals', labelKey: 'nav.approvals', permission: PERMISSIONS.CORE_APPROVALS_READ },
      { path: '/core/lending', labelKey: 'nav.lending', permission: PERMISSIONS.CORE_LENDING_DASHBOARD_READ },
      { path: '/core/monitoring', labelKey: 'nav.monitoring', permission: PERMISSIONS.CORE_MONITORING_READ },
    ],
  },

  // CRM
  {
    path: '/crm',
    labelKey: 'nav.crm',
    anyOf: [PERMISSIONS.CRM_CASES_READ, PERMISSIONS.CRM_TASKS_READ],
    children: [
      { path: '/crm', labelKey: 'nav.crmDashboard', anyOf: [PERMISSIONS.CRM_CASES_READ, PERMISSIONS.CRM_TASKS_READ] },
      { path: '/crm/leads', labelKey: 'nav.leads', permission: PERMISSIONS.CRM_LEADS_READ },
      { path: '/crm/customers', labelKey: 'nav.crmCustomers', permission: PERMISSIONS.CRM_CUSTOMERS_READ },
      { path: '/crm/cases', labelKey: 'nav.cases', permission: PERMISSIONS.CRM_CASES_READ },
      { path: '/crm/tasks', labelKey: 'nav.tasks', permission: PERMISSIONS.CRM_TASKS_READ },
      { path: '/crm/complaints', labelKey: 'nav.complaints', permission: PERMISSIONS.CRM_COMPLAINTS_READ },
    ],
  },

  // Cards
  {
    path: '/cards',
    labelKey: 'nav.cards',
    permission: PERMISSIONS.CARDS_CARDS_READ,
    children: [
      { path: '/cards', labelKey: 'nav.cardsDashboard', permission: PERMISSIONS.CARDS_CARDS_READ },
      { path: '/cards/cards', labelKey: 'nav.cardsList', permission: PERMISSIONS.CARDS_CARDS_READ },
      { path: '/cards/issuance', labelKey: 'nav.issuance', permission: PERMISSIONS.CARDS_ISSUANCE_READ },
      { path: '/cards/fraud', labelKey: 'nav.fraud', permission: PERMISSIONS.CARDS_FRAUD_READ },
      { path: '/cards/disputes', labelKey: 'nav.disputes', permission: PERMISSIONS.CARDS_DISPUTES_READ },
    ],
  },

  // Compliance
  {
    path: '/compliance',
    labelKey: 'nav.compliance',
    permission: PERMISSIONS.COMPLIANCE_AML_READ,
    children: [
      { path: '/compliance/aml', labelKey: 'nav.aml', permission: PERMISSIONS.COMPLIANCE_AML_READ },
      { path: '/compliance/kyc/reviews', labelKey: 'nav.kycReviews', permission: PERMISSIONS.COMPLIANCE_KYC_REVIEWS_READ },
    ],
  },

  // Regulatory
  {
    path: '/regulatory',
    labelKey: 'nav.regulatory',
    permission: PERMISSIONS.REGULATORY_HOME_VIEW,
    children: [
      { path: '/regulatory', labelKey: 'nav.regulatoryHome', permission: PERMISSIONS.REGULATORY_HOME_VIEW },
      { path: '/regulatory/reports', labelKey: 'nav.reports', permission: PERMISSIONS.REGULATORY_REPORTS_VIEW },
      { path: '/regulatory/audit', labelKey: 'nav.audit', permission: PERMISSIONS.REGULATORY_AUDIT_VIEW },
      { path: '/regulatory/aml', labelKey: 'nav.regulatoryAml', permission: PERMISSIONS.REGULATORY_AML_VIEW },
      { path: '/regulatory/requests', labelKey: 'nav.requests', permission: PERMISSIONS.REGULATORY_REQUESTS_VIEW },
    ],
  },

  // Admin
  {
    path: '/admin',
    labelKey: 'nav.admin',
    permission: PERMISSIONS.ADMIN_USERS_READ,
    children: [
      { path: '/admin/users', labelKey: 'nav.adminUsers', permission: PERMISSIONS.ADMIN_USERS_READ },
      { path: '/admin/roles', labelKey: 'nav.adminRoles', permission: PERMISSIONS.ADMIN_ROLES_READ },
      { path: '/admin/products', labelKey: 'nav.adminProducts', permission: PERMISSIONS.ADMIN_PRODUCTS_READ },
      { path: '/admin/pricing', labelKey: 'nav.adminPricing', permission: PERMISSIONS.ADMIN_PRICING_READ },
      { path: '/admin/limits', labelKey: 'nav.adminLimits', permission: PERMISSIONS.ADMIN_LIMITS_READ },
      { path: '/admin/integrations/providers', labelKey: 'nav.providers', permission: PERMISSIONS.ADMIN_PROVIDERS_READ },
      { path: '/admin/integrations/health', labelKey: 'nav.health', permission: PERMISSIONS.ADMIN_HEALTH_READ },
    ],
  },
];

/** Flatten all leaf paths for route matching */
export function getAllPaths(): { path: string; permission?: string; anyOf?: string[] }[] {
  const result: { path: string; permission?: string; anyOf?: string[] }[] = [];
  function walk(items: RouteConfig[]) {
    for (const r of items) {
      if (r.children) walk(r.children);
      else result.push({ path: r.path, permission: r.permission, anyOf: r.anyOf });
    }
  }
  walk(ROUTES);
  return result;
}
