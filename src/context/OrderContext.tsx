"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Order, OrderStatus, Station, OrderItem } from '@/types';
import { supabase } from '@/lib/supabase';

// Available chefs
export const CHEF_LIST = ['Boniface', 'Paul', 'Ken', 'Kennedy'] as const;

// Cancellation reasons
export const CANCELLATION_REASONS = [
    'Customer requested',
    'Out of stock',
    'Kitchen too busy',
    'Duplicate order',
    'Payment issue',
    'Other'
] as const;

interface OrderContextType {
    orders: Order[];
    selectedStation: Station;
    setSelectedStation: (station: Station) => void;
    updateOrderStatus: (orderId: string, status: OrderStatus) => void;
    acceptOrder: (orderId: string) => void;
    assignChef: (orderId: string, chefName: string) => void;
    startPreparing: (orderId: string) => void;
    markOrderReady: (orderId: string) => void;
    packOrder: (orderId: string) => void;
    dispatchOrder: (orderId: string) => void;
    cancelOrder: (orderId: string, reason: string) => void;
    dismissCancelledOrder: (orderId: string, station: Station) => void;
    addOrder: (order: Order) => void;
    loading: boolean;
}

const OrderContext = createContext<OrderContextType | undefined>(undefined);

export const OrderProvider = ({ children }: { children: React.ReactNode }) => {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedStation, setSelectedStation] = useState<Station>('Chef');

    // Fetch orders from Supabase
    const fetchOrders = async () => {
        try {
            const { data: ordersData, error: ordersError } = await supabase
                .from('orders')
                .select('*')
                .order('created_at', { ascending: false });

            if (ordersError) throw ordersError;

            if (ordersData) {
                // Fetch items for each order
                const ordersWithItems = await Promise.all(
                    ordersData.map(async (order) => {
                        const { data: items, error: itemsError } = await supabase
                            .from('order_items')
                            .select('*')
                            .eq('order_id', order.id);

                        if (itemsError) throw itemsError;

                        return {
                            ...order,
                            items: items || []
                        } as Order;
                    })
                );

                setOrders(ordersWithItems);
            }
        } catch (error) {
            console.error('Error fetching orders:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();

        // Subscribe to real-time changes
        const ordersSubscription = supabase
            .channel('orders-channel')
            .on('postgres_changes',
                { event: '*', schema: 'public', table: 'orders' },
                () => {
                    fetchOrders();
                }
            )
            .on('postgres_changes',
                { event: '*', schema: 'public', table: 'order_items' },
                () => {
                    fetchOrders();
                }
            )
            .subscribe();

        return () => {
            ordersSubscription.unsubscribe();
        };
    }, []);

    const updateOrderStatus = async (orderId: string, status: OrderStatus) => {
        const { error } = await supabase
            .from('orders')
            .update({ status })
            .eq('id', orderId);

        if (error) {
            console.error('Error updating order status:', error);
        }
    };

    // Chef accepts order
    const acceptOrder = async (orderId: string) => {
        const { error } = await supabase
            .from('orders')
            .update({
                status: 'Accepted',
                accepted_at: new Date().toISOString()
            })
            .eq('id', orderId);

        if (error) {
            console.error('Error accepting order:', error);
        }
    };

    // Assign chef to order
    const assignChef = async (orderId: string, chefName: string) => {
        const { error } = await supabase
            .from('orders')
            .update({ chef_name: chefName })
            .eq('id', orderId);

        if (error) {
            console.error('Error assigning chef:', error);
        }
    };

    // Chef starts preparing order
    const startPreparing = async (orderId: string) => {
        const { error } = await supabase
            .from('orders')
            .update({
                status: 'Preparing',
                preparing_at: new Date().toISOString()
            })
            .eq('id', orderId);

        if (error) {
            console.error('Error starting preparation:', error);
        }
    };

    // Chef marks order ready
    const markOrderReady = async (orderId: string) => {
        const { error } = await supabase
            .from('orders')
            .update({
                status: 'Ready',
                current_station: 'Dispatch',
                ready_at: new Date().toISOString()
            })
            .eq('id', orderId);

        if (error) {
            console.error('Error marking order ready:', error);
        }
    };

    // Dispatch packs order
    const packOrder = async (orderId: string) => {
        const { error } = await supabase
            .from('orders')
            .update({
                status: 'Packed',
                current_station: 'FrontDesk',
                packed_at: new Date().toISOString()
            })
            .eq('id', orderId);

        if (error) {
            console.error('Error packing order:', error);
        }
    };

    // Front desk dispatches order
    const dispatchOrder = async (orderId: string) => {
        const { error } = await supabase
            .from('orders')
            .update({
                status: 'Dispatched',
                dispatched_at: new Date().toISOString()
            })
            .eq('id', orderId);

        if (error) {
            console.error('Error dispatching order:', error);
        }
    };

    // Cancel order with reason
    const cancelOrder = async (orderId: string, reason: string) => {
        const { error } = await supabase
            .from('orders')
            .update({
                status: 'Cancelled',
                cancelled_at: new Date().toISOString(),
                cancellation_reason: reason
            })
            .eq('id', orderId);

        if (error) {
            console.error('Error cancelling order:', error);
        }
    };

    // Dismiss cancelled order for a specific station
    const dismissCancelledOrder = async (orderId: string, station: Station) => {
        // Get current order
        const order = orders.find(o => o.id === orderId);
        if (!order) return;

        const hiddenStations = order.hiddenStations ? [...order.hiddenStations, station] : [station];

        const { error } = await supabase
            .from('orders')
            .update({ hidden_stations: hiddenStations })
            .eq('id', orderId);

        if (error) {
            console.error('Error dismissing cancelled order:', error);
        }
    };

    const addOrder = async (order: Order) => {
        // Insert order
        const { data: orderData, error: orderError } = await supabase
            .from('orders')
            .insert([{
                id: order.id,
                order_number: order.order_number,
                source: order.source,
                type: order.type,
                status: order.status,
                current_station: order.current_station,
                created_at: order.created_at,
                expected_prep_time: order.expected_prep_time,
                total_items: order.total_items,
                chef_name: order.chef_name,
                hidden_stations: order.hiddenStations || []
            }])
            .select()
            .single();

        if (orderError) {
            console.error('Error adding order:', orderError);
            return;
        }

        // Insert order items
        if (order.items && order.items.length > 0) {
            const { error: itemsError } = await supabase
                .from('order_items')
                .insert(
                    order.items.map(item => ({
                        id: item.id,
                        order_id: order.id,
                        name: item.name,
                        quantity: item.quantity,
                        notes: item.notes
                    }))
                );

            if (itemsError) {
                console.error('Error adding order items:', itemsError);
            }
        }
    };

    return (
        <OrderContext.Provider value={{
            orders,
            selectedStation,
            setSelectedStation,
            updateOrderStatus,
            acceptOrder,
            assignChef,
            startPreparing,
            markOrderReady,
            packOrder,
            dispatchOrder,
            cancelOrder,
            dismissCancelledOrder,
            addOrder,
            loading
        }}>
            {children}
        </OrderContext.Provider>
    );
};

export const useOrders = () => {
    const context = useContext(OrderContext);
    if (context === undefined) {
        throw new Error('useOrders must be used within an OrderProvider');
    }
    return context;
};
