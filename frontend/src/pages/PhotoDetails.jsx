import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';

const PhotoDetails = ({ token, userId, userRole }) => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [photo, setPhoto] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isSaved, setIsSaved] = useState(false);

    // Initial check for saved status
    useEffect(() => {
        if (!photo) return;
        const savedPins = JSON.parse(localStorage.getItem('savedPins') || '[]');
        if (savedPins.includes(photo._id)) {
            setIsSaved(true);
        }
    }, [photo]);

    const handleSave = () => {
        if (!photo) return;
        const savedPins = JSON.parse(localStorage.getItem('savedPins') || '[]');
        let newSavedPins;

        if (isSaved) {
            newSavedPins = savedPins.filter(id => id !== photo._id);
            setIsSaved(false);
        } else {
            newSavedPins = [...savedPins, photo._id];
            setIsSaved(true);
        }

        localStorage.setItem('savedPins', JSON.stringify(newSavedPins));
        window.dispatchEvent(new Event('storage'));
    };

    useEffect(() => {
        const fetchPhoto = async () => {
            try {
                const res = await fetch(`http://localhost:5000/api/photos/${id}`);
                if (!res.ok) throw new Error('Nie udało się pobrać zdjęcia');
                const data = await res.json();
                setPhoto(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchPhoto();
    }, [id]);

    const handleDelete = async () => {
        if (!window.confirm('Czy na pewno chcesz usunąć to zdjęcie?')) return;

        try {
            const res = await fetch(`http://localhost:5000/api/photos/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.message || 'Błąd usuwania');
            }

            alert('Zdjęcie usunięte');
            navigate('/');
        } catch (err) {
            alert(err.message);
        }
    };

    if (loading) return <div className="text-center mt-10">Ładowanie...</div>;
    if (error) return <div className="text-center mt-10 text-red-500">{error}</div>;
    if (!photo) return <div className="text-center mt-10">Zdjęcie nie istnieje</div>;

    const isOwner = token && (userRole === 'admin' || (photo.user && photo.user._id === userId));

    return (

        <div className="container mx-auto p-4 max-w-5xl mt-8">
            <Link to="/" className="inline-flex items-center gap-2 text-gray-900 font-semibold mb-6 hover:bg-gray-100 px-4 py-2 rounded-full transition-colors">
                &larr; Wróć
            </Link>

            <div className="bg-white rounded-[32px] shadow-xl overflow-hidden flex flex-col md:flex-row">
                {/* Image Section - Left (or Top) */}
                <div className="w-full md:w-1/2 bg-black flex items-center justify-center">
                    <img
                        src={`http://localhost:5000/${photo.imageUrl}`}
                        alt={photo.title}
                        className="w-full h-auto max-h-[80vh] object-contain"
                    />
                </div>

                {/* Details Section - Right (or Bottom) */}
                <div className="w-full md:w-1/2 p-8 flex flex-col justify-between">
                    <div>
                        <div className="flex justify-end items-start mb-6">
                            <button
                                onClick={handleSave}
                                className={`px-6 py-3 rounded-full font-bold transition shadow-sm ${isSaved
                                    ? 'bg-black text-white hover:bg-gray-800' // Using same style for saved state to be consistent with request
                                    : 'bg-black text-white hover:bg-gray-800'
                                    }`}
                            >
                                {isSaved ? 'Zapisano' : 'Zapisz'}
                            </button>
                        </div>

                        <h1 className="text-3xl font-bold text-gray-900 mb-4">{photo.title}</h1>

                        <div className="flex items-center gap-3 mb-8">
                            <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center text-xl font-bold text-gray-600">
                                {photo.user?.username?.[0]?.toUpperCase() || 'U'}
                            </div>
                            <div>
                                <p className="font-semibold text-gray-900">{photo.user?.username || 'Nieznany'}</p>
                            </div>
                        </div>
                    </div>

                    <div className="mt-4 border-t pt-6">
                        <div className="flex justify-between items-center text-sm text-gray-500 mb-4">
                            <span>Dodano {new Date(photo.createdAt).toLocaleDateString()}</span>
                        </div>
                        {isOwner && (
                            <button
                                onClick={handleDelete}
                                className="w-full bg-gray-100 text-black px-6 py-3 rounded-full font-bold hover:bg-gray-200 transition"
                            >
                                Usuń zdjęcie
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PhotoDetails;
