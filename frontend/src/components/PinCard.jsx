import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

export function PinCard({ pin }) {
    const [isHovered, setIsHovered] = useState(false);
    const [isSaved, setIsSaved] = useState(false);

    // Helper to get image URL
    const imageUrl = pin.imageUrl?.startsWith('http')
        ? pin.imageUrl
        : `http://localhost:5000/${pin.imageUrl}`;

    // Check valid token for saving logic (optional, simplified for now)
    const token = localStorage.getItem('token');

    // Load saved state from local storage on mount
    useEffect(() => {
        if (!token) return;
        const savedPins = JSON.parse(localStorage.getItem('savedPins') || '[]');
        if (savedPins.includes(pin._id)) {
            setIsSaved(true);
        }
    }, [pin._id, token]);

    const handleSave = (e) => {
        e.preventDefault();
        e.stopPropagation();

        const savedPins = JSON.parse(localStorage.getItem('savedPins') || '[]');
        let newSavedPins;

        if (isSaved) {
            newSavedPins = savedPins.filter(id => id !== pin._id);
            setIsSaved(false);
        } else {
            newSavedPins = [...savedPins, pin._id];
            setIsSaved(true);
        }

        localStorage.setItem('savedPins', JSON.stringify(newSavedPins));
        // Dispatch event to notify other components (like Profile) if needed
        window.dispatchEvent(new Event('storage'));
    };

    return (
        <div
            className="relative group cursor-pointer rounded-2xl overflow-hidden bg-gray-100 mb-4"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            <Link to={`/photo/${pin._id}`}>
                <img
                    src={imageUrl}
                    alt={pin.title}
                    className="w-full h-auto object-cover"
                />
            </Link>

            {/* Overlay on hover */}
            {isHovered && (
                <div className="absolute inset-0 bg-black bg-opacity-20 transition-opacity duration-300 pointer-events-none">
                    {/* Top bar */}
                    <div className="absolute top-0 right-0 p-4 flex justify-end pointer-events-auto">
                        <button
                            onClick={handleSave}
                            className={`px-4 py-2 rounded-full transition-colors font-bold shadow-sm ${isSaved
                                ? 'bg-black text-white'
                                : 'bg-black text-white hover:bg-gray-800'
                                }`}
                        >
                            {isSaved ? 'Zapisano' : 'Zapisz'}
                        </button>
                    </div>

                    {/* Bottom info - Title only */}
                    <div className="absolute bottom-0 left-0 right-0 p-4 pointer-events-auto">
                        {pin.title && (
                            <div className="bg-white bg-opacity-95 backdrop-blur-md px-3 py-1 rounded-lg inline-block text-sm font-semibold text-black truncate max-w-full">
                                {pin.title}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
