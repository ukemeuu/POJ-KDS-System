"use client";

import React, { useState } from 'react';
import { OrderSource, OrderType, Order } from '@/types';
import { X } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { useOrders } from '@/context/OrderContext';

interface ManualOrderEntryProps {
    onClose: () => void;
}

const ManualOrderEntry: React.FC<ManualOrderEntryProps> = ({ onClose }) => {
    const { addOrder, orders } = useOrders();
    const [source, setSource] = useState<OrderSource>('POS');
    const [type, setType] = useState<OrderType>('Dine-in');
    const [itemCount, setItemCount] = useState(1);
    const [notes, setNotes] = useState('');
    const [prepTime, setPrepTime] = useState(15);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (itemCount < 1) {
            alert('Please enter at least 1 item');
            return;
        }

        // Generate order number
        const orderNumber = `#${(orders.length + 101).toString()}`;
        const orderId = uuidv4();

        const newOrder: Order = {
            id: orderId,
            order_number: orderNumber,
            source,
            type,
            status: 'New',
            current_station: 'Chef',
            created_at: new Date().toISOString(),
            expected_prep_time: prepTime,
            total_items: itemCount,
            items: [], // Empty items array since we're just tracking count
            notes: notes || undefined
        };

        addOrder(newOrder);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full">
                <div className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center rounded-t-xl">
                    <h2 className="text-2xl font-bold text-gray-900">Create New Order</h2>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-5">
                    {/* Order Source & Type */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Order Source
                            </label>
                            <select
                                value={source}
                                onChange={(e) => setSource(e.target.value as OrderSource)}
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                            >
                                <option value="POS">POS</option>
                                <option value="UberEats">UberEats</option>
                                <option value="Glovo">Glovo</option>
                                <option value="BoltFood">BoltFood</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Order Type
                            </label>
                            <select
                                value={type}
                                onChange={(e) => setType(e.target.value as OrderType)}
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                            >
                                <option value="Dine-in">Dine-in</option>
                                <option value="Delivery">Delivery</option>
                                <option value="Pickup">Pickup</option>
                            </select>
                        </div>
                    </div>

                    {/* Number of Items */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Number of Items
                        </label>
                        <input
                            type="number"
                            min="1"
                            max="50"
                            value={itemCount}
                            onChange={(e) => setItemCount(parseInt(e.target.value) || 1)}
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent text-lg font-semibold"
                            required
                        />
                        <p className="text-xs text-gray-500 mt-1">Total number of items in this order</p>
                    </div>

                    {/* Order Notes */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Order Notes (Optional)
                        </label>
                        <textarea
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Any special instructions..."
                            rows={3}
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent resize-none"
                        />
                    </div>

                    {/* Prep Time */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Expected Prep Time (minutes)
                        </label>
                        <input
                            type="number"
                            min="5"
                            max="120"
                            value={prepTime}
                            onChange={(e) => setPrepTime(parseInt(e.target.value) || 15)}
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                        />
                    </div>

                    {/* Submit Buttons */}
                    <div className="flex gap-3 pt-4 border-t border-gray-200">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="flex-1 px-6 py-3 bg-yellow-500 text-white font-semibold rounded-lg hover:bg-yellow-600 transition-colors shadow-md"
                        >
                            Create Order
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ManualOrderEntry;
