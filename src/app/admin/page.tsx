'use client';

// Admin Dashboard Page

import React, { useState } from 'react';
import { useOrders } from '@/context/OrderContext';
import { CHEFS } from '../../types';
import { ArrowLeft, TrendingUp, AlertTriangle, Clock } from 'lucide-react';
import Link from 'next/link';

export default function AdminPage() {
    const { orders } = useOrders();

    // Mock prep times state (can be enhanced later with actual backend)
    const [prepTimes, setPrepTimes] = useState({
        'Jollof Rice': 15,
        'Fried Rice': 15,
        'Egusi Soup': 20,
        'Pounded Yam': 10,
        'Suya': 12,
    });

    const updatePrepTime = (item: string, time: number) => {
        setPrepTimes(prev => ({ ...prev, [item]: time }));
    };

    // Calculate Stats
    const completedOrders = orders.filter(o => o.status === 'Completed' || o.status === 'Dispatched');
    const totalOrders = completedOrders.length;

    const latenessCount = 0; // Placeholder for now

    // Chef Stats - map chef names to CHEFS array
    const chefStats = CHEFS.map(chef => {
        const chefOrders = completedOrders.filter(o => o.chef_name === chef.name);
        const count = chefOrders.length;
        return { ...chef, count };
    });

    return (
        <div className="min-h-screen bg-gray-100 p-8">
            <div className="max-w-6xl mx-auto">
                <div className="flex items-center gap-4 mb-8">
                    <Link href="/" className="bg-white p-2 rounded-full shadow-sm hover:bg-gray-50 transition-colors">
                        <ArrowLeft size={24} className="text-gray-600" />
                    </Link>
                    <h1 className="text-3xl font-bold text-gray-800">Admin Dashboard</h1>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
                                <TrendingUp size={24} />
                            </div>
                            <h3 className="text-gray-500 font-medium">Total Completed</h3>
                        </div>
                        <p className="text-3xl font-bold text-gray-800">{totalOrders}</p>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-red-100 rounded-lg text-red-600">
                                <AlertTriangle size={24} />
                            </div>
                            <h3 className="text-gray-500 font-medium">Late Orders</h3>
                        </div>
                        <p className="text-3xl font-bold text-gray-800">{latenessCount} <span className="text-sm font-normal text-gray-400">(Mock)</span></p>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-green-100 rounded-lg text-green-600">
                                <Clock size={24} />
                            </div>
                            <h3 className="text-gray-500 font-medium">Avg Prep Time</h3>
                        </div>
                        <p className="text-3xl font-bold text-gray-800">12m <span className="text-sm font-normal text-gray-400">(Mock)</span></p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Prep Time Settings */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                        <div className="p-6 border-b border-gray-100">
                            <h2 className="text-xl font-bold text-gray-800">Prep Time Configuration</h2>
                            <p className="text-gray-500 text-sm">Set expected prep times for items (in minutes)</p>
                        </div>
                        <div className="p-6">
                            <div className="space-y-4">
                                {Object.entries(prepTimes).map(([item, time]) => (
                                    <div key={item} className="flex items-center justify-between">
                                        <label className="text-gray-700 font-medium">{item}</label>
                                        <div className="flex items-center gap-2">
                                            <input
                                                type="number"
                                                className="w-20 border border-gray-300 rounded-md px-3 py-1 text-right focus:ring-blue-500 focus:border-blue-500"
                                                value={time}
                                                onChange={(e) => updatePrepTime(item, parseInt(e.target.value) || 0)}
                                            />
                                            <span className="text-gray-500 text-sm">min</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Chef Performance */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                        <div className="p-6 border-b border-gray-100">
                            <h2 className="text-xl font-bold text-gray-800">Chef Performance</h2>
                            <p className="text-gray-500 text-sm">Orders completed by chef</p>
                        </div>
                        <div className="p-0">
                            <table className="w-full text-left">
                                <thead className="bg-gray-50 text-gray-500 text-sm uppercase">
                                    <tr>
                                        <th className="px-6 py-3 font-medium">Chef Name</th>
                                        <th className="px-6 py-3 font-medium text-right">Orders Completed</th>
                                        <th className="px-6 py-3 font-medium text-right">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {chefStats.map(chef => (
                                        <tr key={chef.id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4 font-medium text-gray-800">{chef.name}</td>
                                            <td className="px-6 py-4 text-right text-gray-600">{chef.count}</td>
                                            <td className="px-6 py-4 text-right">
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                                    Active
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
