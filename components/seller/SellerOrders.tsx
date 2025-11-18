'use client';

import { useEffect, useState } from 'react';
import { formatDistance } from 'date-fns';

interface SellerOrdersProps {
  sellerMemberId: string;
}

export function SellerOrders({ sellerMemberId }: SellerOrdersProps) {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchOrders();
  }, [sellerMemberId]);

  const fetchOrders = async () => {
    try {
      const response = await fetch(
        `/api/orders?sellerMemberId=${sellerMemberId}`
      );
      const data = await response.json();
      setOrders(data.orders);
    } catch (err) {
      setError('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId: string, status: string) => {
    try {
      const response = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to update order status');
      }

      await fetchOrders();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to update order');
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading orders...</div>;
  }

  if (error) {
    return <div className="text-red-600 py-8">{error}</div>;
  }

  if (orders.length === 0) {
    return (
      <div className="text-center py-8 text-gray-600 dark:text-gray-400">
        No orders yet.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {orders.map((order) => (
        <div
          key={order.id}
          className="border dark:border-gray-700 rounded-lg p-4"
        >
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1">
              <h3 className="font-semibold">{order.listing.title}</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                Order #{order.id.slice(0, 8)}
              </p>
            </div>
            <span
              className={`px-3 py-1 text-xs font-medium rounded-full ${
                order.status === 'pending'
                  ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                  : order.status === 'accepted'
                  ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                  : order.status === 'fulfilled'
                  ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                  : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
              }`}
            >
              {order.status}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
            <div>
              <span className="text-gray-600 dark:text-gray-400">Buyer:</span>
              <p className="font-medium">{order.buyerMemberId}</p>
            </div>
            <div>
              <span className="text-gray-600 dark:text-gray-400">Amount:</span>
              <p className="font-medium">
                {Number(order.totalAmount).toFixed(2)} {order.currencyCode}
              </p>
            </div>
            <div>
              <span className="text-gray-600 dark:text-gray-400">Quantity:</span>
              <p className="font-medium">{order.quantity}</p>
            </div>
            <div>
              <span className="text-gray-600 dark:text-gray-400">Ordered:</span>
              <p className="font-medium">
                {formatDistance(order.createdAt, new Date(), { addSuffix: true })}
              </p>
            </div>
          </div>

          {order.review && (
            <div className="mb-4 p-3 bg-gray-50 dark:bg-gray-700 rounded">
              <div className="flex items-center gap-1 mb-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <span
                    key={i}
                    className={
                      i < order.review.rating
                        ? 'text-yellow-500'
                        : 'text-gray-300 dark:text-gray-600'
                    }
                  >
                    ★
                  </span>
                ))}
              </div>
              <p className="text-sm">{order.review.commentMarkdown}</p>
            </div>
          )}

          <div className="flex gap-2">
            {order.status === 'pending' && (
              <>
                <button
                  onClick={() => updateOrderStatus(order.id, 'accepted')}
                  className="px-4 py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  Accept
                </button>
                <button
                  onClick={() => updateOrderStatus(order.id, 'cancelled')}
                  className="px-4 py-2 text-sm bg-red-600 text-white rounded hover:bg-red-700"
                >
                  Cancel
                </button>
              </>
            )}
            {order.status === 'accepted' && (
              <>
                <button
                  onClick={() => updateOrderStatus(order.id, 'fulfilled')}
                  className="px-4 py-2 text-sm bg-green-600 text-white rounded hover:bg-green-700"
                >
                  Mark as Fulfilled
                </button>
                <button
                  onClick={() => updateOrderStatus(order.id, 'cancelled')}
                  className="px-4 py-2 text-sm bg-red-600 text-white rounded hover:bg-red-700"
                >
                  Cancel
                </button>
              </>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
