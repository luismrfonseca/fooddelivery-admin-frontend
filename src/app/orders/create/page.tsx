'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface Restaurant {
  id: string;
  name: string;
}

interface MenuItem {
  id: string;
  name: string;
  price: number;
  category: {
    name: string;
  };
}

interface Address {
  id: string;
  label: string;
  street: string;
  city: string;
  zipCode: string;
}

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  addresses: Address[];
}

interface OrderItem {
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
  notes?: string;
}

export default function CreateOrderPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);

  // Form data
  const [customerEmail, setCustomerEmail] = useState('');
  const [customer, setCustomer] = useState<User | null>(null);
  const [selectedRestaurant, setSelectedRestaurant] = useState('');
  const [selectedAddress, setSelectedAddress] = useState('');
  const [serviceType, setServiceType] = useState<'DELIVERY' | 'TAKEAWAY' | 'DINE_IN'>('DELIVERY');
  const [tableNumber, setTableNumber] = useState('');
  const [orderType, setOrderType] = useState<'IMMEDIATE' | 'PREORDER'>('IMMEDIATE');
  const [scheduledFor, setScheduledFor] = useState('');
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [specialInstructions, setSpecialInstructions] = useState('');

  // Options
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);

  // UI state
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSearchingCustomer, setIsSearchingCustomer] = useState(false);

  const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1';

  // Fetch restaurants on mount
  useEffect(() => {
    fetchRestaurants();
  }, []);

  // Fetch menu items when restaurant is selected
  useEffect(() => {
    if (selectedRestaurant) {
      fetchMenuItems(selectedRestaurant);
    } else {
      setMenuItems([]);
    }
  }, [selectedRestaurant]);

  const fetchRestaurants = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/admin/restaurants?limit=100`, {
        credentials: 'include',
      });
      const data = await response.json();
      setRestaurants(data.data || []);
    } catch (err) {
      console.error('Failed to fetch restaurants:', err);
    }
  };

  const fetchMenuItems = async (restaurantId: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/menu/restaurant/${restaurantId}`, {
        credentials: 'include',
      });
      const data = await response.json();
      // Flatten categories and items
      const items: MenuItem[] = [];
      data.forEach((category: any) => {
        category.items.forEach((item: any) => {
          items.push({
            id: item.id,
            name: item.name,
            price: item.price,
            category: { name: category.name },
          });
        });
      });
      setMenuItems(items);
    } catch (err) {
      console.error('Failed to fetch menu items:', err);
    }
  };

  const searchCustomer = async () => {
    if (!customerEmail) {
      setError('Please enter customer email');
      return;
    }

    setIsSearchingCustomer(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/admin/users?email=${encodeURIComponent(customerEmail)}`, {
        credentials: 'include',
      });

      if (!response.ok) throw new Error('Customer not found');

      const data = await response.json();
      const users = data.data || [];

      if (users.length === 0) {
        setError('No customer found with this email');
        setCustomer(null);
        return;
      }

      // Fetch full user with addresses
      const userResponse = await fetch(`${API_BASE_URL}/admin/users/${users[0].id}`, {
        credentials: 'include',
      });
      const userData = await userResponse.json();

      setCustomer(userData);
      setStep(2);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to search customer');
      setCustomer(null);
    } finally {
      setIsSearchingCustomer(false);
    }
  };

  const addItemToOrder = (menuItem: MenuItem) => {
    const existingItem = orderItems.find(item => item.menuItemId === menuItem.id);

    if (existingItem) {
      // Increase quantity
      setOrderItems(orderItems.map(item =>
        item.menuItemId === menuItem.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      // Add new item
      setOrderItems([...orderItems, {
        menuItemId: menuItem.id,
        name: menuItem.name,
        price: menuItem.price,
        quantity: 1,
      }]);
    }
  };

  const removeItemFromOrder = (menuItemId: string) => {
    setOrderItems(orderItems.filter(item => item.menuItemId !== menuItemId));
  };

  const updateItemQuantity = (menuItemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItemFromOrder(menuItemId);
      return;
    }

    setOrderItems(orderItems.map(item =>
      item.menuItemId === menuItemId ? { ...item, quantity } : item
    ));
  };

  const calculateTotal = () => {
    const subtotal = orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const deliveryFee = serviceType === 'DELIVERY' ? 4.99 : 0;
    const tax = subtotal * 0.08;
    return {
      subtotal,
      deliveryFee,
      tax,
      total: subtotal + deliveryFee + tax,
    };
  };

  const handleSubmit = async () => {
    // Validation
    if (!customer) {
      setError('Please select a customer');
      return;
    }

    if (!selectedRestaurant) {
      setError('Please select a restaurant');
      return;
    }

    if (serviceType !== 'DINE_IN' && !selectedAddress) {
      setError('Please select a delivery address');
      return;
    }

    if (serviceType === 'DINE_IN' && !tableNumber) {
      setError('Please enter table number for dine-in orders');
      return;
    }

    if (orderItems.length === 0) {
      setError('Please add at least one item');
      return;
    }

    if (orderType === 'PREORDER' && !scheduledFor) {
      setError('Please select scheduled time for preorder');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Create order via API (admin creating on behalf of user)
      const orderData = {
        restaurantId: selectedRestaurant,
        addressId: selectedAddress,
        type: orderType,
        serviceType,
        tableNumber: serviceType === 'DINE_IN' ? tableNumber : undefined,
        scheduledFor: orderType === 'PREORDER' ? scheduledFor : undefined,
        items: orderItems.map(item => ({
          menuItemId: item.menuItemId,
          quantity: item.quantity,
          notes: item.notes,
        })),
        specialInstructions,
      };

      const response = await fetch(`${API_BASE_URL}/admin/orders/create-for-user/${customer.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(orderData),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || 'Failed to create order');
      }

      const order = await response.json();

      // Success - redirect to order details
      router.push(`/orders/${order.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create order');
    } finally {
      setIsLoading(false);
    }
  };

  const totals = calculateTotal();

  return (
    <div className="max-w-6xl mx-auto py-8 px-4">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Create Manual Order</h1>
        <p className="text-gray-600 mt-1">Create orders on behalf of customers</p>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200 text-red-800">
          {error}
        </div>
      )}

      {/* Progress Steps */}
      <div className="mb-8 flex items-center">
        <div className={`flex items-center ${step >= 1 ? 'text-blue-600' : 'text-gray-400'}`}>
          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${step >= 1 ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>
            1
          </div>
          <span className="ml-2 font-medium">Customer</span>
        </div>
        <div className={`flex-1 h-1 mx-4 ${step >= 2 ? 'bg-blue-600' : 'bg-gray-200'}`}></div>
        <div className={`flex items-center ${step >= 2 ? 'text-blue-600' : 'text-gray-400'}`}>
          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${step >= 2 ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>
            2
          </div>
          <span className="ml-2 font-medium">Order Details</span>
        </div>
      </div>

      {/* Step 1: Customer Selection */}
      {step === 1 && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-xl font-semibold mb-4">Search Customer</h2>
          <div className="flex gap-3">
            <input
              type="email"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && searchCustomer()}
              placeholder="customer@example.com"
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <button
              onClick={searchCustomer}
              disabled={isSearchingCustomer}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {isSearchingCustomer ? 'Searching...' : 'Search'}
            </button>
          </div>

          {customer && (
            <div className="mt-6 p-4 rounded-lg bg-green-50 border border-green-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-gray-900">{customer.firstName} {customer.lastName}</p>
                  <p className="text-sm text-gray-600">{customer.email}</p>
                </div>
                <button
                  onClick={() => setStep(2)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Continue
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Step 2: Order Details */}
      {step === 2 && customer && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Service Type */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h3 className="text-lg font-semibold mb-4">Service Type</h3>
              <div className="grid grid-cols-3 gap-3">
                {['DELIVERY', 'TAKEAWAY', 'DINE_IN'].map((type) => (
                  <button
                    key={type}
                    onClick={() => setServiceType(type as any)}
                    className={`p-3 rounded-lg border-2 font-medium transition-colors ${
                      serviceType === type
                        ? 'border-blue-600 bg-blue-50 text-blue-700'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    {type.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>

            {/* Restaurant Selection */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h3 className="text-lg font-semibold mb-4">Restaurant</h3>
              <select
                value={selectedRestaurant}
                onChange={(e) => {
                  setSelectedRestaurant(e.target.value);
                  setOrderItems([]);
                }}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select restaurant...</option>
                {restaurants.map((restaurant) => (
                  <option key={restaurant.id} value={restaurant.id}>
                    {restaurant.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Address / Table Number */}
            {serviceType !== 'DINE_IN' ? (
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h3 className="text-lg font-semibold mb-4">Delivery Address</h3>
                {customer.addresses.length === 0 ? (
                  <p className="text-gray-600">Customer has no saved addresses</p>
                ) : (
                  <div className="space-y-2">
                    {customer.addresses.map((address) => (
                      <label key={address.id} className="flex items-start gap-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                        <input
                          type="radio"
                          name="address"
                          value={address.id}
                          checked={selectedAddress === address.id}
                          onChange={() => setSelectedAddress(address.id)}
                          className="mt-1"
                        />
                        <div className="flex-1">
                          <p className="font-medium">{address.label}</p>
                          <p className="text-sm text-gray-600">{address.street}, {address.city} {address.zipCode}</p>
                        </div>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h3 className="text-lg font-semibold mb-4">Table Number</h3>
                <input
                  type="text"
                  value={tableNumber}
                  onChange={(e) => setTableNumber(e.target.value)}
                  placeholder="e.g., Table 5"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}

            {/* Menu Items */}
            {selectedRestaurant && (
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h3 className="text-lg font-semibold mb-4">Add Items</h3>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {menuItems.map((item) => (
                    <div key={item.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                      <div>
                        <p className="font-medium">{item.name}</p>
                        <p className="text-sm text-gray-600">{item.category.name} • ${item.price.toFixed(2)}</p>
                      </div>
                      <button
                        onClick={() => addItemToOrder(item)}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
                      >
                        Add
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Order Summary */}
          <div className="space-y-6">
            <div className="bg-white rounded-lg border border-gray-200 p-6 sticky top-6">
              <h3 className="text-lg font-semibold mb-4">Order Summary</h3>

              {orderItems.length === 0 ? (
                <p className="text-gray-600 text-center py-8">No items added yet</p>
              ) : (
                <>
                  <div className="space-y-3 mb-4">
                    {orderItems.map((item) => (
                      <div key={item.menuItemId} className="flex items-center gap-3">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => updateItemQuantity(item.menuItemId, item.quantity - 1)}
                            className="w-6 h-6 rounded bg-gray-200 hover:bg-gray-300 flex items-center justify-center"
                          >
                            -
                          </button>
                          <span className="w-8 text-center font-medium">{item.quantity}</span>
                          <button
                            onClick={() => updateItemQuantity(item.menuItemId, item.quantity + 1)}
                            className="w-6 h-6 rounded bg-gray-200 hover:bg-gray-300 flex items-center justify-center"
                          >
                            +
                          </button>
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium">{item.name}</p>
                          <p className="text-xs text-gray-600">${(item.price * item.quantity).toFixed(2)}</p>
                        </div>
                        <button
                          onClick={() => removeItemFromOrder(item.menuItemId)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-gray-200 pt-4 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Subtotal</span>
                      <span className="font-medium">${totals.subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Delivery Fee</span>
                      <span className="font-medium">${totals.deliveryFee.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Tax</span>
                      <span className="font-medium">${totals.tax.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-lg font-bold border-t border-gray-200 pt-2">
                      <span>Total</span>
                      <span>${totals.total.toFixed(2)}</span>
                    </div>
                  </div>

                  <button
                    onClick={handleSubmit}
                    disabled={isLoading || orderItems.length === 0}
                    className="w-full mt-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isLoading ? 'Creating Order...' : 'Create Order'}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
