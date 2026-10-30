import React, { memo } from "react";
import { Shuffle } from "lucide-react";
import { TextureType } from "../../../core/types/types";
import { PATTERN_CATEGORIES } from "../../../data/patternManifest";

interface PatternLibraryProps {
  currentType: TextureType;
  onSelect: (t: TextureType) => void;
  onRandom: () => void;
}

export const PatternLibrary: React.FC<PatternLibraryProps> = memo(
  ({ currentType, onSelect, onRandom }) => {
    const [filter, setFilter] = React.useState("");
    // Browsing a category must not replace the current pattern; only a pattern click does.
    const [openCategory, setOpenCategory] = React.useState(
      () => PATTERN_CATEGORIES.find((data) => data.types.includes(currentType))?.name,
    );
    const query = filter.trim().toLowerCase();
    const visibleCategories = PATTERN_CATEGORIES.map((data) => ({
      ...data,
      types: query ? data.types.filter((type) => type.toLowerCase().includes(query)) : data.types,
    })).filter((data) => data.types.length > 0);

    return (
      <div className="mb-4 space-y-1 border border-border/50 rounded-lg overflow-hidden">
        <div className="bg-surface px-3 py-2 border-b border-border/50 flex justify-between items-center">
          <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">
            Pattern Library
          </span>
          <button
            onClick={onRandom}
            className="p-1 text-gray-500 hover:text-white hover:bg-white/10 rounded transition-colors"
            title="Random Pattern Type"
            aria-label="Random pattern type"
          >
            <Shuffle size={12} />
          </button>
        </div>
        <label className="block px-3 py-2">
          <span className="sr-only">Filter patterns</span>
          <input
            type="search"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            placeholder="Filter patterns"
            className="w-full rounded border border-white/10 bg-black/40 px-2 py-1 text-[11px] text-gray-200"
          />
        </label>
        {visibleCategories.map((data) => {
          const catName = data.name;
          const Icon = data.icon;
          const isActiveCategory = data.types.includes(currentType);
          const isOpen = query ? true : openCategory === catName;

          return (
            <div key={catName} className="relative">
              <button
                type="button"
                aria-expanded={isOpen}
                className={`w-full text-left px-3 py-2 flex items-center gap-2 transition-all duration-200 ${isOpen ? "bg-white/5 text-gray-200" : "text-gray-500 hover:text-gray-300 hover:bg-white/5"}`}
                onClick={() => setOpenCategory(isOpen ? undefined : catName)}
              >
                {Icon && (
                  <Icon
                    size={14}
                    style={{
                      color: isActiveCategory ? data.color : "inherit",
                      opacity: isActiveCategory ? 1 : 0.7,
                    }}
                  />
                )}
                <span className="text-xs font-medium">{catName}</span>
                {isActiveCategory && (
                  <div className="ml-auto w-1 h-1 rounded-full bg-accent-primary" />
                )}
              </button>

              {isOpen && (
                <div className="grid grid-cols-2 gap-1 p-2 bg-black/20 border-t border-black/20 animate-in slide-in-from-top-1 duration-200">
                  {data.types.map((t) => (
                    <button
                      key={t}
                      type="button"
                      aria-pressed={currentType === t}
                      onClick={() => onSelect(t)}
                      className={`text-left text-[10px] py-1.5 px-2 rounded truncate transition-colors ${currentType === t ? "bg-accent-primary text-black font-bold shadow-sm" : "text-gray-400 hover:text-gray-200 hover:bg-white/5"}`}
                      title={t}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  },
);
