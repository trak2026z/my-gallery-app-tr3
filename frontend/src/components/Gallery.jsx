import { useEffect, useState, useMemo } from 'react';
import Masonry, { ResponsiveMasonry } from 'react-responsive-masonry';
import { PinCard } from './PinCard';

const Gallery = ({ searchQuery }) => {
    const [photos, setPhotos] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPhotos = async () => {
            try {
                const res = await fetch('http://localhost:5000/api/photos');
                const data = await res.json();
                setPhotos(data);
            } catch (error) {
                console.error('Error fetching photos:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchPhotos();
    }, []);

    const filteredPhotos = useMemo(() => {
        if (!searchQuery) return photos;
        const lowerCaseQuery = searchQuery.toLowerCase();
        return photos.filter(photo =>
            photo.title?.toLowerCase().includes(lowerCaseQuery)
        );
    }, [photos, searchQuery]);

    if (loading) {
        return <div className="text-center py-20 text-gray-500">Ładowanie...</div>;
    }

    return (
        <div className="max-w-[1600px] mx-auto px-4">
            {filteredPhotos.length === 0 ? (
                <div className="text-center py-20 text-gray-500">
                    {searchQuery ? `Brak wyników dla "${searchQuery}"` : "Brak zdjęć. Bądź pierwszy!"}
                </div>
            ) : (
                <ResponsiveMasonry
                    columnsCountBreakPoints={{ 350: 2, 750: 3, 900: 4, 1200: 5 }}
                >
                    <Masonry gutter="16px">
                        {filteredPhotos.map((photo) => (
                            <PinCard key={photo._id} pin={photo} />
                        ))}
                    </Masonry>
                </ResponsiveMasonry>
            )}
        </div>
    );
};

export default Gallery;