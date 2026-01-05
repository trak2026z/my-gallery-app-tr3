import { Search } from 'lucide-react';

export function SearchBar({ value, onChange }) {
    return (
        <div className="flex-1 max-w-3xl">
            <div className="flex items-center w-full bg-gray-100 rounded-full px-4 py-3 focus-within:ring-4 focus-within:ring-blue-100 transition-all">
                <Search className="w-5 h-5 text-gray-400 flex-shrink-0" />
                <input
                    type="text"
                    placeholder="Szukaj"
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    className="flex-grow bg-transparent border-none outline-none ml-3 font-medium text-gray-900 placeholder-gray-500 w-full"
                />
            </div>
        </div>
    );
}
