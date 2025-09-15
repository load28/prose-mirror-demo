import { ReactNode } from 'react';

interface ToolbarButtonProps {
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  title?: string;
  children: ReactNode;
  className?: string;
}

export default function ToolbarButton({
  onClick,
  active = false,
  disabled = false,
  title,
  children,
  className = '',
}: ToolbarButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={`
        inline-flex items-center justify-center
        w-8 h-8
        text-gray-600 hover:text-gray-900 hover:bg-gray-100
        border border-transparent rounded
        transition-colors duration-150
        focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1
        disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent
        ${active ? 'bg-blue-100 text-blue-700 border-blue-200' : ''}
        ${className}
      `}
    >
      {children}
    </button>
  );
}

interface ToolbarDropdownProps {
  trigger: ReactNode;
  children: ReactNode;
  active?: boolean;
  title?: string;
}

export function ToolbarDropdown({ trigger, children, active = false, title }: ToolbarDropdownProps) {
  return (
    <div className="relative group">
      <button
        type="button"
        title={title}
        className={`
          inline-flex items-center justify-center
          h-8 px-2
          text-gray-600 hover:text-gray-900 hover:bg-gray-100
          border border-transparent rounded
          transition-colors duration-150
          focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1
          ${active ? 'bg-blue-100 text-blue-700 border-blue-200' : ''}
        `}
      >
        {trigger}
        <svg className="ml-1 w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
        </svg>
      </button>
      <div className="absolute top-full left-0 mt-1 py-1 bg-white border border-gray-200 rounded-md shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible group-focus-within:opacity-100 group-focus-within:visible transition-all duration-150 z-10 min-w-[120px]">
        {children}
      </div>
    </div>
  );
}

interface ToolbarDropdownItemProps {
  onClick: () => void;
  active?: boolean;
  children: ReactNode;
}

export function ToolbarDropdownItem({ onClick, active = false, children }: ToolbarDropdownItemProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`
        w-full text-left px-3 py-2 text-sm
        hover:bg-gray-100 focus:bg-gray-100 focus:outline-none
        ${active ? 'bg-blue-50 text-blue-700' : 'text-gray-700'}
      `}
    >
      {children}
    </button>
  );
}

interface ToolbarSeparatorProps {
  className?: string;
}

export function ToolbarSeparator({ className = '' }: ToolbarSeparatorProps) {
  return (
    <div className={`w-px h-6 bg-gray-300 mx-1 ${className}`} />
  );
}