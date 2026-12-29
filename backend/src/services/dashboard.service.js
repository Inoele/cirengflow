import { findAllInvoicesForDashboard } from '../repositories/dashboard.repository.js';
import { getTodayDateString, mapInvoiceRow } from '../utils/invoiceStatus.js';

/**
 * Computes dashboard summary metrics, overdue attention items, and 5 most recent invoices.
 */
export const getDashboardSummary = async () => {
  const today = getTodayDateString();
  const rows = await findAllInvoicesForDashboard();
  const invoices = rows.map((row) => mapInvoiceRow(row, today));

  let totalAmount = 0;
  let totalPaid = 0;
  let unpaidCount = 0;
  let paidCount = 0;
  const overdueAll = [];

  for (const inv of invoices) {
    totalAmount += inv.total;
    totalPaid += inv.paid;

    if (inv.paid >= inv.total) {
      paidCount += 1;
    } else {
      unpaidCount += 1;
    }

    if (inv.status === 'Terlambat') {
      overdueAll.push(inv);
    }
  }

  overdueAll.sort((a, b) => a.due.localeCompare(b.due));

  return {
    summary: {
      totalInvoices: invoices.length,
      unpaidCount,
      paidCount,
      overdueCount: overdueAll.length,
      totalAmount,
      totalPaid,
      totalRemaining: Math.max(0, totalAmount - totalPaid),
    },
    overdueInvoices: overdueAll.slice(0, 5),
    recentInvoices: invoices.slice(0, 5),
  };
};
