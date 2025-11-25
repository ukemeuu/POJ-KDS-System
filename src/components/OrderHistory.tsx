"use client";

import React, { useMemo, useState } from 'react';
import { Order } from '@/types';
import { formatDistanceToNow, format, isWithinInterval, startOfDay, endOfDay } from 'date-fns';
import { X, Clock, CheckCircle, Calendar } from 'lucide-react';

interface OrderHistoryProps {
    orders: Order[];
    onClose: () => void;
}

const OrderHistory: React.FC<OrderHistoryProps> = ({ orders, onClose }) => {
    const today = new Date().toISOString().slice(0, 10);
    const [startDate, setStartDate] = useState(today);
    const [endDate, setEndDate] = useState(today);

    // Filter to show only completed and dispatched orders
    const historicalOrders = useMemo(() => {
        let filtered = orders.filter(o => o.status === 'Dispatched' || o.status === 'Completed');

        // Apply date filtering if dates are selected
        if (startDate || endDate) {
            filtered = filtered.filter(order => {
                const processedDateStr = order.dispatched_at || order.completed_at || order.created_at;
                const orderDate = new Date(processedDateStr);
                if (startDate && endDate) {
                    const start = startOfDay(new Date(startDate));
                    const end = endOfDay(new Date(endDate));
                    return isWithinInterval(orderDate, { start, end });
                } else if (startDate) {
                    return orderDate >= startOfDay(new Date(startDate));
                } else if (endDate) {
                    return orderDate <= endOfDay(new Date(endDate));
                }
                return true;
            });
        }

        return filtered.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    }, [orders, startDate, endDate]);

    const getStatusColor = (status: string) => {
        return status === 'Dispatched' ? 'bg-purple-100 text-purple-800' : 'bg-gray-100 text-gray-800';
    };

    const clearDateFilter = () => {
        const today = new Date().toISOString().slice(0, 10);
        setStartDate(today);
        setEndDate(today);
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[85vh] overflow-hidden flex flex-col">
                {/* Header */}
                <div className="bg-gradient-to-r from-gray-800 to-gray-700 text-white px-6 py-4 flex justify-between items-center">
                    <div>
                        <h2 className="text-2xl font-bold">Order History</h2>
                        <p className="text-sm text-gray-300 mt-1">
                            {historicalOrders.length} order{historicalOrders.length !== 1 ? 's' : ''} found
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                    >
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* Date Filter */}
                <div className="bg-[#ffd618] px-6 py-4 border-b border-gray-200">
                    <div className="flex items-center gap-4 flex-wrap">
                        <div className="flex items-center gap-2 text-black font-semibold">
                            <Calendar className="w-5 h-5" />
                            <span>Filter by Date:</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <label className="text-sm font-medium text-black">From:</label>
                            <input
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                className="px-3 py-2 border-2 border-black rounded-lg focus:ring-2 focus:ring-black focus:border-transparent text-sm font-medium"
                            />
                        </div>
                        <div className="flex items-center gap-2">
                            <label className="text-sm font-medium text-black">To:</label>
                            <input
                                type="date"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                className="px-3 py-2 border-2 border-black rounded-lg focus:ring-2 focus:ring-black focus:border-transparent text-sm font-medium"
                            />
                        </div>
                        {(startDate || endDate) && (
                            <button
                                onClick={clearDateFilter}
                                className="px-4 py-2 bg-black text-[#ffd618] font-bold rounded-lg hover:bg-gray-800 transition-colors text-sm"
                            >
                                Clear Filter
                            </button>
                        )}
                    </div>
                    {(startDate || endDate) && (
                        <div className="mt-2 text-sm text-black font-medium">
                            Showing orders {startDate && `from ${format(new Date(startDate), 'MMM d, yyyy')}`}
                            {startDate && endDate && ' '}
                            {endDate && `to ${format(new Date(endDate), 'MMM d, yyyy')}`}
                        </div>
                    )}
                </div>

                {/* Order List */}
                <div className="flex-1 overflow-y-auto p-6">
                    {historicalOrders.length === 0 ? (
                        <div className="text-center py-12">
                            <div className="text-gray-400 text-lg">
                                {startDate || endDate ? 'No orders found for selected date range' : 'No order history yet'}
                            </div>
                            <div className="text-gray-500 text-sm mt-2">
                                {startDate || endDate ? 'Try adjusting your date filter' : 'Completed orders will appear here'}
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {historicalOrders.map((order) => (
                                <div
                                    key={order.id}
                                    className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                                >
                                    <div className="flex items-start justify-between mb-3">
                                        <div className="flex items-center gap-3">
                                            <div className="flex items-center justify-center w-10 h-10 bg-green-100 rounded-full">
                                                <CheckCircle className="w-5 h-5 text-green-600" />
                                            </div>
                                            <div>
                                                <h3 className="text-lg font-bold text-gray-900">{order.order_number}</h3>
                                                <div className="flex items-center gap-2 mt-1">
                                                    <span className="text-xs font-semibold px-2 py-1 rounded bg-gray-100 text-gray-600">
                                                        {order.source}
                                                    </span>
                                                    <span className="text-xs font-semibold px-2 py-1 rounded bg-gray-100 text-gray-600">
                                                        {order.type}
                                                    </span>
                                                    <span className={`text-xs font-semibold px-2 py-1 rounded ${getStatusColor(order.status)}`}>
                                                        {order.status}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-sm font-medium text-gray-900">
                                                {format(new Date(order.created_at), 'MMM d, h:mm a')}
                                            </div>
                                            <div className="text-xs text-gray-500 mt-1">
                                                {formatDistanceToNow(new Date(order.created_at), { addSuffix: true })}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-3 border-t border-gray-100">
                                        <div>
                                            <div className="text-xs text-gray-500 uppercase tracking-wide">Items</div>
                                            <div className="text-lg font-bold text-gray-900 mt-1">{order.total_items}</div>
                                        </div>
                                        <div>
                                            <div className="text-xs text-gray-500 uppercase tracking-wide">Prep Time</div>
                                            <div className="text-lg font-bold text-gray-900 mt-1">{order.expected_prep_time} min</div>
                                        </div>
                                        {order.chef_name && (
                                            <div>
                                                <div className="text-xs text-gray-500 uppercase tracking-wide">Chef</div>
                                                <div className="text-sm font-bold text-gray-900 mt-1">{order.chef_name}</div>
                                            </div>
                                        )}
                                        {order.dispatched_at && (
                                            <div>
                                                <div className="text-xs text-gray-500 uppercase tracking-wide">Dispatched</div>
                                                <div className="text-sm text-gray-700 mt-1">
                                                    {formatDistanceToNow(new Date(order.dispatched_at), { addSuffix: true })}
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {order.notes && (
                                        <div className="mt-3 p-2 bg-yellow-50 border border-[#ffd618] rounded text-sm text-gray-700">
                                            <span className="font-semibold">Note:</span> {order.notes}
                                        </div>
                                    )}

                                    {order.items.length > 0 && (
                                        <div className="mt-3 text-xs text-gray-600">
                                            <span className="font-semibold">Items:</span> {order.items.map(item => `${item.quantity}x ${item.name}`).join(', ')}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
                    <button
                        onClick={onClose}
                        className="w-full px-6 py-3 bg-gray-800 text-white font-semibold rounded-lg hover:bg-gray-700 transition-colors"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};

export default OrderHistory;
