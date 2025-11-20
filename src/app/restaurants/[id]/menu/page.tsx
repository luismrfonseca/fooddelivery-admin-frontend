'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { AdminLayout } from '@/components/layout';
import { Button } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { MenuItemForm } from '@/components/menu/MenuItemForm';
import { CategoryForm } from '@/components/menu/CategoryForm';
import { MenuItemCard } from '@/components/menu/MenuItemCard';

interface MenuItem {
  id: string;
  name: string;
  description?: string;
  price: number;
  categoryId: string;
  imageUrl?: string;
  isAvailable: boolean;
}

interface MenuCategory {
  id: string;
  name: string;
  description?: string;
  sortOrder: number;
  isActive: boolean;
  items: MenuItem[];
}

export default function RestaurantMenuPage() {
  const params = useParams();
  const router = useRouter();
  const { token } = useAuth();
  const restaurantId = params.id as string;

  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // Modal states
  const [showItemForm, setShowItemForm] = useState(false);
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [editingCategory, setEditingCategory] = useState<MenuCategory | null>(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);

  useEffect(() => {
    fetchMenu();
  }, [token, restaurantId]);

  const fetchMenu = async () => {
    if (!token) return;

    setIsLoading(true);
    setError('');

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1'}/restaurants/${restaurantId}/menu`,
        {
          credentials: 'include',
        }
      );

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setCategories(data.data.categories || []);
        }
      } else {
        throw new Error('Failed to fetch menu');
      }
    } catch (err) {
      console.error('Failed to fetch menu:', err);
      setError('Failed to load menu');
      // Mock data for development
      setCategories([
        {
          id: '1',
          name: 'Appetizers',
          description: 'Start your meal right',
          sortOrder: 1,
          isActive: true,
          items: [
            {
              id: '1',
              name: 'Garlic Bread',
              description: 'Freshly baked bread with garlic butter',
              price: 5.99,
              categoryId: '1',
              imageUrl: null,
              isAvailable: true,
            },
          ],
        },
        {
          id: '2',
          name: 'Main Courses',
          description: 'Our signature dishes',
          sortOrder: 2,
          isActive: true,
          items: [],
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddItem = (categoryId: string) => {
    setSelectedCategoryId(categoryId);
    setEditingItem(null);
    setShowItemForm(true);
  };

  const handleEditItem = (item: MenuItem) => {
    setEditingItem(item);
    setSelectedCategoryId(item.categoryId);
    setShowItemForm(true);
  };

  const handleDeleteItem = async (itemId: string) => {
    if (!confirm('Are you sure you want to delete this item?')) return;

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1'}/menu-items/${itemId}`,
        {
          method: 'DELETE',
          credentials: 'include',
        }
      );

      if (response.ok) {
        fetchMenu();
      }
    } catch (err) {
      console.error('Failed to delete item:', err);
      alert('Failed to delete item');
    }
  };

  const handleToggleItemAvailability = async (itemId: string, isAvailable: boolean) => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1'}/menu-items/${itemId}`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ isAvailable }),
        }
      );

      if (response.ok) {
        fetchMenu();
      }
    } catch (err) {
      console.error('Failed to toggle item availability:', err);
    }
  };

  const handleAddCategory = () => {
    setEditingCategory(null);
    setShowCategoryForm(true);
  };

  const handleEditCategory = (category: MenuCategory) => {
    setEditingCategory(category);
    setShowCategoryForm(true);
  };

  const handleDeleteCategory = async (categoryId: string) => {
    if (!confirm('Are you sure you want to delete this category? All items will be removed.')) return;

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1'}/menu-categories/${categoryId}`,
        {
          method: 'DELETE',
          credentials: 'include',
        }
      );

      if (response.ok) {
        fetchMenu();
      }
    } catch (err) {
      console.error('Failed to delete category:', err);
      alert('Failed to delete category');
    }
  };

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Menu Management</h1>
            <p className="text-gray-600">Manage menu categories and items</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => router.push(`/restaurants/${restaurantId}`)}>
              Back to Restaurant
            </Button>
            <Button onClick={handleAddCategory}>
              Add Category
            </Button>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        {/* Categories */}
        {categories.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <div className="text-gray-400 mb-4">
              <svg className="mx-auto h-12 w-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-1">No menu categories</h3>
            <p className="text-gray-500 mb-4">Get started by creating your first category</p>
            <Button onClick={handleAddCategory}>Create Category</Button>
          </div>
        ) : (
          <div className="space-y-6">
            {categories.map((category) => (
              <div key={category.id} className="bg-white rounded-lg shadow">
                {/* Category Header */}
                <div className="p-6 border-b border-gray-200">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex items-center gap-3">
                        <h2 className="text-xl font-semibold text-gray-900">{category.name}</h2>
                        {!category.isActive && (
                          <span className="px-2 py-1 text-xs font-medium bg-gray-100 text-gray-600 rounded">
                            Inactive
                          </span>
                        )}
                      </div>
                      {category.description && (
                        <p className="text-gray-600 mt-1">{category.description}</p>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleAddItem(category.id)}
                      >
                        Add Item
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEditCategory(category)}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteCategory(category.id)}
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Menu Items */}
                <div className="p-6">
                  {category.items.length === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-gray-500 mb-4">No items in this category</p>
                      <Button variant="outline" size="sm" onClick={() => handleAddItem(category.id)}>
                        Add First Item
                      </Button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {category.items.map((item) => (
                        <MenuItemCard
                          key={item.id}
                          item={item}
                          onEdit={() => handleEditItem(item)}
                          onDelete={() => handleDeleteItem(item.id)}
                          onToggleAvailability={(isAvailable) =>
                            handleToggleItemAvailability(item.id, isAvailable)
                          }
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modals */}
      {showItemForm && (
        <MenuItemForm
          restaurantId={restaurantId}
          categoryId={selectedCategoryId!}
          item={editingItem}
          onClose={() => {
            setShowItemForm(false);
            setEditingItem(null);
            setSelectedCategoryId(null);
          }}
          onSave={() => {
            setShowItemForm(false);
            setEditingItem(null);
            setSelectedCategoryId(null);
            fetchMenu();
          }}
        />
      )}

      {showCategoryForm && (
        <CategoryForm
          restaurantId={restaurantId}
          category={editingCategory}
          onClose={() => {
            setShowCategoryForm(false);
            setEditingCategory(null);
          }}
          onSave={() => {
            setShowCategoryForm(false);
            setEditingCategory(null);
            fetchMenu();
          }}
        />
      )}
    </AdminLayout>
  );
}
