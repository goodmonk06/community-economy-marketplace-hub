'use client';

import { useEffect, useState } from 'react';

interface CreateListingFormProps {
  sellerMemberId: string;
}

export function CreateListingForm({ sellerMemberId }: CreateListingFormProps) {
  const [categories, setCategories] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    communityId: 'default-community',
    title: '',
    descriptionMarkdown: '',
    priceAmount: '',
    priceCurrencyCode: 'USD',
    isInternalCurrency: false,
    categoryIds: [] as string[],
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await fetch(
        `/api/categories?communityId=${formData.communityId}`
      );
      const data = await response.json();
      setCategories(data.categories);
    } catch (err) {
      console.error('Failed to load categories');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const response = await fetch('/api/listings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          sellerMemberId,
          priceAmount: parseFloat(formData.priceAmount),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create listing');
      }

      setSuccess(true);
      setFormData({
        communityId: 'default-community',
        title: '',
        descriptionMarkdown: '',
        priceAmount: '',
        priceCurrencyCode: 'USD',
        isInternalCurrency: false,
        categoryIds: [],
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const toggleCategory = (categoryId: string) => {
    setFormData((prev) => ({
      ...prev,
      categoryIds: prev.categoryIds.includes(categoryId)
        ? prev.categoryIds.filter((id) => id !== categoryId)
        : [...prev.categoryIds, categoryId],
    }));
  };

  return (
    <div className="max-w-2xl">
      {success && (
        <div className="mb-4 p-3 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 rounded">
          Listing created successfully!
        </div>
      )}

      {error && (
        <div className="mb-4 p-3 bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200 rounded">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="title" className="block text-sm font-medium mb-1">
            Title *
          </label>
          <input
            type="text"
            id="title"
            value={formData.title}
            onChange={(e) =>
              setFormData({ ...formData, title: e.target.value })
            }
            required
            maxLength={200}
            className="w-full px-3 py-2 border dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700"
            placeholder="e.g., Life Coaching Session"
          />
        </div>

        <div>
          <label
            htmlFor="descriptionMarkdown"
            className="block text-sm font-medium mb-1"
          >
            Description *
          </label>
          <textarea
            id="descriptionMarkdown"
            value={formData.descriptionMarkdown}
            onChange={(e) =>
              setFormData({ ...formData, descriptionMarkdown: e.target.value })
            }
            required
            rows={6}
            className="w-full px-3 py-2 border dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700"
            placeholder="Describe your offering in detail..."
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="priceAmount"
              className="block text-sm font-medium mb-1"
            >
              Price *
            </label>
            <input
              type="number"
              id="priceAmount"
              value={formData.priceAmount}
              onChange={(e) =>
                setFormData({ ...formData, priceAmount: e.target.value })
              }
              required
              min="0"
              step="0.01"
              className="w-full px-3 py-2 border dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700"
              placeholder="0.00"
            />
          </div>

          <div>
            <label
              htmlFor="priceCurrencyCode"
              className="block text-sm font-medium mb-1"
            >
              Currency *
            </label>
            <input
              type="text"
              id="priceCurrencyCode"
              value={formData.priceCurrencyCode}
              onChange={(e) =>
                setFormData({ ...formData, priceCurrencyCode: e.target.value })
              }
              required
              maxLength={10}
              className="w-full px-3 py-2 border dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700"
              placeholder="USD"
            />
          </div>
        </div>

        <div>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={formData.isInternalCurrency}
              onChange={(e) =>
                setFormData({ ...formData, isInternalCurrency: e.target.checked })
              }
              className="rounded"
            />
            <span className="text-sm font-medium">
              Use internal community currency
            </span>
          </label>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Categories</label>
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                onClick={() => toggleCategory(category.id)}
                className={`px-3 py-1 rounded text-sm transition-colors ${
                  formData.categoryIds.includes(category.id)
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium py-3 px-4 rounded-lg transition-colors"
        >
          {loading ? 'Creating...' : 'Create Listing'}
        </button>
      </form>
    </div>
  );
}
