// frontend/src/components/pos/PaymentModal.jsx
import { useState } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import Input from '../ui/Input';
import { formatCurrency } from '../../utils/formatCurrency';

const PaymentModal = ({ total, onClose, onComplete }) => {
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [amountPaid, setAmountPaid] = useState('');
  const [mpesaCode, setMpesaCode] = useState('');
  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    email: '',
    phone: '',
  });

  const change = amountPaid ? parseFloat(amountPaid) - total : 0;
  const isAmountValid = amountPaid && parseFloat(amountPaid) >= total;

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const paymentData = {
      method: paymentMethod,
      amount: total,
      ...(paymentMethod === 'cash' && {
        cash: parseFloat(amountPaid),
        change: change,
      }),
      ...(paymentMethod === 'mpesa' && {
        mpesaCode,
      }),
      customerInfo: customerInfo.name ? customerInfo : undefined,
    };

    onComplete(paymentData);
  };

  return (
    <Modal title="Process Payment" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Payment Method Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Payment Method
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setPaymentMethod('cash')}
              className={`py-3 px-4 rounded-lg border text-center ${
                paymentMethod === 'cash'
                  ? 'bg-blue-50 border-blue-500 text-blue-700'
                  : 'border-gray-300 hover:bg-gray-50'
              }`}
            >
              💵 Cash
            </button>
            <button
              type="button"
              onClick={() => setPaymentMethod('mpesa')}
              className={`py-3 px-4 rounded-lg border text-center ${
                paymentMethod === 'mpesa'
                  ? 'bg-blue-50 border-blue-500 text-blue-700'
                  : 'border-gray-300 hover:bg-gray-50'
              }`}
            >
              📱 M-Pesa
            </button>
          </div>
        </div>

        {/* Total Amount */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <div className="flex justify-between items-center">
            <span className="text-gray-600">Total Amount:</span>
            <span className="text-2xl font-bold text-blue-600">
              {formatCurrency(total)}
            </span>
          </div>
        </div>

        {/* Cash Payment Fields */}
        {paymentMethod === 'cash' && (
          <Input
            label="Amount Paid"
            type="number"
            value={amountPaid}
            onChange={(e) => setAmountPaid(e.target.value)}
            min={total}
            step="0.01"
            required
          />
        )}

        {paymentMethod === 'cash' && amountPaid && (
          <div className="bg-green-50 p-3 rounded-lg">
            <div className="flex justify-between text-green-800">
              <span>Change:</span>
              <span className="font-bold">{formatCurrency(change)}</span>
            </div>
          </div>
        )}

        {/* M-Pesa Payment Fields */}
        {paymentMethod === 'mpesa' && (
          <Input
            label="M-Pesa Transaction Code"
            value={mpesaCode}
            onChange={(e) => setMpesaCode(e.target.value)}
            placeholder="e.g., QW12RT34YU56"
            required
          />
        )}

        {/* Customer Information (Optional) */}
        <div className="border-t border-gray-200 pt-4">
          <h4 className="text-sm font-medium text-gray-700 mb-3">
            Customer Information (Optional)
          </h4>
          <div className="space-y-3">
            <Input
              label="Name"
              value={customerInfo.name}
              onChange={(e) => setCustomerInfo({ ...customerInfo, name: e.target.value })}
            />
            <Input
              label="Phone"
              value={customerInfo.phone}
              onChange={(e) => setCustomerInfo({ ...customerInfo, phone: e.target.value })}
            />
            <Input
              label="Email"
              type="email"
              value={customerInfo.email}
              onChange={(e) => setCustomerInfo({ ...customerInfo, email: e.target.value })}
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex space-x-3 pt-4">
          <Button
            type="button"
            variant="secondary"
            className="flex-1"
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="success"
            className="flex-1"
            disabled={paymentMethod === 'cash' && !isAmountValid}
          >
            Complete Payment
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default PaymentModal;