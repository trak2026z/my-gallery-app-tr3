import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Masonry, { ResponsiveMasonry } from 'react-responsive-masonry';
import { PinCard } from '../components/PinCard';

const Profile = ({ token }) => {
    const navigate = useNavigate();
    const [userPhotos, setUserPhotos] = useState([]);
    const [savedPhotos, setSavedPhotos] = useState([]); // Will fetch based on IDs in localStorage
    const [activeTab, setActiveTab] = useState('created'); // 'created' or 'saved'
    const [loading, setLoading] = useState(true);

    const username = localStorage.getItem('username');

    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [newUsername, setNewUsername] = useState(username || '');
    const [newPassword, setNewPassword] = useState('');

    const handleEditProfile = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch('http://localhost:5000/api/auth/profile', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    username: newUsername !== username ? newUsername : undefined,
                    password: newPassword || undefined
                })
            });

            const data = await res.json();

            if (res.ok) {
                if (data.username) {
                    localStorage.setItem('username', data.username);
                    // To refresh the UI immediately without reload, we could rely on window reload or context
                    // Simple Reload for now to update all components (Navbar etc)
                    alert('Profil zaktualizowany! Zaloguj się ponownie, aby zobaczyć zmiany.');
                    localStorage.removeItem('token');
                    window.location.href = '/login';
                } else {
                    alert('Hasło zaktualizowane.');
                    setIsEditModalOpen(false);
                    setNewPassword('');
                }
            } else {
                alert(data.message || 'Błąd aktualizacji');
            }
        } catch (err) {
            console.error(err);
            alert('Błąd połączenia');
        }
    };

    useEffect(() => {
        // Fetch User's Created Photos
        const fetchUserPhotos = async () => {
            // Ideally we'd have a specific endpoint, but we can filter client-side or use existing GET /api/photos
            // Since we have limited backend tools, let's just fetch all and filter.
            try {
                const res = await fetch('http://localhost:5000/api/photos');
                const data = await res.json();

                // Filter for current user (this assumes we have the user ID stored or can decode token here)
                // Let's decode token for ID
                const payload = JSON.parse(atob(token.split('.')[1]));
                const userId = payload.id;

                const created = data.filter(photo => photo.user && photo.user._id === userId);
                setUserPhotos(created);

                // Fetch Saved Photos (from LocalStorage IDs)
                const savedIds = JSON.parse(localStorage.getItem('savedPins') || '[]');
                const saved = data.filter(photo => savedIds.includes(photo._id));
                setSavedPhotos(saved);

            } catch (err) {
                console.error("Failed to fetch photos", err);
            } finally {
                setLoading(false);
            }
        };

        if (token) fetchUserPhotos();
    }, [token]);

    const handleDeleteAccount = async () => {
        if (!window.confirm("Czy na pewno chcesz usunąć konto? Tej operacji nie można cofnąć!")) return;

        try {
            const res = await fetch('http://localhost:5000/api/auth/delete-account', {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (res.ok) {
                alert("Konto zostało usunięte.");
                localStorage.clear();
                window.location.href = '/login';
            } else {
                alert("Wystąpił błąd podczas usuwania konta.");
            }
        } catch (err) {
            console.error(err);
            alert("Błąd połączenia.");
        }
    };

    if (loading) return <div className="text-center mt-20">Ładowanie profilu...</div>;

    const displayPhotos = activeTab === 'created' ? userPhotos : savedPhotos;

    return (
        <div className="container mx-auto px-4 max-w-6xl mt-8">
            <div className="flex flex-col items-center mb-12">
                <div className="w-32 h-32 bg-gray-200 rounded-full flex items-center justify-center text-4xl font-bold text-gray-700 mb-4">
                    {username?.[0]?.toUpperCase()}
                </div>
                <h1 className="text-3xl font-bold text-gray-900">@{username}</h1>

                <div className="mt-6 flex gap-4">
                    <button
                        onClick={() => setIsEditModalOpen(true)}
                        className="bg-gray-200 px-6 py-3 rounded-full font-bold hover:bg-gray-300 transition"
                    >
                        Edytuj profil
                    </button>
                    <button
                        onClick={handleDeleteAccount}
                        className="bg-red-50 text-red-600 px-6 py-3 rounded-full font-bold hover:bg-red-100 transition border border-red-200"
                    >
                        Usuń konto
                    </button>
                </div>
            </div>

            {/* Edit Profile Modal */}
            {isEditModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl relative">
                        <button
                            onClick={() => setIsEditModalOpen(false)}
                            className="absolute top-4 right-4 text-gray-500 hover:text-black"
                        >
                            ✕
                        </button>
                        <h2 className="text-2xl font-bold mb-6 text-center">Edytuj profil</h2>
                        <form onSubmit={handleEditProfile} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Nowa nazwa użytkownika</label>
                                <input
                                    type="text"
                                    value={newUsername}
                                    onChange={(e) => setNewUsername(e.target.value)}
                                    className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-black focus:border-transparent outline-none transition"
                                    placeholder={username}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Nowe hasło (opcjonalnie)</label>
                                <input
                                    type="password"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-black focus:border-transparent outline-none transition"
                                    placeholder="••••••••"
                                />
                            </div>
                            <button
                                type="submit"
                                className="w-full bg-red-600 text-white font-bold py-3 rounded-full hover:bg-red-700 transition"
                            >
                                Zapisz zmiany
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Tabs */}
            <div className="flex justify-center gap-8 mb-8 border-b border-gray-200">
                <button
                    onClick={() => setActiveTab('created')}
                    className={`pb-4 font-bold text-lg ${activeTab === 'created' ? 'border-b-2 border-black text-black' : 'text-gray-500'}`}
                >
                    Utworzone
                </button>
                <button
                    onClick={() => setActiveTab('saved')}
                    className={`pb-4 font-bold text-lg ${activeTab === 'saved' ? 'border-b-2 border-black text-black' : 'text-gray-500'}`}
                >
                    Zapisane
                </button>
            </div>

            {/* Grid */}
            <div className="mb-20">
                {displayPhotos.length > 0 ? (
                    <ResponsiveMasonry columnsCountBreakPoints={{ 350: 2, 750: 3, 900: 4, 1200: 5 }}>
                        <Masonry gutter="16px">
                            {displayPhotos.map((photo) => (
                                <PinCard key={photo._id} pin={photo} />
                            ))}
                        </Masonry>
                    </ResponsiveMasonry>
                ) : (
                    <div className="text-center py-10 text-gray-500">
                        {activeTab === 'created' ? "Nie dodałeś jeszcze żadnych zdjęć." : "Nie zapisałeś jeszcze żadnych zdjęć."}
                    </div>
                )}
            </div>
        </div >
    );
};

export default Profile;
