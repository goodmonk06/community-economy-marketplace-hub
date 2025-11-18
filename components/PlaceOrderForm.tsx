'use client';

import { Listing } from '@prisma/client';
import { useState } from 'react';

interface PlaceOrderFormProps {
  listing: Listing;
}

export function PlaceOrderForm({ listing }: PlaceOrderFormProps) {
  const [quantity, setQuantity] = useState(1);
  const [buyerMemberId, setBuyerMemberId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const totalAmount = Number(listing.priceAmount) * quantity;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          listingId: listing.id,
          buyerMemberId,
          quantity,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to place order');
      }

      setSuccess(true);
      setQuantity(1);
      setBuyerMemberId('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-6">
      <h3 className="text-lg font-semibold mb-4">Place an Order</h3>

      {success && (
        <div className="mb-4 p-3 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 rounded">
          Order placed successfully! The seller will be notified.
        </div>
      )}

      {error && (
        <div className="mb-4 p-3 bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200 rounded">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="buyerMemberId"
            className="block text-sm font-medium mb-1"
          >
            Your Member ID
          </label>
          <input
            type="text"
            id="buyerMemberId"
            value={buyerMemberId}
            onChange={(e) => setBuyerMemberId(e.target.value)}
            required
            className="w-full px-3 py-2 border dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-800"
            placeholder="member-123"
          />
        </div>

        <div>
          <label htmlFor="quantity" className="block text-sm font-medium mb-1">
            Quantity
          </label>
          <input
            type="number"
            id="quantity"
            value={quantity}
            onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
            min="1"
            required
            className="w-full px-3 py-2 border dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-800"
          />
        </div>

        <div className="border-t dark:border-gray-600 pt-4">
          <div className="flex items-center justify-between mb-4">
            <span className="font-medium">Total:</span>
            <span className="text-xl font-bold">
              {totalAmount.toFixed(2)} {listing.priceCurrencyCode}
            </span>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium py-3 px-4 rounded-lg transition-colors"
          >
            {loading ? 'Processing...' : 'Place Order'}
          </button>
        </div>
      </form>

      {listing.isInternalCurrency && (
        <p className="mt-4 text-xs text-gray-600 dark:text-gray-400">
          This listing uses internal community currency. The amount will be debited from
          your balance.
        </p>
      )}
    </div>
  );
}
