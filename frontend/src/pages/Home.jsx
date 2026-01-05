import Gallery from '../components/Gallery';

const Home = ({ token, searchQuery }) => {
    return (
        <div className="container mx-auto px-4 mt-6">
            {!token && (
                <div className="mb-8 text-center bg-gray-50 p-6 rounded-3xl">
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">Znajdź inspirację</h2>
                    <p className="text-gray-600">Dołącz do nas, aby odkrywać i dzielić się zdjęciami.</p>
                </div>
            )}

            <Gallery searchQuery={searchQuery} />
        </div>
    );
};

export default Home;
