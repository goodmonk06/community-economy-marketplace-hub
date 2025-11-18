'use client';

import { ListingCategory, ListingCategoryLink } from '@prisma/client';
import clsx from 'clsx';

interface CategoryFilterProps {
  categories: (ListingCategory & {
    listings: ListingCategoryLink[];
  })[];
  selectedCategoryId?: string;
}

export function CategoryFilter({
  categories,
  selectedCategoryId,
}: CategoryFilterProps) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
      <h3 className="text-sm font-semibold mb-3 text-gray-700 dark:text-gray-300">
        Filter by Category
      </h3>
      <div className="flex flex-wrap gap-2">
        <a
          href="/"
          className={clsx(
            'px-4 py-2 rounded-lg text-sm font-medium transition-colors',
            !selectedCategoryId
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
          )}
        >
          All
        </a>
        {categories.map((category) => (
          <a
            key={category.id}
            href={`/?categoryId=${category.id}`}
            className={clsx(
              'px-4 py-2 rounded-lg text-sm font-medium transition-colors',
              selectedCategoryId === category.id
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            )}
          >
            {category.name}
            <span className="ml-2 text-xs opacity-75">({category.listings.length})</span>
          </a>
        ))}
      </div>
    </div>
  );
}
