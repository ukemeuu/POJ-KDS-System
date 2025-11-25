import React, { useMemo, useState } from 'react';
import { Order } from '@/types';
import { formatDistanceToNow } from 'date-fns';
import { Clock, CheckCircle2, Package, Send, AlertTriangle, User, Play, XCircle } from 'lucide-react';
import { useOrders, CHEF_LIST, CANCELLATION_REASONS } from '@/context/OrderContext';

interface OrderCardProps {
    order: Order;
}

const OrderCard: React.FC<OrderCardProps> = ({ order }) => {
    const { selectedStation, acceptOrder, assignChef, startPreparing, markOrderReady, packOrder, dispatchOrder, cancelOrder, dismissCancelledOrder } = useOrders();
    const [showChefSelector, setShowChefSelector] = useState(false);
    const [showCancelDialog, setShowCancelDialog] = useState(false);
    const [selectedReason, setSelectedReason] = useState('');
    const [customReason, setCustomReason] = useState('');

    const timeElapsed = useMemo(() => {
        return formatDistanceToNow(new Date(order.created_at), { addSuffix: true });
    }, [order.created_at]);

    // Check if order needs urgent acceptance (2+ minutes without acceptance)
    const needsUrgentAcceptance = useMemo(() => {
        if (order.status !== 'New') return false;
        const created = new Date(order.created_at).getTime();
        const now = Date.now();
        const diffMinutes = (now - created) / 1000 / 60;
        return diffMinutes >= 2;
    }, [order.created_at, order.status]);

    // Check if order is delayed (5+ minutes past expected prep time)
    const isDelayed = useMemo(() => {
        const created = new Date(order.created_at).getTime();
        const now = Date.now();
        const diffMinutes = (now - created) / 1000 / 60;
        return diffMinutes > (order.expected_prep_time + 5);
    }, [order.created_at, order.expected_prep_time]);

    // Check if order is late (past expected prep time)
    const isLate = useMemo(() => {
        const created = new Date(order.created_at).getTime();
        const now = Date.now();
        const diffMinutes = (now - created) / 1000 / 60;
        return diffMinutes > order.expected_prep_time;
    }, [order.created_at, order.expected_prep_time]);

    // Check if this is an incoming order for dispatch (accepted/preparing by chef, not yet ready)
    const isIncoming = useMemo(() => {
        return selectedStation === 'Dispatch' && (order.status === 'Accepted' || order.status === 'Preparing');
    }, [selectedStation, order.status]);

    const handleAccept = () => {
        acceptOrder(order.id);
        setShowChefSelector(true);
    };

    const handleChefSelect = (chefName: string) => {
        assignChef(order.id, chefName);
        setShowChefSelector(false);
    };

    const handleCancelOrder = () => {
        const reason = selectedReason === 'Other' ? customReason : selectedReason;
        if (reason) {
            cancelOrder(order.id, reason);
            setShowCancelDialog(false);
            setSelectedReason('');
            setCustomReason('');
        }
    };

    const handleAction = () => {
        if (selectedStation === 'Chef') {
            if (order.status === 'New') {
                handleAccept();
            } else if (order.status === 'Accepted' && order.chef_name) {
                startPreparing(order.id);
            } else if (order.status === 'Preparing') {
                markOrderReady(order.id);
            }
        } else if (selectedStation === 'Dispatch' && order.status === 'Ready') {
            packOrder(order.id);
        } else if (selectedStation === 'FrontDesk' && order.status === 'Packed') {
            dispatchOrder(order.id);
        }
    };

    const getActionButton = () => {
        if (selectedStation === 'Chef') {
            if (order.status === 'New') {
                return {
                    text: 'Accept Order',
                    icon: <CheckCircle2 className="w-4 h-4" />,
                    color: needsUrgentAcceptance ? 'blink-red-button' : 'bg-[#ffd618] hover:bg-[#e6c015] text-black'
                };
            } else if (order.status === 'Accepted' && order.chef_name) {
                return { text: 'Start Preparing', icon: <Play className="w-4 h-4" />, color: 'bg-black hover:bg-gray-800 text-[#ffd618]' };
            } else if (order.status === 'Preparing') {
                return { text: 'Mark Ready', icon: <CheckCircle2 className="w-4 h-4" />, color: 'bg-green-600 hover:bg-green-700 text-white' };
            }
        } else if (selectedStation === 'Dispatch' && order.status === 'Ready') {
            return { text: 'Pack Order', icon: <Package className="w-4 h-4" />, color: 'bg-green-600 hover:bg-green-700 text-white' };
        } else if (selectedStation === 'FrontDesk' && order.status === 'Packed') {
            return { text: 'Dispatch', icon: <Send className="w-4 h-4" />, color: 'bg-[#ffd618] hover:bg-[#e6c015] text-black' };
        }
        return null;
    };

    const getCardClasses = () => {
        // Delayed orders (5+ min past due) - red blinking
        if (isDelayed && order.status !== 'Ready' && order.status !== 'Packed' && order.status !== 'Dispatched') {
            return 'border-l-4 rounded-lg shadow-sm p-4 mb-4 blink-red border-red-600 transition-all duration-200 hover:shadow-md';
        }

        // Incoming orders on dispatch - yellow blinking
        if (isIncoming) {
            return 'border-l-4 rounded-lg shadow-sm p-4 mb-4 blink-yellow border-[#ffd618] transition-all duration-200 hover:shadow-md';
        }

        // Default status colors
        const statusColor = {
            'New': 'bg-gray-100 border-gray-400',
            'Accepted': 'bg-blue-50 border-blue-400',
            'Preparing': 'bg-indigo-50 border-indigo-400',
            'Ready': 'bg-green-50 border-green-400',
            'Packed': 'bg-yellow-50 border-[#ffd618]',
            'Dispatched': 'bg-purple-50 border-purple-400',
            'Completed': 'bg-gray-200 border-gray-400 opacity-75',
            'Cancelled': 'bg-red-50 border-red-300',
        }[order.status];

        return `border-l-4 rounded-lg shadow-sm p-4 mb-4 ${statusColor} transition-all duration-200 hover:shadow-md`;
    };

    const actionButton = getActionButton();

    return (
        <div className={getCardClasses()}>
            {/* Cancellation Dialog */}
            {showCancelDialog && (
                <div className="mb-3 p-4 bg-white border-2 border-red-500 rounded-lg shadow-lg">
                    <div className="flex items-center gap-2 mb-3">
                        <XCircle className="w-5 h-5 text-red-600" />
                        <h4 className="font-bold text-gray-900">Cancel Order {order.order_number}</h4>
                    </div>
                    <div className="mb-3">
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Select Cancellation Reason:
                        </label>
                        <select
                            value={selectedReason}
                            onChange={(e) => setSelectedReason(e.target.value)}
                            className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent font-medium"
                        >
                            <option value="">-- Select Reason --</option>
                            {CANCELLATION_REASONS.map((reason) => (
                                <option key={reason} value={reason}>{reason}</option>
                            ))}
                        </select>
                    </div>
                    {selectedReason === 'Other' && (
                        <div className="mb-3">
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Specify Reason:
                            </label>
                            <input
                                type="text"
                                value={customReason}
                                onChange={(e) => setCustomReason(e.target.value)}
                                placeholder="Enter cancellation reason..."
                                className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                            />
                        </div>
                    )}
                    <div className="flex gap-2">
                        <button
                            onClick={() => {
                                setShowCancelDialog(false);
                                setSelectedReason('');
                                setCustomReason('');
                            }}
                            className="flex-1 px-4 py-2 bg-gray-200 text-gray-800 font-bold rounded-lg hover:bg-gray-300 transition-colors"
                        >
                            Keep Order
                        </button>
                        <button
                            onClick={handleCancelOrder}
                            disabled={!selectedReason || (selectedReason === 'Other' && !customReason)}
                            className="flex-1 px-4 py-2 bg-red-600 text-white font-bold rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Confirm Cancel
                        </button>
                    </div>
                </div>
            )}

            {/* Urgent Acceptance Alert */}
            {needsUrgentAcceptance && (
                <div className="mb-3 p-2 bg-red-600 text-white rounded-lg flex items-center gap-2 font-semibold animate-pulse">
                    <AlertTriangle className="w-5 h-5" />
                    <span>URGENT - Order must be accepted within 2 minutes!</span>
                </div>
            )}

            {/* Alert Banner for Delayed Orders */}
            {isDelayed && order.status !== 'Ready' && order.status !== 'Packed' && order.status !== 'Dispatched' && (
                <div className="mb-3 p-2 bg-red-600 text-white rounded-lg flex items-center gap-2 font-semibold animate-pulse">
                    <AlertTriangle className="w-5 h-5" />
                    <span>ORDER RUNNING LATE - {Math.floor((Date.now() - new Date(order.created_at).getTime()) / 1000 / 60 - order.expected_prep_time)} min overdue</span>
                </div>
            )}

            {/* Alert Banner for Incoming Orders on Dispatch */}
            {isIncoming && (
                <div className="mb-3 p-2 bg-[#ffd618] text-black rounded-lg flex items-center gap-2 font-semibold">
                    <AlertTriangle className="w-5 h-5" />
                    <span>INCOMING ORDER - Being prepared by {order.chef_name || 'chef'}</span>
                </div>
            )}

            {/* Chef Selector */}
            {showChefSelector && order.status === 'Accepted' && !order.chef_name && (
                <div className="mb-3 p-3 bg-[#ffd618]/20 border-2 border-[#ffd618] rounded-lg">
                    <div className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
                        <User className="w-4 h-4" />
                        Assign Chef:
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                        {CHEF_LIST.map((chef) => (
                            <button
                                key={chef}
                                onClick={() => handleChefSelect(chef)}
                                className="px-3 py-2 bg-black border-2 border-black text-[#ffd618] font-medium rounded-lg hover:bg-gray-800 transition-colors"
                            >
                                {chef}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            <div className="flex justify-between items-start mb-2">
                <div>
                    <h3 className="text-lg font-bold text-gray-800">{order.order_number}</h3>
                    <div className="flex gap-2 mt-1 flex-wrap">
                        <span className="text-xs font-semibold px-2 py-1 rounded bg-white border border-gray-200 text-gray-600">
                            {order.source} • {order.type}
                        </span>
                        <span className="text-xs font-semibold px-2 py-1 rounded bg-white border border-gray-200 text-gray-600">
                            {order.status}
                        </span>
                        {order.chef_name && (
                            <span className="text-xs font-semibold px-2 py-1 rounded bg-black text-[#ffd618] flex items-center gap-1">
                                <User className="w-3 h-3" />
                                {order.chef_name}
                            </span>
                        )}
                    </div>
                </div>

            </div>

            <div className="my-3 border-t border-b border-gray-200/50 py-3">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <span className="text-2xl font-bold text-gray-800">{order.total_items}</span>
                        <span className="text-sm text-gray-600">item{order.total_items !== 1 ? 's' : ''}</span>
                    </div>
                    {order.items.length > 0 && (
                        <div className="text-xs text-gray-500">
                            {order.items.map(item => `${item.quantity}x ${item.name}`).join(', ')}
                        </div>
                    )}
                </div>
            </div>

            {order.notes && (
                <div className="mb-3 p-2 bg-yellow-50 border border-[#ffd618] rounded text-sm text-gray-700">
                    <span className="font-semibold">Note:</span> {order.notes}
                </div>
            )}

            <div className="flex justify-between items-center mt-3">
                <div className="text-xs text-gray-500 space-y-0.5">
                    <div>Prep time: {order.expected_prep_time} min</div>
                    {order.status !== 'Ready' && order.status !== 'Cancelled' && (
                        <div className="text-indigo-600">
                            Ready in {Math.max(0, Math.ceil(order.expected_prep_time - ((Date.now() - new Date(order.created_at).getTime()) / 60000)))} min
                        </div>
                    )}
                </div>

                <div className="flex gap-2">
                    {/* Cancel Button - Only for Front Desk on New or Packed orders */}
                    {selectedStation === 'FrontDesk' && (order.status === 'New' || order.status === 'Packed') && (
                        <button
                            onClick={() => setShowCancelDialog(true)}
                            className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-bold rounded-lg transition-colors shadow-sm"
                        >
                            <XCircle className="w-4 h-4" />
                            Cancel
                        </button>
                    )}

                    {actionButton && (
                        <button
                            onClick={handleAction}
                            disabled={order.status === 'Accepted' && !order.chef_name}
                            className={`flex items-center gap-2 px-4 py-2 ${actionButton.color} text-sm font-bold rounded-lg transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed`}
                        >
                            {actionButton.icon}
                            {actionButton.text}
                        </button>
                    )}
                </div>
                {/* Cancelled Order Banner with Dismiss */}
                {order.status === 'Cancelled' && !(order.hiddenStations?.includes(selectedStation)) && (
                    <div className="flex items-center justify-between mt-2">
                        <div className="text-sm text-red-600 font-semibold">
                            Cancelled: {order.cancellation_reason}
                        </div>
                        <button
                            onClick={() => dismissCancelledOrder(order.id, selectedStation)}
                            className="px-2 py-1 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 text-sm"
                        >
                            Dismiss
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default OrderCard;
