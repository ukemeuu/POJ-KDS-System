import { NextResponse } from 'next/server';

// Mock Data
const MOCK_ORDERS = [
    {
        id: '1',
        orderNumber: '#101',
        type: 'Delivery',
        items: [
            { id: 'i1', name: 'Jollof Rice', quantity: 2 },
            { id: 'i2', name: 'Chicken', quantity: 2 }
        ],
        status: 'Pending',
        createdAt: new Date().toISOString(),
        expectedPrepTime: 15
    },
    {
        id: '2',
        orderNumber: '#102',
        type: 'Dine-in',
        items: [
            { id: 'i3', name: 'Fried Rice', quantity: 1 },
            { id: 'i4', name: 'Salad', quantity: 1 }
        ],
        status: 'In Progress',
        createdAt: new Date(Date.now() - 1000 * 60 * 5).toISOString(), // 5 mins ago
        expectedPrepTime: 12
    }
];

export async function GET() {
    return NextResponse.json(MOCK_ORDERS);
}

export async function POST(request: Request) {
    const body = await request.json();
    // In a real app, validate and save to DB
    const newOrder = {
        id: Math.random().toString(36).substr(2, 9),
        ...body,
        createdAt: new Date().toISOString(),
        status: 'Pending'
    };
    return NextResponse.json(newOrder, { status: 201 });
}
