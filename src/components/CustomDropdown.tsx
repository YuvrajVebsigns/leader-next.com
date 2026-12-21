'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';

export type CustomDropdownOption = {
  value: string;
  label: string;
};

type CustomDropdownProps = {
  id: string;
  ariaLabel: string;
  value: string;
  options: CustomDropdownOption[];
  placeholder: string;
  leadingIcon?: ReactNode;
  className?: string;
  searchable?: boolean;
  searchInputVisible?: boolean;
  searchMatchMode?: 'contains' | 'startsWith';
  searchPlaceholder?: string;
  searchAriaLabel?: string;
  menuPlacement?: 'auto' | 'bottom';
  disabled?: boolean;
  onChange: (value: string) => void;
};

export default function CustomDropdown({
  id,
  ariaLabel,
  value,
  options,
  placeholder,
  leadingIcon,
  className,
  searchable = false,
  searchInputVisible = true,
  searchMatchMode = 'contains',
  searchPlaceholder = 'Search country or calling code',
  searchAriaLabel = 'Search country or calling code',
  menuPlacement = 'auto',
  disabled = false,
  onChange,
}: CustomDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [isMenuAbove, setIsMenuAbove] = useState(false);
  const [menuMaxHeight, setMenuMaxHeight] = useState(300);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const selectedOption = options.find((option) => option.value === value);
  const normalizedQuery = searchQuery.trim().toLocaleLowerCase();
  const visibleOptions = searchable
    ? options.filter((option) => {
        const label = option.label.toLocaleLowerCase();
        const optionValue = option.value.toLocaleLowerCase();
        const matches = (text: string) =>
          searchMatchMode === 'startsWith'
            ? text.startsWith(normalizedQuery)
            : text.includes(normalizedQuery);

        return matches(label) || matches(optionValue);
      })
    : options;
  const menuId = `${id}-options`;

  useEffect(() => {
    if (!isOpen) return;

    const handleOutsidePointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !containerRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('pointerdown', handleOutsidePointerDown);
    return () => document.removeEventListener('pointerdown', handleOutsidePointerDown);
  }, [isOpen]);

  useLayoutEffect(() => {
    if (!isOpen) return;

    const updateMenuPosition = () => {
      const trigger = triggerRef.current;
      if (!trigger) return;

      const bounds = trigger.getBoundingClientRect();
      const preferredMaxHeight = window.innerWidth <= 640 ? 240 : 300;
      const estimatedMenuHeight = Math.min(options.length * 50 + 8, preferredMaxHeight);
      const spaceBelow = Math.max(0, window.innerHeight - bounds.bottom - 8);
      const spaceAbove = Math.max(0, bounds.top - 8);
      const shouldOpenAbove =
        menuPlacement === 'auto' && spaceBelow < estimatedMenuHeight && spaceAbove > spaceBelow;
      const availableHeight = shouldOpenAbove ? spaceAbove : spaceBelow;
      const minimumHeight = menuPlacement === 'bottom' ? Math.min(180, preferredMaxHeight) : 0;

      setIsMenuAbove(shouldOpenAbove);
      setMenuMaxHeight(Math.min(Math.max(availableHeight, minimumHeight), preferredMaxHeight));
    };

    updateMenuPosition();
    window.addEventListener('resize', updateMenuPosition);
    window.addEventListener('scroll', updateMenuPosition, true);

    return () => {
      window.removeEventListener('resize', updateMenuPosition);
      window.removeEventListener('scroll', updateMenuPosition, true);
    };
  }, [isOpen, menuPlacement, options.length]);

  useEffect(() => {
    if (!isOpen) return;

    if (
      searchable &&
      (document.activeElement === triggerRef.current ||
        document.activeElement === searchInputRef.current)
    ) {
      searchInputRef.current?.focus();
      return;
    }

    optionRefs.current[activeIndex]?.focus();
  }, [activeIndex, isOpen, searchable]);

  const openMenu = () => {
    if (disabled || options.length === 0) return;
    const selectedIndex = options.findIndex((option) => option.value === value);
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0);
    setSearchQuery('');
    setIsOpen(true);
  };

  const moveActiveOption = (nextIndex: number) => {
    setActiveIndex((nextIndex + visibleOptions.length) % visibleOptions.length);
  };

  return (
    <div
      className={`custom-dropdown-container ${className ?? ''} ${
        isOpen ? 'custom-dropdown-container-open' : ''
      }`}
      ref={containerRef}
    >
      <button
        ref={triggerRef}
        id={id}
        type="button"
        className={`custom-dropdown-trigger ${isOpen ? 'custom-dropdown-open' : ''}`}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={menuId}
        disabled={disabled || options.length === 0}
        onClick={() => (isOpen ? setIsOpen(false) : openMenu())}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            openMenu();
          }
        }}
      >
        {leadingIcon ? <span className="custom-dropdown-leadingIcon">{leadingIcon}</span> : null}
        <span className={!selectedOption ? 'custom-dropdown-placeholder' : undefined}>
          {selectedOption?.label ?? placeholder}
        </span>
        <ChevronDown className="custom-dropdown-arrow" size={20} aria-hidden="true" />
      </button>

      {isOpen && (
        <div
          className={`custom-dropdown-menu ${isMenuAbove ? 'custom-dropdown-menuAbove' : ''}`}
          style={{ maxHeight: `${menuMaxHeight}px` }}
        >
          {searchable && (
            <input
              ref={searchInputRef}
              type="search"
              className={`custom-dropdown-search ${
                searchInputVisible ? '' : 'custom-dropdown-search-hidden'
              }`}
              value={searchQuery}
              placeholder={searchPlaceholder}
              aria-label={searchAriaLabel}
              onChange={(event) => {
                setSearchQuery(event.target.value);
                setActiveIndex(0);
              }}
              onKeyDown={(event) => {
                if (event.key === 'ArrowDown' && visibleOptions.length > 0) {
                  event.preventDefault();
                  setActiveIndex(0);
                  optionRefs.current[0]?.focus();
                } else if (event.key === 'Escape') {
                  event.preventDefault();
                  setIsOpen(false);
                  triggerRef.current?.focus();
                }
              }}
            />
          )}
          <div
            id={menuId}
            className={searchable ? 'custom-dropdown-options' : undefined}
            role="listbox"
            aria-label={ariaLabel}
            aria-activedescendant={
              searchable || visibleOptions.length === 0
                ? undefined
                : `${menuId}-option-${activeIndex}`
            }
          >
            {visibleOptions.map((option, index) => {
              const isSelected = option.value === value;

              return (
                <button
                  key={option.value}
                  ref={(element) => {
                    optionRefs.current[index] = element;
                  }}
                  id={`${menuId}-option-${index}`}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={`custom-dropdown-option ${isSelected ? 'custom-dropdown-selected' : ''}`}
                  tabIndex={-1}
                  onClick={() => {
                    onChange(option.value);
                    setIsOpen(false);
                    triggerRef.current?.focus();
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'ArrowDown') {
                      event.preventDefault();
                      moveActiveOption(index + 1);
                    } else if (event.key === 'ArrowUp') {
                      event.preventDefault();
                      moveActiveOption(index - 1);
                    } else if (event.key === 'Home') {
                      event.preventDefault();
                      setActiveIndex(0);
                    } else if (event.key === 'End') {
                      event.preventDefault();
                      setActiveIndex(visibleOptions.length - 1);
                    } else if (event.key === 'Escape') {
                      event.preventDefault();
                      setIsOpen(false);
                      triggerRef.current?.focus();
                    }
                  }}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
          {searchable && visibleOptions.length === 0 && (
            <div className="custom-dropdown-no-results" role="status">
              No matching options found
            </div>
          )}
        </div>
      )}
    </div>
  );
}
