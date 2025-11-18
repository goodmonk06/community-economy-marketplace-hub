'use client';

import { useEffect, useState } from 'react';
import { SellerListings } from '@/components/seller/SellerListings';
import { SellerOrders } from '@/components/seller/SellerOrders';
import { CreateListingForm } from '@/components/seller/CreateListingForm';

export default function SellerDashboardPage() {
  const [sellerMemberId, setSellerMemberId] = useState('');
  const [activeTab, setActiveTab] = useState<'listings' | 'orders' | 'create'>('listings');

  // In a real app, this would come from authentication
  useEffect(() => {
    const savedSellerId = localStorage.getItem('sellerMemberId');
    if (savedSellerId) {
      setSellerMemberId(savedSellerId);
    }
  }, []);

  const handleSetSellerId = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const memberId = formData.get('memberId') as string;
    setSellerMemberId(memberId);
    localStorage.setItem('sellerMemberId', memberId);
  };

  if (!sellerMemberId) {
    return (
      <div className="max-w-md mx-auto">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-8">
          <h1 className="text-2xl font-bold mb-4">Seller Dashboard</h1>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Enter your member ID to access your seller dashboard.
          </p>
          <form onSubmit={handleSetSellerId} className="space-y-4">
            <div>
              <label htmlFor="memberId" className="block text-sm font-medium mb-1">
                Member ID
              </label>
              <input
                type="text"
                id="memberId"
                name="memberId"
                required
                className="w-full px-3 py-2 border dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-800"
                placeholder="member-123"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
            >
              Continue
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Seller Dashboard</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Welcome, {sellerMemberId}
          </p>
        </div>
        <button
          onClick={() => {
            localStorage.removeItem('sellerMemberId');
            setSellerMemberId('');
          }}
          className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
        >
          Switch Account
        </button>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
        <div className="border-b dark:border-gray-700">
          <nav className="flex -mb-px">
            <button
              onClick={() => setActiveTab('listings')}
              className={`px-6 py-3 text-sm font-medium ${
                activeTab === 'listings'
                  ? 'border-b-2 border-blue-600 text-blue-600'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
              }`}
            >
              My Listings
            </button>
            <button
              onClick={() => setActiveTab('orders')}
              className={`px-6 py-3 text-sm font-medium ${
                activeTab === 'orders'
                  ? 'border-b-2 border-blue-600 text-blue-600'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
              }`}
            >
              Orders
            </button>
            <button
              onClick={() => setActiveTab('create')}
              className={`px-6 py-3 text-sm font-medium ${
                activeTab === 'create'
                  ? 'border-b-2 border-blue-600 text-blue-600'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
              }`}
            >
              Create Listing
            </button>
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'listings' && <SellerListings sellerMemberId={sellerMemberId} />}
          {activeTab === 'orders' && <SellerOrders sellerMemberId={sellerMemberId} />}
          {activeTab === 'create' && <CreateListingForm sellerMemberId={sellerMemberId} />}
        </div>
      </div>
    </div>
  );
}
