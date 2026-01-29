/**
 * Billing Page - Invoice List with Week Scroller & Monthly Summary
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '@/common/components/Card';
import { Button } from '@/common/components/Button';
import { Badge, type BadgeColor } from '@/common/components/Badge';
import { Select } from '@/common/components/Select';
import { Spinner } from '@/common/components/Loading';
import { Pagination } from '@/common/components/Pagination';
import {
  Receipt,
  Plus,
  Eye,
  Clock,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Banknote,
} from 'lucide-react';
import { useInvoices, useMonthlySummary } from '../hooks/useInvoices';
import { PaymentStatus, PAYMENT_STATUS_LABELS } from '@/common/constants/enums';
import { formatDate } from '@/common/utils/date';

const PAYMENT_STATUS_OPTIONS = [
  { value: '', label: 'Tous les statuts' },
  { value: PaymentStatus.Pending, label: 'En attente' },
  { value: PaymentStatus.Paid, label: 'Payé' },
  { value: PaymentStatus.Partial, label: 'Partiel' },
  { value: PaymentStatus.Cancelled, label: 'Annulé' },
];

const getStatusColor = (status: PaymentStatus): BadgeColor => {
  const colors: Record<PaymentStatus, BadgeColor> = {
    [PaymentStatus.Pending]: 'yellow',
    [PaymentStatus.Paid]: 'green',
    [PaymentStatus.Partial]: 'blue',
    [PaymentStatus.Cancelled]: 'red',
    [PaymentStatus.Refunded]: 'gray',
  };
  return colors[status] || 'gray';
};

const getStatusIcon = (status: PaymentStatus) => {
  switch (status) {
    case PaymentStatus.Pending:
      return <Clock className="w-4 h-4" />;
    case PaymentStatus.Paid:
      return <CheckCircle className="w-4 h-4" />;
    case PaymentStatus.Partial:
      return <AlertCircle className="w-4 h-4" />;
    default:
      return null;
  }
};

// Get Monday of the week for a given date
const getMonday = (date: Date) => {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(d.setDate(diff));
};

export const BillingPage: React.FC = () => {
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState<PaymentStatus | ''>('');

  // Week navigation state
  const [currentWeekStart, setCurrentWeekStart] = useState(() => getMonday(new Date()));

  // Calculate week end (Saturday)
  const weekEnd = new Date(currentWeekStart);
  weekEnd.setDate(weekEnd.getDate() + 5);

  const {
    invoices,
    totalPages,
    page,
    isLoading,
    goToPage,
    updateFilters,
    refetch,
  } = useInvoices({
    startDate: currentWeekStart.toISOString(),
    endDate: weekEnd.toISOString(),
    paymentStatus: statusFilter || undefined,
  });

  // Monthly summary
  const currentMonth = new Date();
  const { summary: monthlySummary, isLoading: isLoadingMonthly } = useMonthlySummary(
    currentMonth.getFullYear(),
    currentMonth.getMonth()
  );

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value as PaymentStatus | '';
    setStatusFilter(value);
    updateFilters({
      paymentStatus: value || undefined,
      startDate: currentWeekStart.toISOString(),
      endDate: weekEnd.toISOString(),
    });
  };

  const handleViewInvoice = (id: string) => {
    navigate(`/billing/${id}`);
  };

  const handleNewInvoice = () => {
    navigate('/billing/new');
  };

  // Week navigation
  const goToPreviousWeek = () => {
    const newStart = new Date(currentWeekStart);
    newStart.setDate(newStart.getDate() - 7);
    setCurrentWeekStart(newStart);
    const newEnd = new Date(newStart);
    newEnd.setDate(newEnd.getDate() + 5);
    updateFilters({
      startDate: newStart.toISOString(),
      endDate: newEnd.toISOString(),
      paymentStatus: statusFilter || undefined,
    });
  };

  const goToNextWeek = () => {
    const newStart = new Date(currentWeekStart);
    newStart.setDate(newStart.getDate() + 7);
    setCurrentWeekStart(newStart);
    const newEnd = new Date(newStart);
    newEnd.setDate(newEnd.getDate() + 5);
    updateFilters({
      startDate: newStart.toISOString(),
      endDate: newEnd.toISOString(),
      paymentStatus: statusFilter || undefined,
    });
  };

  const formatWeekRange = () => {
    return `${currentWeekStart.getDate()} ${currentWeekStart.toLocaleDateString('fr-FR', { month: 'short' })} - ${weekEnd.getDate()} ${weekEnd.toLocaleDateString('fr-FR', { month: 'short' })}`;
  };

  const formatMonthName = () => {
    return currentMonth.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary-100 rounded-lg">
            <Receipt className="w-6 h-6 text-primary-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Facturation</h2>
            <p className="text-slate-500">Gestion des factures et paiements</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={() => refetch()}>
            <RefreshCw className="w-4 h-4" />
          </Button>
          <Button onClick={handleNewInvoice}>
            <Plus className="w-4 h-4 mr-2" />
            Nouvelle facture
          </Button>
        </div>
      </div>

      {/* Monthly Summary */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-slate-900 capitalize">
            Résumé {formatMonthName()}
          </h3>
        </div>
        {isLoadingMonthly ? (
          <div className="flex justify-center py-4">
            <Spinner />
          </div>
        ) : monthlySummary ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 bg-slate-50 rounded-lg">
              <div className="flex items-center gap-2 text-slate-500 mb-1">
                <Receipt className="w-4 h-4" />
                <span className="text-sm">Factures</span>
              </div>
              <p className="text-2xl font-bold text-slate-900">{monthlySummary.invoiceCount}</p>
            </div>
            <div className="p-4 bg-green-50 rounded-lg">
              <div className="flex items-center gap-2 text-green-600 mb-1">
                <TrendingUp className="w-4 h-4" />
                <span className="text-sm">Encaissé</span>
              </div>
              <p className="text-2xl font-bold text-green-700">{monthlySummary.paidAmount} DT</p>
              <p className="text-xs text-green-600">{monthlySummary.paidCount} factures payées</p>
            </div>
            <div className="p-4 bg-yellow-50 rounded-lg">
              <div className="flex items-center gap-2 text-yellow-600 mb-1">
                <Clock className="w-4 h-4" />
                <span className="text-sm">En attente</span>
              </div>
              <p className="text-2xl font-bold text-yellow-700">{monthlySummary.pendingAmount} DT</p>
              <p className="text-xs text-yellow-600">{monthlySummary.pendingCount} factures</p>
            </div>
            <div className="p-4 bg-blue-50 rounded-lg">
              <div className="flex items-center gap-2 text-blue-600 mb-1">
                <Banknote className="w-4 h-4" />
                <span className="text-sm">Total</span>
              </div>
              <p className="text-2xl font-bold text-blue-700">{monthlySummary.totalAmount} DT</p>
            </div>
          </div>
        ) : (
          <p className="text-slate-500 text-center py-4">Aucune donnée disponible</p>
        )}
      </Card>

      {/* Week Navigation & Filters */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        {/* Week Scroller */}
        <div className="flex items-center gap-2 bg-white rounded-lg border border-slate-200 p-1">
          <Button variant="ghost" size="sm" onClick={goToPreviousWeek}>
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <span className="text-sm font-medium px-3 min-w-[160px] text-center">
            {formatWeekRange()}
          </span>
          <Button variant="ghost" size="sm" onClick={goToNextWeek}>
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>

        {/* Status Filter */}
        <div className="w-full sm:w-48">
          <Select
            options={PAYMENT_STATUS_OPTIONS}
            value={statusFilter}
            onChange={handleStatusChange}
          />
        </div>
      </div>

      {/* Invoice List */}
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="text-left py-3 px-4 font-semibold text-slate-700">N° Facture</th>
                <th className="text-left py-3 px-4 font-semibold text-slate-700">Patient</th>
                <th className="text-left py-3 px-4 font-semibold text-slate-700">Date</th>
                <th className="text-right py-3 px-4 font-semibold text-slate-700">Montant</th>
                <th className="text-right py-3 px-4 font-semibold text-slate-700">À payer</th>
                <th className="text-center py-3 px-4 font-semibold text-slate-700">Statut</th>
                <th className="text-center py-3 px-4 font-semibold text-slate-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center">
                    <Spinner size="lg" />
                  </td>
                </tr>
              ) : invoices.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    Aucune facture pour cette période
                  </td>
                </tr>
              ) : (
                invoices.map((invoice) => (
                  <tr
                    key={invoice.id}
                    className="border-b border-slate-100 hover:bg-slate-50 cursor-pointer"
                    onClick={() => handleViewInvoice(invoice.id)}
                  >
                    <td className="py-3 px-4">
                      <span className="font-mono text-sm font-medium text-slate-900">
                        {invoice.invoiceNumber}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-medium text-slate-900">
                        {invoice.patient.fullName}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {formatDate(new Date(invoice.invoiceDate))}
                    </td>
                    <td className="py-3 px-4 text-right font-medium text-slate-900">
                      {invoice.amount} DT
                    </td>
                    <td className="py-3 px-4 text-right font-medium text-slate-900">
                      {invoice.patientAmount} DT
                    </td>
                    <td className="py-3 px-4 text-center">
                      <Badge color={getStatusColor(invoice.paymentStatus)}>
                        <span className="flex items-center gap-1">
                          {getStatusIcon(invoice.paymentStatus)}
                          {PAYMENT_STATUS_LABELS[invoice.paymentStatus]}
                        </span>
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleViewInvoice(invoice.id);
                        }}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-4 py-3 border-t border-slate-200">
            <Pagination
              currentPage={page}
              totalPages={totalPages}
              onPageChange={goToPage}
            />
          </div>
        )}
      </Card>
    </div>
  );
};
