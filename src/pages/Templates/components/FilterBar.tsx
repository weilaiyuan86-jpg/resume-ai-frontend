import { memo } from 'react';
import { Filter, Search, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import type { IndustryFilter, StyleFilter } from '../types/template';

interface FilterBarProps {
  industryFilters: IndustryFilter[];
  styleFilters: StyleFilter[];
  selectedIndustry: string;
  selectedStyle: string;
  searchQuery: string;
  isEnglish: boolean;
  onIndustryChange: (industry: string) => void;
  onStyleChange: (style: string) => void;
  onSearchChange: (query: string) => void;
  onReset: () => void;
  showReset: boolean;
}

export const FilterBar = memo(function FilterBar({
  industryFilters,
  styleFilters,
  selectedIndustry,
  selectedStyle,
  searchQuery,
  isEnglish,
  onIndustryChange,
  onStyleChange,
  onSearchChange,
  onReset,
  showReset,
}: FilterBarProps) {
  return (
    <div className="border-y border-border bg-card/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        {/* Search Bar */}
        <div className="relative max-w-xl mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            placeholder={isEnglish ? 'Search templates...' : '搜索模板...'}
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-12 h-12 bg-card border-input"
            aria-label={isEnglish ? 'Search templates' : '搜索模板'}
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              aria-label={isEnglish ? 'Clear search' : '清除搜索'}
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Industry Filters */}
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <Filter className="w-4 h-4 text-muted-foreground mr-2" aria-hidden="true" />
          {industryFilters.map((filter) => (
            <button
              key={filter.id}
              onClick={() => onIndustryChange(filter.id)}
              aria-pressed={selectedIndustry === filter.id}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                selectedIndustry === filter.id
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              {isEnglish ? filter.nameEn : filter.name}
            </button>
          ))}
        </div>

        {/* Style Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted-foreground mr-2">
            {isEnglish ? 'Style:' : '风格:'}
          </span>
          {styleFilters.map((filter) => (
            <button
              key={filter.id}
              onClick={() => onStyleChange(filter.id)}
              aria-pressed={selectedStyle === filter.id}
              className={`px-3 py-1.5 rounded-full text-sm transition-all duration-200 ${
                selectedStyle === filter.id
                  ? 'bg-primary/10 text-primary border border-primary'
                  : 'text-muted-foreground hover:bg-muted'
              }`}
            >
              {isEnglish ? filter.nameEn : filter.name}
            </button>
          ))}

          {/* Reset Button */}
          {showReset && (
            <button
              onClick={onReset}
              className="ml-auto text-sm text-primary hover:text-primary/80 flex items-center gap-1"
            >
              <X className="w-3 h-3" />
              {isEnglish ? 'Reset filters' : '重置筛选'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
});
