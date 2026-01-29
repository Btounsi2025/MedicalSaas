import React from 'react';

export interface TableProps {
  children: React.ReactNode;
  className?: string;
}

export const Table: React.FC<TableProps> = ({ children, className = '' }) => (
  <div className="overflow-x-auto">
    <table className={`w-full text-left text-sm rtl:text-right ${className}`}>
      {children}
    </table>
  </div>
);

export interface TableHeadProps {
  children: React.ReactNode;
  className?: string;
}

export const TableHead: React.FC<TableHeadProps> = ({ children, className = '' }) => (
  <thead className={`bg-slate-50 text-slate-600 font-medium border-b border-slate-200 ${className}`}>
    {children}
  </thead>
);

export interface TableBodyProps {
  children: React.ReactNode;
  className?: string;
}

export const TableBody: React.FC<TableBodyProps> = ({ children, className = '' }) => (
  <tbody className={`divide-y divide-slate-100 ${className}`}>{children}</tbody>
);

export interface TableRowProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  hoverable?: boolean;
}

export const TableRow: React.FC<TableRowProps> = ({
  children,
  className = '',
  onClick,
  hoverable = true,
}) => (
  <tr
    className={`
      ${hoverable ? 'hover:bg-slate-50 transition-colors' : ''}
      ${onClick ? 'cursor-pointer' : ''}
      ${className}
    `}
    onClick={onClick}
  >
    {children}
  </tr>
);

export interface TableCellProps {
  children: React.ReactNode;
  className?: string;
  isHeader?: boolean;
}

export const TableCell: React.FC<TableCellProps> = ({
  children,
  className = '',
  isHeader = false,
}) => {
  const baseClass = 'px-6 py-4';

  if (isHeader) {
    return <th className={`${baseClass} ${className}`}>{children}</th>;
  }

  return <td className={`${baseClass} ${className}`}>{children}</td>;
};

// Empty State for Tables
export interface EmptyStateProps {
  title?: string;
  message?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title = 'Aucune donnée',
  message = 'Il n\'y a pas de données à afficher.',
  icon,
  action,
}) => (
  <div className="text-center py-12">
    {icon && <div className="flex justify-center mb-4">{icon}</div>}
    <h3 className="text-lg font-medium text-slate-900 mb-1">{title}</h3>
    <p className="text-slate-500 mb-4">{message}</p>
    {action}
  </div>
);
