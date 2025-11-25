```
import React, { useMemo, useState } from 'react';
import { useOrders } from '@/context/OrderContext';
import { formatDistanceToNow } from 'date-fns';

const OrderDashboard: React.FC = () => {
    const { orders } = useOrders();
    const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]); // YYYY-MM-DD format

    // Helper to check if two dates are the same day
    const isSameDay = (date1: string | Date, date2: string | Date) => {
        const d1 = new Date(date1);
        const d2 = new Date(date2);
        return d1.getFullYear() === d2.getFullYear() &&
               d1.getMonth() === d2.getMonth() &&
               d1.getDate() === d2.getDate();
    };

    // Filter orders based on the selected date
    const filteredOrders = useMemo(() => {
        return orders.filter(o => isSameDay(o.created_at, selectedDate));
    }, [orders, selectedDate]);

    // Determine categories
    const onTimeOrders = useMemo(() => {
        return filteredOrders.filter(o => o.status !== 'Cancelled' && !(o.status !== 'Ready' && o.status !== 'Packed' && o.status !== 'Dispatched' && o.status !== 'Completed' && (
            // delayed condition similar to page logic
            (() => {
                const created = new Date(o.created_at).getTime();
                const now = Date.now();
                const diff = (now - created) / 60000; // minutes
                return diff > o.expected_prep_time + 5;
            })()
        ));
    }, [filteredOrders]);

    const delayedOrders = useMemo(() => {
        return filteredOrders.filter(o => {
            if (o.status === 'Cancelled' || o.status === 'Ready' || o.status === 'Packed' || o.status === 'Dispatched' || o.status === 'Completed') return false;
            const created = new Date(o.created_at).getTime();
            const now = Date.now();
            const diff = (now - created) / 60000; // minutes
            return diff > o.expected_prep_time + 5;
        });
    }, [filteredOrders]);

    const cancelledOrders = useMemo(() => filteredOrders.filter(o => o.status === 'Cancelled'), [filteredOrders]);

    const Card = ({ title, count, ordersList }: { title: string; count: number; ordersList: typeof orders }) => (
        <div className="bg-white rounded-lg shadow p-4 flex flex-col">
            <h3 className="text-lg font-semibold mb-2">{title}</h3>
            <p className="text-2xl font-bold mb-2">{count}</p>
            {ordersList.length > 0 && (
                <ul className="text-sm space-y-1 overflow-y-auto max-h-32">
                    {ordersList.map(o => (
                        <li key={o.id} className="flex justify-between">
                            <span>{o.order_number}</span>
                            <span className="text-gray-500">{formatDistanceToNow(new Date(o.created_at), { addSuffix: true })}</span>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );

    return (
        <div className="p-4">
            <div className="mb-4 flex items-center space-x-2">
                <label htmlFor="orderDate" className="font-medium">Select Date:</label>
                <input
                    type="date"
                    id="orderDate"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="border rounded-md p-1"
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <Card title="Total Orders" count={filteredOrders.length} ordersList={filteredOrders} />
                <Card title="On‑time Orders" count={onTimeOrders.length} ordersList={onTimeOrders} />
                <Card title="Delayed Orders" count={delayedOrders.length} ordersList={delayedOrders} />
                <Card title="Cancelled Orders" count={cancelledOrders.length} ordersList={cancelledOrders} />
            </div>
        </div>
    );
};

export default OrderDashboard;
```
