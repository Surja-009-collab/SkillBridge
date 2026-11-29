import { ChevronDown, Search, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { careerRoles } from '../../../../shared/careerRoles.mjs';

export default function RoleCombobox({ value, onChange, disabled = false, id = 'target-role' }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const rootRef = useRef(null);
  const options = useMemo(() => careerRoles.flatMap(({ category, roles }) => roles
    .filter(({ name }) => !query || name.toLocaleLowerCase().includes(query.toLocaleLowerCase()) || category.toLocaleLowerCase().includes(query.toLocaleLowerCase()))
    .map((item) => ({ ...item, category }))), [query]);

  useEffect(() => {
    const closeWhenOutside = (event) => {
      if (!rootRef.current?.contains(event.target)) {
        setOpen(false);
        setQuery('');
      }
    };
    document.addEventListener('pointerdown', closeWhenOutside);
    return () => document.removeEventListener('pointerdown', closeWhenOutside);
  }, []);

  const choose = (roleName) => {
    onChange(roleName);
    setOpen(false);
    setQuery('');
    setActiveIndex(0);
  };

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!open) setOpen(true);
      else setActiveIndex((index) => Math.min(index + 1, options.length - 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((index) => Math.max(index - 1, 0));
    } else if (event.key === 'Enter' && open && options[activeIndex]) {
      event.preventDefault();
      choose(options[activeIndex].name);
    } else if (event.key === 'Escape' && open) {
      event.preventDefault();
      setOpen(false);
      setQuery('');
    }
  };

  let renderedOptionIndex = -1;

  return (
    <div ref={rootRef} className="relative">
      <div className={`flex items-center gap-2 rounded-xl border bg-white px-3 shadow-sm transition focus-within:ring-2 focus-within:ring-primary-100 ${open ? 'border-primary-400' : 'border-slate-200'}`}>
        <Search size={17} className="shrink-0 text-slate-400" aria-hidden="true" />
        <input
          id={id}
          type="text"
          role="combobox"
          value={open ? query : value}
          placeholder="Search for a role..."
          autoComplete="off"
          aria-label="Search target roles"
          aria-expanded={open}
          aria-controls={`${id}-listbox`}
          aria-activedescendant={open && options[activeIndex] ? `${id}-option-${activeIndex}` : undefined}
          aria-autocomplete="list"
          disabled={disabled}
          onFocus={() => setOpen(true)}
          onClick={() => {
            if (!open) {
              setQuery('');
              setOpen(true);
            }
          }}
          onChange={(event) => {
            setQuery(event.target.value);
            setActiveIndex(0);
            setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          className="min-w-0 flex-1 bg-transparent py-3 text-sm font-medium text-slate-800 outline-none placeholder:font-normal placeholder:text-slate-400 disabled:cursor-not-allowed"
        />
        {value && (
          <button type="button" onClick={() => { onChange(''); setQuery(''); setOpen(true); }} aria-label="Clear selected role" className="rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-400">
            <X size={16} />
          </button>
        )}
        <ChevronDown size={16} className={`shrink-0 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </div>

      {open && (
        <div id={`${id}-listbox`} role="listbox" aria-label="Career roles" className="absolute left-0 right-0 top-full z-30 mt-2 max-h-72 overflow-y-auto rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
          {options.length ? (
            careerRoles.map(({ category, roles }) => {
              const matchingRoles = roles.filter(({ name }) => options.some((option) => option.category === category && option.name === name));
              if (!matchingRoles.length) return null;
              return (
                <div key={category}>
                  <p className="px-3 pb-1 pt-2 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">{category}</p>
                  {matchingRoles.map((item) => {
                    renderedOptionIndex += 1;
                    const optionIndex = renderedOptionIndex;
                    return (
                      <button
                        key={`${category}-${item.name}`}
                        id={`${id}-option-${optionIndex}`}
                        type="button"
                        role="option"
                        aria-selected={value === item.name}
                        onMouseEnter={() => setActiveIndex(optionIndex)}
                        onClick={() => choose(item.name)}
                        className={`block w-full rounded-lg px-3 py-2 text-left text-sm transition ${activeIndex === optionIndex ? 'bg-primary-50 font-semibold text-primary-700' : 'text-slate-700 hover:bg-slate-50'}`}
                      >
                        {item.name}
                      </button>
                    );
                  })}
                </div>
              );
            })
          ) : (
            <p className="px-3 py-5 text-center text-sm text-slate-500">No roles or categories match “{query}”. Choose Other to enter a custom role.</p>
          )}
        </div>
      )}
    </div>
  );
}
