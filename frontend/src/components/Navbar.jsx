import { Share2, Lock, Camera } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { SearchBar } from './SearchBar';

const Navbar = ({ token, username, onLogout, searchQuery, setSearchQuery }) => {
    const navigate = useNavigate();

    const handleLogout = () => {
        onLogout();
        navigate('/login');
    };

    return (
        <nav className="sticky top-0 z-50 bg-white mb-2 shadow-sm">
            <div className="flex items-center gap-4 px-4 py-3">
                {/* Logo Area */}
                <Link to="/" className="flex items-center gap-2">
                    <div className="w-10 h-10 bg-black rounded-full flex items-center justify-center flex-shrink-0 text-white">
                        <Camera className="w-6 h-6" />
                    </div>
                    <span className="text-black font-bold text-lg hidden md:block tracking-tight">Gallery</span>
                </Link>

                {/* Navigation Links (Desktop) */}
                <div className="hidden md:flex items-center gap-2">
                    <Link to="/home" className="px-4 py-2 rounded-full font-semibold text-white bg-black">Strona główna</Link>
                    {token && (
                        <Link to="/add-photo" className="px-4 py-2 rounded-full font-semibold text-black hover:bg-gray-100 transition-colors">Utwórz</Link>
                    )}
                </div>

                {/* Search Bar */}
                <SearchBar value={searchQuery} onChange={setSearchQuery} />

                {/* Account Actions */}
                <div className="flex items-center gap-2 flex-shrink-0">
                    {!token ? (
                        <>
                            <Link to="/login" className="px-4 py-2 rounded-full bg-red-600 text-white hover:bg-red-700 transition-colors font-semibold">Logowanie</Link>
                            <Link to="/register" className="px-4 py-2 rounded-full bg-gray-100 text-black hover:bg-gray-200 transition-colors font-semibold hidden md:block">Rejestracja</Link>
                        </>
                    ) : (
                        <div className="flex items-center gap-2">
                            <Link
                                to="/profile"
                                className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center font-bold text-gray-700 hover:bg-gray-300 transition"
                                title="Twój profil"
                            >
                                {username?.[0]?.toUpperCase()}
                            </Link>
                            <button
                                onClick={handleLogout}
                                className="px-4 py-2 rounded-full bg-gray-100 hover:bg-gray-200 font-semibold transition-colors"
                            >
                                Wyloguj
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
