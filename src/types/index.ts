export type OrderStatus = 'New' | 'Accepted' | 'Preparing' | 'Ready' | 'Packed' | 'Dispatched' | 'Completed' | 'Cancelled';
export type OrderType = 'Dine-in' | 'Delivery' | 'Pickup';
export type OrderSource = 'POS' | 'UberEats' | 'Glovo' | 'BoltFood';
export type Station = 'FrontDesk' | 'Chef' | 'Dispatch';

export interface OrderItem {
    id: string;
    order_id: string;
    name: string;
    quantity: number;
    notes?: string;
}

export interface Order {
    id: string;
    order_number: string;
    source: OrderSource;
    type: OrderType;
    status: OrderStatus;
    current_station: Station;
    created_at: string; // ISO string
    expected_prep_time: number; // in minutes
    total_items: number; // Total number of items in order
    chef_name?: string; // Name of assigned chef
    accepted_at?: string;
    preparing_at?: string;
    ready_at?: string;
    packed_at?: string;
    dispatched_at?: string;
    completed_at?: string;
    cancelled_at?: string;
    cancellation_reason?: string; // Reason for cancellation
    hiddenStations?: Station[]; // Stations that have dismissed this cancelled order
    items: OrderItem[];
    notes?: string;
}

export interface User {
    id: string;
    name: string;
    role: 'Chef' | 'Admin';
}

export interface Chef {
    id: string;
    name: string;
}

// Chef list for the system
export const CHEFS: Chef[] = [
    { id: '1', name: 'Boniface' },
    { id: '2', name: 'Paul' },
    { id: '3', name: 'Ken' },
    { id: '4', name: 'Kennedy' }
];

