import React from 'react';
import { Station } from '@/types';
import { UtensilsCrossed, Package, Users } from 'lucide-react';

interface StationSelectorProps {
    selectedStation: Station;
    onStationChange: (station: Station) => void;
}

const StationSelector: React.FC<StationSelectorProps> = ({ selectedStation, onStationChange }) => {
    const stations: { value: Station; label: string; icon: React.ReactNode; color: string }[] = [
        {
            value: 'FrontDesk',
            label: 'Front Desk',
            icon: <Users className="w-4 h-4" />,
            color: 'bg-[#ffd618] text-black'
        },
        {
            value: 'Chef',
            label: 'Chef Station',
            icon: <UtensilsCrossed className="w-4 h-4" />,
            color: 'bg-black text-[#ffd618]'
        },
        {
            value: 'Dispatch',
            label: 'Dispatch Station',
            icon: <Package className="w-4 h-4" />,
            color: 'bg-green-600 text-white'
        },
    ];

    return (
        <div className="flex gap-3 mb-6 overflow-x-auto pb-2">
            {stations.map((station) => (
                <button
                    key={station.value}
                    onClick={() => onStationChange(station.value)}
                    className={`flex items-center gap-2 px-5 py-3 rounded-lg font-semibold text-sm whitespace-nowrap transition-all duration-200 ${selectedStation === station.value
                        ? `${station.color} shadow-lg scale-105`
                        : 'bg-white text-gray-700 border-2 border-gray-200 hover:bg-gray-50 hover:border-gray-300'
                        }`}
                >
                    {station.icon}
                    {station.label}
                </button>
            ))}
        </div>
    );
};

export default StationSelector;
