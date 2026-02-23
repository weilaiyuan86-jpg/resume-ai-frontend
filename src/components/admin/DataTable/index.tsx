/**
 * 通用数据表格组件
 * Generic Data Table Component
 */

import { useState, useCallback } from 'react';
import type { ReactNode } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  MoreHorizontal,
  Search,
  Download,
  RefreshCw,
  Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

export type SortDirection = 'asc' | 'desc' | null;

export interface Column<T> {
  key: string;
  title: string;
  width?: string;
  sortable?: boolean;
  align?: 'left' | 'center' | 'right';
  render?: (item: T, index: number) => ReactNode;
  hidden?: boolean;
}

export interface PaginationConfig {
  page: number;
  limit: number;
  total: number;
}

export interface BulkAction<T> {
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  onClick: (items: T[]) => void;
  variant?: 'default' | 'destructive';
}

export interface DataTableProps<T extends { id: string }> {
  data: T[];
  columns: Column<T>[];
  loading?: boolean;
  pagination?: PaginationConfig;
  onPageChange?: (page: number) => void;
  onLimitChange?: (limit: number) => void;
  pageSizeOptions?: number[];
  sortKey?: string;
  sortDirection?: SortDirection;
  onSort?: (key: string, direction: SortDirection) => void;
  searchable?: boolean;
  searchValue?: string;
  onSearch?: (value: string) => void;
  searchPlaceholder?: string;
  selectable?: boolean;
  selectedIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
  bulkActions?: BulkAction<T>[];
  rowActions?: (item: T) => ReactNode;
  refreshable?: boolean;
  onRefresh?: () => void;
  refreshing?: boolean;
  exportable?: boolean;
  onExport?: () => void;
  exporting?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyIcon?: React.ComponentType<{ className?: string }>;
  className?: string;
  compact?: boolean;
  bordered?: boolean;
  striped?: boolean;
  hoverable?: boolean;
  onRowClick?: (item: T) => void;
  headerExtra?: ReactNode;
}

export function DataTable<T extends { id: string }>({
  data,
  columns,
  loading = false,
  pagination,
  onPageChange,
  onLimitChange,
  pageSizeOptions = [10, 20, 50, 100],
  sortKey,
  sortDirection,
  onSort,
  searchable = false,
  searchValue = '',
  onSearch,
  searchPlaceholder = '搜索...',
  selectable = false,
  selectedIds = [],
  onSelectionChange,
  bulkActions = [],
  rowActions,
  refreshable = false,
  onRefresh,
  refreshing = false,
  exportable = false,
  onExport,
  exporting = false,
  emptyTitle = '暂无数据',
  emptyDescription = '没有找到匹配的数据',
  emptyIcon: EmptyIcon,
  className,
  compact = false,
  bordered = true,
  striped = false,
  hoverable = true,
  onRowClick,
  headerExtra,
}: DataTableProps<T>) {
  const [internalSearch, setInternalSearch] = useState(searchValue);
  
  const handleSearch = useCallback((value: string) => {
    setInternalSearch(value);
    onSearch?.(value);
  }, [onSearch]);
  
  const handleSort = useCallback((key: string) => {
    if (!onSort) return;
    
    let newDirection: SortDirection = 'asc';
    if (sortKey === key) {
      if (sortDirection === 'asc') newDirection = 'desc';
      else if (sortDirection === 'desc') newDirection = null;
    }
    onSort(key, newDirection);
  }, [sortKey, sortDirection, onSort]);
  
  const handleSelectAll = useCallback((checked: boolean) => {
    if (!onSelectionChange) return;
    
    if (checked) {
      onSelectionChange(data.map(item => item.id));
    } else {
      onSelectionChange([]);
    }
  }, [data, onSelectionChange]);
  
  const handleSelectRow = useCallback((id: string, checked: boolean) => {
    if (!onSelectionChange) return;
    
    if (checked) {
      onSelectionChange([...selectedIds, id]);
    } else {
      onSelectionChange(selectedIds.filter(sid => sid !== id));
    }
  }, [selectedIds, onSelectionChange]);
  
  const selectedItems = data.filter(item => selectedIds.includes(item.id));
  
  const totalPages = pagination ? Math.ceil(pagination.total / pagination.limit) : 1;
  const startItem = pagination ? (pagination.page - 1) * pagination.limit + 1 : 1;
  const endItem = pagination ? Math.min(pagination.page * pagination.limit, pagination.total) : data.length;
  
  const renderSortIcon = (key: string) => {
    if (!onSort) return null;
    
    if (sortKey !== key) {
      return <ArrowUpDown className="h-4 w-4 ml-1 opacity-30" />;
    }
    
    if (sortDirection === 'asc') {
      return <ArrowUp className="h-4 w-4 ml-1" />;
    }
    
    if (sortDirection === 'desc') {
      return <ArrowDown className="h-4 w-4 ml-1" />;
    }
    
    return <ArrowUpDown className="h-4 w-4 ml-1 opacity-30" />;
  };
  
  const renderEmpty = () => (
    <TableRow>
      <TableCell colSpan={columns.length + (selectable ? 1 : 0) + (rowActions ? 1 : 0)} className="h-64">
        <div className="flex flex-col items-center justify-center text-muted-foreground">
          {EmptyIcon ? (
            <EmptyIcon className="h-12 w-12 mb-4 opacity-30" />
          ) : (
            <div className="h-12 w-12 rounded-full bg-muted mb-4" />
          )}
          <p className="font-medium">{emptyTitle}</p>
          <p className="text-sm mt-1">{emptyDescription}</p>
        </div>
      </TableCell>
    </TableRow>
  );
  
  const renderSkeleton = () => (
    Array.from({ length: 5 }).map((_, i) => (
      <TableRow key={i}>
        {selectable && (
          <TableCell className={cn(compact ? 'p-2' : 'p-4')}>
            <Skeleton className="h-4 w-4" />
          </TableCell>
        )}
        {columns.map((col, j) => (
          <TableCell key={j} className={cn(compact ? 'p-2' : 'p-4')}>
            <Skeleton className={cn('h-4', j === 0 ? 'w-24' : 'w-16')} />
          </TableCell>
        ))}
        {rowActions && (
          <TableCell className={cn(compact ? 'p-2' : 'p-4')}>
            <Skeleton className="h-8 w-8" />
          </TableCell>
        )}
      </TableRow>
    ))
  );
  
  return (
    <div className={cn('space-y-4', className)}>
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          {searchable && (
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={searchPlaceholder}
                value={internalSearch}
                onChange={(e) => handleSearch(e.target.value)}
                className="pl-9 w-[250px]"
              />
            </div>
          )}
          
          {selectable && selectedIds.length > 0 && bulkActions.length > 0 && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  批量操作 ({selectedIds.length})
                  <MoreHorizontal className="h-4 w-4 ml-2" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                {bulkActions.map((action, i) => (
                  <DropdownMenuItem
                    key={i}
                    onClick={() => action.onClick(selectedItems)}
                    className={cn(action.variant === 'destructive' && 'text-red-600')}
                  >
                    {action.icon && <action.icon className="h-4 w-4 mr-2" />}
                    {action.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          {headerExtra}
          
          {refreshable && (
            <Button
              variant="outline"
              size="sm"
              onClick={onRefresh}
              disabled={refreshing}
            >
              <RefreshCw className={cn('h-4 w-4 mr-2', refreshing && 'animate-spin')} />
              刷新
            </Button>
          )}
          
          {exportable && (
            <Button
              variant="outline"
              size="sm"
              onClick={onExport}
              disabled={exporting}
            >
              {exporting ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Download className="h-4 w-4 mr-2" />
              )}
              导出
            </Button>
          )}
        </div>
      </div>
      
      {/* Table */}
      <div className={cn('rounded-md overflow-hidden', bordered && 'border')}>
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              {selectable && (
                <TableHead className={cn('w-12', compact ? 'p-2' : 'p-4')}>
                  <Checkbox
                    checked={data.length > 0 && selectedIds.length === data.length}
                    onCheckedChange={handleSelectAll}
                  />
                </TableHead>
              )}
              
              {columns.filter(col => !col.hidden).map((col) => (
                <TableHead
                  key={col.key}
                  className={cn(
                    compact ? 'p-2' : 'p-4',
                    col.align === 'center' && 'text-center',
                    col.align === 'right' && 'text-right',
                    col.sortable && 'cursor-pointer hover:bg-muted/80',
                    col.width && `w-[${col.width}]`
                  )}
                  style={{ width: col.width }}
                  onClick={() => col.sortable && handleSort(col.key)}
                >
                  <div className={cn(
                    'flex items-center',
                    col.align === 'center' && 'justify-center',
                    col.align === 'right' && 'justify-end'
                  )}>
                    {col.title}
                    {renderSortIcon(col.key)}
                  </div>
                </TableHead>
              ))}
              
              {rowActions && (
                <TableHead className={cn('w-24', compact ? 'p-2' : 'p-4', 'text-right')}>
                  操作
                </TableHead>
              )}
            </TableRow>
          </TableHeader>
          
          <TableBody>
            {loading ? (
              renderSkeleton()
            ) : data.length === 0 ? (
              renderEmpty()
            ) : (
              data.map((item, index) => (
                <TableRow
                  key={item.id}
                  className={cn(
                    hoverable && 'hover:bg-muted/50',
                    striped && index % 2 === 1 && 'bg-muted/20',
                    onRowClick && 'cursor-pointer'
                  )}
                  onClick={() => onRowClick?.(item)}
                >
                  {selectable && (
                    <TableCell className={cn(compact ? 'p-2' : 'p-4')} onClick={(e) => e.stopPropagation()}>
                      <Checkbox
                        checked={selectedIds.includes(item.id)}
                        onCheckedChange={(checked) => handleSelectRow(item.id, checked as boolean)}
                      />
                    </TableCell>
                  )}
                  
                  {columns.filter(col => !col.hidden).map((col) => (
                    <TableCell
                      key={col.key}
                      className={cn(
                        compact ? 'p-2' : 'p-4',
                        col.align === 'center' && 'text-center',
                        col.align === 'right' && 'text-right'
                      )}
                    >
                      {col.render
                        ? col.render(item, index)
                        : (item as Record<string, unknown>)[col.key] as ReactNode}
                    </TableCell>
                  ))}
                  
                  {rowActions && (
                    <TableCell className={cn(compact ? 'p-2' : 'p-4', 'text-right')} onClick={(e) => e.stopPropagation()}>
                      {rowActions(item)}
                    </TableCell>
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
      
      {/* Pagination */}
      {pagination && onPageChange && (
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <p className="text-sm text-muted-foreground">
              显示 {startItem}-{endItem} 条，共 {pagination.total} 条
            </p>
            
            {onLimitChange && (
              <Select
                value={String(pagination.limit)}
                onValueChange={(v) => onLimitChange(Number(v))}
              >
                <SelectTrigger className="w-20 h-8">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {pageSizeOptions.map((size) => (
                    <SelectItem key={size} value={String(size)}>
                      {size}条/页
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={() => onPageChange(1)}
              disabled={pagination.page <= 1 || loading}
            >
              <ChevronsLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={() => onPageChange(pagination.page - 1)}
              disabled={pagination.page <= 1 || loading}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            
            <div className="flex items-center gap-1">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum: number;
                if (totalPages <= 5) {
                  pageNum = i + 1;
                } else if (pagination.page <= 3) {
                  pageNum = i + 1;
                } else if (pagination.page >= totalPages - 2) {
                  pageNum = totalPages - 4 + i;
                } else {
                  pageNum = pagination.page - 2 + i;
                }
                
                return (
                  <Button
                    key={pageNum}
                    variant={pagination.page === pageNum ? 'default' : 'outline'}
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => onPageChange(pageNum)}
                  >
                    {pageNum}
                  </Button>
                );
              })}
            </div>
            
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={() => onPageChange(pagination.page + 1)}
              disabled={pagination.page >= totalPages || loading}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={() => onPageChange(totalPages)}
              disabled={pagination.page >= totalPages || loading}
            >
              <ChevronsRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export default DataTable;
