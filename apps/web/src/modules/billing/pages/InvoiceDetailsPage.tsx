/**
 * Invoice Details Page - View & Pay Invoice
 */

import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardBody, CardFooter } from '@/common/components/Card';
import { Button } from '@/common/components/Button';
import { Badge, type BadgeColor } from '@/common/components/Badge';
import { Select } from '@/common/components/Select';
import { Input } from '@/common/components/Input';
import { PageLoading } from '@/common/components/Loading';
import { Modal, ConfirmModal } from '@/common/components/Modal';
import {
  ArrowLeft,
  Receipt,
  User,
  Phone,
  MapPin,
  Calendar,
  Printer,
  CheckCircle,
  XCircle,
  Banknote,
} from 'lucide-react';
import { useInvoice, useRecordPayment, useCancelInvoice } from '../hooks/useInvoices';
import {
  PaymentStatus,
  PaymentMethod,
  PAYMENT_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
} from '@/common/constants/enums';
import { formatDate } from '@/common/utils/date';

const PAYMENT_METHOD_OPTIONS = [
  { value: PaymentMethod.Cash, label: 'Espèces' },
  { value: PaymentMethod.Card, label: 'Carte bancaire' },
  { value: PaymentMethod.Check, label: 'Chèque' },
  { value: PaymentMethod.Transfer, label: 'Virement' },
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

export const InvoiceDetailsPage: React.FC = () => {
  const { invoiceId } = useParams<{ invoiceId: string }>();
  const navigate = useNavigate();

  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.Cash);
  const [paymentAmount, setPaymentAmount] = useState<string>('');

  const { invoice, isLoading, error } = useInvoice(invoiceId || null);
  const recordPayment = useRecordPayment();
  const cancelInvoice = useCancelInvoice();

  const handleBack = () => {
    navigate('/billing');
  };

  const handlePrint = () => {
    window.print();
  };

  const handleRecordPayment = async () => {
    if (invoiceId && paymentAmount) {
      await recordPayment.mutateAsync({
        id: invoiceId,
        data: {
          paymentMethod,
          amount: parseFloat(paymentAmount),
        },
      });
      setShowPaymentModal(false);
      setPaymentAmount('');
    }
  };

  const handleCancel = async () => {
    if (invoiceId) {
      await cancelInvoice.mutateAsync(invoiceId);
      setShowCancelModal(false);
      navigate('/billing');
    }
  };

  const openPaymentModal = () => {
    if (invoice) {
      setPaymentAmount(invoice.patientAmount.toString());
    }
    setShowPaymentModal(true);
  };

  if (isLoading) {
    return <PageLoading message="Chargement de la facture..." />;
  }

  if (error || !invoice) {
    return (
      <div className="text-center py-20">
        <p className="text-red-600">{error || 'Facture non trouvée'}</p>
        <Button variant="secondary" onClick={handleBack} className="mt-4">
          Retour
        </Button>
      </div>
    );
  }

  const isPending = invoice.paymentStatus === PaymentStatus.Pending;
  const isPaid = invoice.paymentStatus === PaymentStatus.Paid;
  const isCancelled = invoice.paymentStatus === PaymentStatus.Cancelled;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={handleBack}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              Facture {invoice.invoiceNumber}
            </h2>
            <p className="text-slate-500">
              {formatDate(new Date(invoice.invoiceDate))}
            </p>
          </div>
        </div>
        <Badge color={getStatusColor(invoice.paymentStatus)}>
          {PAYMENT_STATUS_LABELS[invoice.paymentStatus]}
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Patient & Invoice Info */}
        <div className="space-y-6">
          {/* Patient Info */}
          <Card className="p-4">
            <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <User className="w-4 h-4 text-slate-400" />
              Patient
            </h3>
            <div className="space-y-3">
              <p className="font-medium text-slate-900">{invoice.patient.fullName}</p>
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Phone className="w-4 h-4" />
                <span>{invoice.patient.phone}</span>
              </div>
              {invoice.patient.address && (
                <div className="flex items-start gap-2 text-sm text-slate-600">
                  <MapPin className="w-4 h-4 mt-0.5" />
                  <span>{invoice.patient.address}</span>
                </div>
              )}
              {invoice.patient.mutuelle && (
                <div className="mt-3 p-2 bg-blue-50 rounded-lg">
                  <p className="text-xs text-blue-600 font-medium">Mutuelle</p>
                  <p className="text-sm text-blue-800">{invoice.patient.mutuelle}</p>
                  {invoice.patient.mutuelleMemberNumber && (
                    <p className="text-xs text-blue-600">
                      N° {invoice.patient.mutuelleMemberNumber}
                    </p>
                  )}
                </div>
              )}
            </div>
          </Card>

          {/* Payment Info */}
          {isPaid && invoice.paymentDate && (
            <Card className="p-4 bg-green-50 border-green-200">
              <h3 className="font-semibold text-green-800 mb-3 flex items-center gap-2">
                <CheckCircle className="w-4 h-4" />
                Paiement reçu
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-green-700">Date</span>
                  <span className="font-medium text-green-800">
                    {formatDate(new Date(invoice.paymentDate))}
                  </span>
                </div>
                {invoice.paymentMethod && (
                  <div className="flex justify-between">
                    <span className="text-green-700">Méthode</span>
                    <span className="font-medium text-green-800">
                      {PAYMENT_METHOD_LABELS[invoice.paymentMethod]}
                    </span>
                  </div>
                )}
              </div>
            </Card>
          )}

          {/* Actions */}
          {!isCancelled && (
            <Card className="p-4">
              <h3 className="font-semibold text-slate-900 mb-3">Actions</h3>
              <div className="space-y-2">
                {isPending && (
                  <Button className="w-full" onClick={openPaymentModal}>
                    <Banknote className="w-4 h-4 mr-2" />
                    Enregistrer paiement
                  </Button>
                )}
                <Button variant="secondary" className="w-full" onClick={handlePrint}>
                  <Printer className="w-4 h-4 mr-2" />
                  Imprimer
                </Button>
                {isPending && (
                  <Button
                    variant="secondary"
                    className="w-full text-red-600"
                    onClick={() => setShowCancelModal(true)}
                  >
                    <XCircle className="w-4 h-4 mr-2" />
                    Annuler facture
                  </Button>
                )}
              </div>
            </Card>
          )}
        </div>

        {/* Right: Invoice Details */}
        <div className="lg:col-span-2">
          <Card>
            {/* Invoice Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Receipt className="w-5 h-5 text-slate-400" />
                <h3 className="font-semibold text-slate-900">Détails de la facture</h3>
              </div>
              <div className="text-sm text-slate-500">
                <Calendar className="w-4 h-4 inline mr-1" />
                {formatDate(new Date(invoice.invoiceDate))}
              </div>
            </div>

            {/* Invoice Items */}
            <CardBody>
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="text-left py-2 font-medium text-slate-600">Description</th>
                    <th className="text-center py-2 font-medium text-slate-600">Qté</th>
                    <th className="text-right py-2 font-medium text-slate-600">Prix unit.</th>
                    <th className="text-right py-2 font-medium text-slate-600">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {invoice.items.map((item) => (
                    <tr key={item.id} className="border-b border-slate-100">
                      <td className="py-3 text-slate-900">{item.description}</td>
                      <td className="py-3 text-center text-slate-600">{item.quantity}</td>
                      <td className="py-3 text-right text-slate-600">{item.unitPrice} DT</td>
                      <td className="py-3 text-right font-medium text-slate-900">
                        {item.total} DT
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Totals */}
              <div className="mt-6 border-t border-slate-200 pt-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">Sous-total</span>
                    <span className="font-medium text-slate-900">{invoice.amount} DT</span>
                  </div>
                  {invoice.mutuelleAmount && invoice.mutuelleAmount > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-600">Part mutuelle</span>
                      <span className="font-medium text-green-600">
                        -{invoice.mutuelleAmount} DT
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-lg pt-2 border-t border-slate-200">
                    <span className="font-semibold text-slate-900">À payer (patient)</span>
                    <span className="font-bold text-primary-600">{invoice.patientAmount} DT</span>
                  </div>
                </div>
              </div>

              {/* Notes */}
              {invoice.notes && (
                <div className="mt-6 p-3 bg-slate-50 rounded-lg">
                  <p className="text-xs text-slate-500 mb-1">Notes</p>
                  <p className="text-sm text-slate-700">{invoice.notes}</p>
                </div>
              )}
            </CardBody>

            {/* Footer */}
            <CardFooter className="bg-slate-50">
              <div className="flex justify-between items-center w-full">
                <span className="text-sm text-slate-500">
                  Créé par {invoice.createdBy.fullName}
                </span>
                <span className="text-sm text-slate-500">
                  {formatDate(new Date(invoice.createdAt))}
                </span>
              </div>
            </CardFooter>
          </Card>
        </div>
      </div>

      {/* Payment Modal */}
      <Modal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        title="Enregistrer le paiement"
        size="sm"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Montant à payer
            </label>
            <Input
              type="number"
              step="0.01"
              value={paymentAmount}
              onChange={(e) => setPaymentAmount(e.target.value)}
              placeholder="0.00"
            />
            <p className="mt-1 text-xs text-slate-500">
              Montant dû: {invoice?.patientAmount} DT
            </p>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Méthode de paiement
            </label>
            <Select
              options={PAYMENT_METHOD_OPTIONS}
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
            />
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button
              variant="secondary"
              onClick={() => setShowPaymentModal(false)}
              disabled={recordPayment.isPending}
            >
              Annuler
            </Button>
            <Button
              onClick={handleRecordPayment}
              isLoading={recordPayment.isPending}
            >
              Confirmer paiement
            </Button>
          </div>
        </div>
      </Modal>

      {/* Cancel Modal */}
      <ConfirmModal
        isOpen={showCancelModal}
        onClose={() => setShowCancelModal(false)}
        onConfirm={handleCancel}
        title="Annuler la facture"
        message={`Êtes-vous sûr de vouloir annuler la facture ${invoice.invoiceNumber} ?`}
        confirmText="Annuler la facture"
        variant="danger"
        isLoading={cancelInvoice.isPending}
      />
    </div>
  );
};
