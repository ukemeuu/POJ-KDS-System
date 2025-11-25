"use client";

import React, { useMemo } from 'react';
import { Order } from '@/types';
import { formatDistanceToNow, format } from 'date-fns';
import { X, MapPin, User, Clock } from 'lucide-react';

interface AllOrdersTrackerProps {
    orders: Order[];
    onClose: () => void;
}

const AllOrdersTracker: React.FC<AllOrdersTrackerProps> = ({ orders, onClose }) => {
    // Filter to show active orders (not completed/cancelled/dispatched)
    const activeOrders = useMemo(() => {
        return orders
            .filter(o => o.status !== 'Completed' && o.status !== 'Cancelled' && o.status !== 'Dispatched')
            .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
    }, [orders]);

    const getStatusColor = (status: string) => {
        const colors = {
            'New': 'bg-gray-100 text-gray-800 border-gray-300',
            'Accepted': 'bg-blue-100 text-blue-800 border-blue-300',
            'Preparing': 'bg-indigo-100 text-indigo-800 border-indigo-300',
            'Ready': 'bg-green-100 text-green-800 border-green-300',
            'Packed': 'bg-yellow-100 text-yellow-800 border-yellow-300',
        };
        return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
    };

    const getStationBadge = (station: string) => {
        const badges = {
            'FrontDesk': { label: 'Front Desk', color: 'bg-yellow-500' },
            'Chef': { label: 'Chef Station', color: 'bg-blue-500' },
            'Dispatch': { label: 'Dispatch', color: 'bg-green-500' },
        };
        return badges[station as keyof typeof badges] || { label: station, color: 'bg-gray-500' };
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-5xl w-full max-h-[85vh] overflow-hidden flex flex-col">
                {/* Header */}
                <div className="bg-gradient-to-r from-yellow-600 to-yellow-500 text-white px-6 py-4 flex justify-between items-center">
                    <div>
                        <h2 className="text-2xl font-bold">All Active Orders</h2>
                        <p className="text-sm text-yellow-100 mt-1">
                            Track all orders across stations
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                    >
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* Order List */}
                <div className="flex-1 overflow-y-auto p-6">
                    {activeOrders.length === 0 ? (
                        <div className="text-center py-12">
                            <div className="text-gray-400 text-lg">No active orders</div>
                            <div className="text-gray-500 text-sm mt-2">
                                All orders have been completed
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {activeOrders.map((order) => {
                                const station = getStationBadge(order.current_station);
                                const isLate = (Date.now() - new Date(order.created_at).getTime()) / 1000 / 60 > order.expected_prep_time;

                                return (
                                    <div
                                        key={order.id}
                                        className={`bg-white border-2 rounded-lg p-4 hover:shadow-md transition-shadow ${isLate ? 'border-red-300 bg-red-50' : 'border-gray-200'}`}
                                    >
                                        <div className="flex items-start justify-between mb-2">
                                            <div className="flex items-center gap-3">
                                                <div className="flex items-center justify-center w-12 h-12 bg-gray-100 rounded-full font-bold text-lg text-gray-800">
                                                    {order.order_number.replace('#', '')}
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
                                                        <span className="text-xs font-semibold px-2 py-1 rounded bg-gray-100 text-gray-600">
                                                            {order.total_items} items
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className={`text-sm font-medium flex items-center gap-1 ${isLate ? 'text-red-700 font-bold' : 'text-gray-600'}`}>
                                                <Clock className="w-4 h-4" />
                                                {formatDistanceToNow(new Date(order.created_at), { addSuffix: true })}
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3 mt-3 pt-3 border-t border-gray-200">
                                            {/* Current Station */}
                                            <div className="flex items-center gap-2">
                                                <MapPin className="w-4 h-4 text-gray-500" />
                                                <span className={`text-xs font-bold px-3 py-1.5 rounded-full text-white ${station.color}`}>
                                                    {station.label}
                                                </span>
                                            </div>

                                            {/* Status */}
                                            <span className={`text-xs font-semibold px-3 py-1.5 rounded-full border-2 ${getStatusColor(order.status)}`}>
                                                {order.status}
                                            </span>

                                            {/* Chef */}
                                            {order.chef_name && (
                                                <div className="flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-full bg-blue-100 text-blue-800 border-2 border-blue-300">
                                                    <User className="w-3 h-3" />
                                                    {order.chef_name}
                                                </div>
                                            )}

                                            {/* Late indicator */}
                                            {isLate && (
                                                <span className="ml-auto text-xs font-bold px-3 py-1.5 rounded-full bg-red-600 text-white animate-pulse">
                                                    LATE
                                                </span>
                                            )}
                                        </div>

                                        {/* Timeline */}
                                        <div className="mt-3 pt-3 border-t border-gray-100">
                                            <div className="flex items-center gap-2 text-xs text-gray-600">
                                                <span className="font-semibold">Timeline:</span>
                                                {order.accepted_at && <span>✓ Accepted</span>}
                                                {order.preparing_at && <span>→ Preparing</span>}
                                                {order.ready_at && <span>→ Ready</span>}
                                                {order.packed_at && <span>→ Packed</span>}
                                            </div>
                                        </div>

                                        {order.notes && (
                                            <div className="mt-2 p-2 bg-yellow-50 border border-yellow-200 rounded text-xs text-gray-700">
                                                <span className="font-semibold">Note:</span> {order.notes}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex justify-between items-center">
                    <div className="text-sm text-gray-600">
                        <span className="font-semibold">{activeOrders.length}</span> active order{activeOrders.length !== 1 ? 's' : ''}
                    </div>
                    <button
                        onClick={onClose}
                        className="px-6 py-2 bg-gray-800 text-white font-semibold rounded-lg hover:bg-gray-700 transition-colors"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AllOrdersTracker;
