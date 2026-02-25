import * as React from 'react'
import { cn } from '@/lib/utils'

const Table = React.forwardRef<
  HTMLTableElement,
  React.HTMLAttributes<HTMLTableElement>
>(({ className, ...props }, ref) => (
  <div className="relative w-full overflow-hidden rounded-2xl border border-transparent bg-gray-100 p-0.5 dark:bg-neutral-950">
    <div className="relative isolate order-1 -mt-1 ">
      <div className="pt-[4px] after:absolute after:inset-0 after:top-12 after:z-[-1] after:rounded-2xl after:border after:border-gray-300 after:bg-white dark:after:border-neutral-700 dark:after:bg-neutral-900">
        <div className="before:z-1 after:z-2 overflow-hidden before:pointer-events-none before:absolute before:inset-0 before:top-12 before:rounded-2xl after:pointer-events-none after:absolute after:inset-0 after:top-12 after:rounded-2xl after:shadow-sm">
          <div
            className="relative overflow-x-auto [overscroll-behavior-x:contain]"
            style={{ clipPath: 'inset(0 round 1rem)' }}
          >
            <table
              ref={ref}
              className={cn(
                'w-full border-collapse whitespace-nowrap text-sm',
                className
              )}
              {...props}
            />
          </div>
        </div>
      </div>
    </div>
  </div>
))
Table.displayName = 'Table'

const TableHeader = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <thead
    ref={ref}
    className={cn('border-b-0 bg-surface-200 text-secondary dark:bg-neutral-950 dark:text-gray-300', className)}
    {...props}
  />
))
TableHeader.displayName = 'TableHeader'

const TableBody = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <tbody
    ref={ref}
    className={cn(
      'bg-transparent [&>tr:first-child>td:first-child]:rounded-tl-2xl [&>tr:first-child>td:last-child]:rounded-tr-2xl [&>tr:last-child>td:first-child]:rounded-bl-2xl [&>tr:last-child>td:last-child]:rounded-br-2xl',
      className
    )}
    {...props}
  />
))
TableBody.displayName = 'TableBody'

const TableRow = React.forwardRef<
  HTMLTableRowElement,
  React.HTMLAttributes<HTMLTableRowElement>
>(({ className, ...props }, ref) => (
  <tr
    ref={ref}
    className={cn(
      'border-b border-gray-300 transition-colors hover:bg-gray-100/50 focus-within:ring-2 dark:border-gray-700 dark:hover:bg-neutral-800/50',
      'first:border-t-0 last:border-b-0',
      className
    )}
    {...props}
  />
))
TableRow.displayName = 'TableRow'

const TableHead = React.forwardRef<
  HTMLTableCellElement,
  React.ThHTMLAttributes<HTMLTableCellElement>
>(({ className, ...props }, ref) => (
  <th
    ref={ref}
    className={cn(
      'px-4 py-3 text-left text-sm font-semibold text-gray-600 dark:text-gray-300',
      className
    )}
    {...props}
  />
))
TableHead.displayName = 'TableHead'

const TableCell = React.forwardRef<
  HTMLTableCellElement,
  React.TdHTMLAttributes<HTMLTableCellElement>
>(({ className, ...props }, ref) => (
  <td
    ref={ref}
    className={cn('px-4 py-4 text-sm text-gray-500 dark:text-gray-400', className)}
    {...props}
  />
))
TableCell.displayName = 'TableCell'

export { Table, TableHeader, TableBody, TableRow, TableHead, TableCell }
