import { Search, X } from 'lucide-react';

export default function SearchBar({ value, onChange, placeholder = 'Search by name, email, ID or phone…' }) {
  return (
    <div className="relative w-full">
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label="Search students"
        className="input pl-10 pr-9 [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button onClick={() => onChange('')} aria-label="Clear search" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink">
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
