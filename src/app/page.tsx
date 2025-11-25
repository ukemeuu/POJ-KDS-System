"use client";

import React, { useState, useMemo } from 'react';
import { useOrders } from '@/context/OrderContext';
import OrderDashboard from '@/components/OrderDashboard';
import OrderCard from '@/components/OrderCard';
import StationSelector from '@/components/StationSelector';
import ManualOrderEntry from '@/components/ManualOrderEntry';
import OrderHistory from '@/components/OrderHistory';
import AllOrdersTracker from '@/components/AllOrdersTracker';
import { Loader2, Plus, History, List } from 'lucide-react';

export default function Home() {
    const { orders, loading, selectedStation, setSelectedStation } = useOrders();
    const [showOrderEntry, setShowOrderEntry] = useState(false);
    const [showHistory, setShowHistory] = useState(false);
    const [showAllOrders, setShowAllOrders] = useState(false);

    // Filter orders based on selected station
    const filteredOrders = useMemo(() => {
        if (selectedStation === 'FrontDesk') {
            // Front desk sees new, packed, and cancelled orders
            return orders.filter(o => o.status === 'New' || o.status === 'Packed' || o.status === 'Cancelled');
        } else if (selectedStation === 'Chef') {
            // Chef sees new, accepted, preparing, and cancelled orders
            return orders.filter(o => o.status === 'New' || o.status === 'Accepted' || o.status === 'Preparing' || o.status === 'Cancelled');
        } else if (selectedStation === 'Dispatch') {
            // Dispatch sees ready, accepted, preparing, and cancelled orders
            return orders.filter(o => o.status === 'Ready' || o.status === 'Accepted' || o.status === 'Preparing' || o.status === 'Cancelled');
        }
        return orders;
    }, [orders, selectedStation]);

    // Remove orders that have been dismissed for this station
    const visibleOrders = useMemo(() => filteredOrders.filter(o => !(o.hiddenStations?.includes(selectedStation))), [filteredOrders, selectedStation]);

    const activeOrders = useMemo(() => {
        return orders.filter(o => o.status !== 'Completed' && o.status !== 'Cancelled' && o.status !== 'Dispatched');
    }, [orders]);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-50">
                <Loader2 className="w-8 h-8 animate-spin text-gray-600" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
            <header className="bg-white shadow-sm border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">Pot of Jollof KDS</h1>
                            <p className="text-sm text-gray-500 mt-1">Kitchen Display System</p>
                        </div>
                        <div className="flex items-center gap-4">
                            <button
                                onClick={() => setShowHistory(true)}
                                className="flex items-center gap-2 px-4 py-2 border-2 border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-colors"
                            >
                                <History className="w-5 h-5" />
                                History
                            </button>
                            <div className="text-right">
                                <div className="text-2xl font-bold text-gray-900">{activeOrders.length}</div>
                                <div className="text-xs text-gray-500 uppercase tracking-wide">Active Orders</div>
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="flex items-center justify-between mb-6">
                    <StationSelector
                        selectedStation={selectedStation}
                        onStationChange={setSelectedStation}
                    />

                    {selectedStation === 'FrontDesk' && (
                        <button
                            onClick={() => setShowOrderEntry(true)}
                            className="flex items-center gap-2 px-5 py-3 bg-[#ffd618] text-black font-bold rounded-lg hover:bg-[#e6c015] transition-colors shadow-md"
                        >
                            <Plus className="w-5 h-5" />
                            Create Order
                        </button>
                    )}

                    {selectedStation === 'FrontDesk' && (
                        <button
                            onClick={() => setShowAllOrders(true)}
                            className="flex items-center gap-2 px-5 py-3 bg-black text-[#ffd618] font-bold rounded-lg hover:bg-gray-800 transition-colors shadow-md"
                        >
                            <List className="w-5 h-5" />
                            Track All Orders
                        </button>
                    )}
                </div>

                {visibleOrders.length === 0 ? (
                    <div className="text-center py-12">
                        <div className="text-gray-400 text-lg">
                            No orders found
                        </div>
                        <div className="text-gray-500 text-sm mt-2">
                            {selectedStation === 'FrontDesk' && 'Create a new order to get started'}
                            {selectedStation === 'Chef' && 'Waiting for new orders...'}
                            {selectedStation === 'Dispatch' && 'No orders ready for packing or incoming'}
                        </div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {visibleOrders.map((order) => (
                            <OrderCard key={order.id} order={order} />
                        ))}
                    </div>
                )}
            </main>

            {showOrderEntry && (
                <ManualOrderEntry onClose={() => setShowOrderEntry(false)} />
            )}

            {showHistory && (
                <OrderHistory orders={orders} onClose={() => setShowHistory(false)} />
            )}

            {showAllOrders && (
                <AllOrdersTracker orders={orders} onClose={() => setShowAllOrders(false)} />
            )}
        </div>
    );
}
