/**
 * 管理后台 - 订单管理页面
 */
import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Search, Loader2, Eye, RotateCcw, Download } from 'lucide-react';

// 类型定义
interface Order {
  id: number;
  orderNo: string;
  userId: number;
  userName?: string;
  userEmail: string;
  planId?: number;
  planCode: string;
  planName: string;
  amount: number;
  currency: string;
  paymentMethod: string;
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded' | 'cancelled';
  isSubscription: boolean;
  stripeSessionId?: string;
  stripePaymentIntentId?: string;
  refundAmount?: number;
  refundReason?: string;
  refundedAt?: string;
  createdAt: string;
  paidAt?: string;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-500',
  paid: 'bg-green-500',
  failed: 'bg-red-500',
  refunded: 'bg-gray-500',
  cancelled: 'bg-gray-400',
};

const statusLabels: Record<string, string> = {
  pending: '待支付',
  paid: '已支付',
  failed: '支付失败',
  refunded: '已退款',
  cancelled: '已取消',
};

export default function OrderManagement() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({
    status: '',
    search: '',
    startDate: '',
    endDate: '',
  });
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isRefundOpen, setIsRefundOpen] = useState(false);
  const [refundAmount, setRefundAmount] = useState('');
  const [refundReason, setRefundReason] = useState('');

  // 获取订单列表
  const { data: ordersData, isLoading } = useQuery({
    queryKey: ['admin', 'orders', page, filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.append('page', String(page));
      params.append('limit', '20');
      if (filters.status) params.append('status', filters.status);
      if (filters.search) params.append('search', filters.search);
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);
      
      const res = await fetch(`/api/admin/orders?${params}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      if (!res.ok) throw new Error('获取订单列表失败');
      const data = await res.json();
      return data.data as { items: Order[]; pagination: Pagination };
    },
  });

  const orders = ordersData?.items || [];
  const pagination = ordersData?.pagination;

  // 退款mutation
  const refundMutation = useMutation({
    mutationFn: async ({ orderId, amount, reason }: { orderId: number; amount?: number; reason: string }) => {
      const res = await fetch(`/api/admin/orders/${orderId}/refund`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({ amount, reason }),
      });
      
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || '退款失败');
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] });
      toast.success('退款成功');
      setIsRefundOpen(false);
      setRefundAmount('');
      setRefundReason('');
      setSelectedOrder(null);
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  useEffect(() => {
    const handleAdminRefresh = (event: Event) => {
      const custom = event as CustomEvent<{ tab?: string }>;
      if (!custom.detail || custom.detail.tab !== 'orders') return;
      queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] });
    };

    window.addEventListener('admin:refresh', handleAdminRefresh as EventListener);

    return () => {
      window.removeEventListener('admin:refresh', handleAdminRefresh as EventListener);
    };
  }, [queryClient]);

  const handleViewDetail = (order: Order) => {
    setSelectedOrder(order);
    setIsDetailOpen(true);
  };

  const handleRefund = (order: Order) => {
    setSelectedOrder(order);
    setRefundAmount(String(order.amount));
    setIsRefundOpen(true);
  };

  const handleRefundSubmit = () => {
    if (!selectedOrder) return;
    
    const amount = parseFloat(refundAmount);
    if (isNaN(amount) || amount <= 0) {
      toast.error('请输入有效的退款金额');
      return;
    }
    if (amount > selectedOrder.amount) {
      toast.error('退款金额不能超过订单金额');
      return;
    }
    if (!refundReason.trim()) {
      toast.error('请输入退款原因');
      return;
    }
    
    refundMutation.mutate({
      orderId: selectedOrder.id,
      amount,
      reason: refundReason,
    });
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleString('zh-CN');
  };

  const formatCurrency = (amount: number, currency: string) => {
    const symbols: Record<string, string> = {
      CNY: '¥',
      USD: '$',
      TWD: 'NT$',
      HKD: 'HK$',
    };
    return `${symbols[currency] || currency}${amount.toFixed(2)}`;
  };

  const handleExportOrders = async () => {
    try {
      toast.info('正在导出订单...');
      
      const exportData = orders.map(order => ({
        '订单号': order.orderNo,
        '用户邮箱': order.userEmail,
        '产品名称': order.planName,
        '金额': order.amount / 100,
        '货币': order.currency,
        '状态': order.paymentStatus === 'paid' ? '已支付' : '待支付',
        '创建时间': formatDate(order.createdAt),
      }));

      // 转换为 CSV
      const headers = ['订单号', '用户邮箱', '产品名称', '金额', '货币', '状态', '创建时间'];
      const csvContent = [
        headers.join(','),
        ...exportData.map(row => 
          headers.map(header => {
            const value = row[header as keyof typeof row];
            // 处理包含逗号的值
            return typeof value === 'string' && value.includes(',') 
              ? `"${value}"` 
              : String(value);
          }).join(',')
        )
      ].join('\n');

      // 创建下载链接
      const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `orders_${new Date().toISOString().split('T')[0]}.csv`;
      link.click();
      window.URL.revokeObjectURL(url);
      
      toast.success('订单导出成功');
    } catch (error) {
      console.error(error);
      toast.error('导出失败，请稍后重试');
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <h1 className="text-2xl font-bold">订单管理</h1>
        <Button variant="outline" onClick={handleExportOrders}>
          <Download className="w-4 h-4 mr-2" />
          导出订单
        </Button>
      </div>

      {/* 筛选栏 */}
      <div className="flex flex-wrap gap-3 mb-6">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="搜索订单号或用户邮箱"
            value={filters.search}
            onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
            className="pl-9"
          />
        </div>
        <select
          className="border rounded-md px-3 h-10"
          value={filters.status}
          onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value, page: 1 }))}
        >
          <option value="">全部状态</option>
          <option value="pending">待支付</option>
          <option value="paid">已支付</option>
          <option value="failed">支付失败</option>
          <option value="refunded">已退款</option>
          <option value="cancelled">已取消</option>
        </select>
        <Input
          type="date"
          placeholder="开始日期"
          value={filters.startDate}
          onChange={(e) => setFilters(prev => ({ ...prev, startDate: e.target.value }))}
          className="w-auto"
        />
        <Input
          type="date"
          placeholder="结束日期"
          value={filters.endDate}
          onChange={(e) => setFilters(prev => ({ ...prev, endDate: e.target.value }))}
          className="w-auto"
        />
        <Button 
          variant="ghost" 
          size="icon"
          onClick={() => {
            setFilters({ status: '', search: '', startDate: '', endDate: '' });
            setPage(1);
          }}
        >
          <RotateCcw className="w-4 h-4" />
        </Button>
      </div>

      {/* 数据表格 */}
      <div className="bg-white rounded-lg border overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">订单号</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">用户</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">方案</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">金额</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">状态</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">创建时间</th>
              <th className="px-4 py-3 text-right text-sm font-medium text-gray-600">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {isLoading ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                  <Loader2 className="w-6 h-6 animate-spin mx-auto" />
                </td>
              </tr>
            ) : orders.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                  暂无订单
                </td>
              </tr>
            ) : (
              orders.map((order: Order) => (
                <tr key={order.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <span className="font-mono text-sm">{order.orderNo}</span>
                    {order.isSubscription && (
                      <Badge variant="outline" className="ml-2 text-xs">订阅</Badge>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-sm">{order.userName || '未知'}</div>
                    <div className="text-xs text-gray-500">{order.userEmail}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-sm">{order.planName}</div>
                    <div className="text-xs text-gray-500">{order.planCode}</div>
                  </td>
                  <td className="px-4 py-3 font-medium">
                    {formatCurrency(order.amount, order.currency)}
                  </td>
                  <td className="px-4 py-3">
                    <Badge className={statusColors[order.paymentStatus]}>
                      {statusLabels[order.paymentStatus]}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {formatDate(order.createdAt)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-2">
                      <Button 
                        size="sm" 
                        variant="ghost"
                        onClick={() => handleViewDetail(order)}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      {order.paymentStatus === 'paid' && (
                        <Button 
                          size="sm" 
                          variant="ghost"
                          className="text-red-600 hover:text-red-700"
                          onClick={() => handleRefund(order)}
                        >
                          退款
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* 分页 */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
          >
            上一页
          </Button>
          <span className="flex items-center px-4 text-sm text-gray-600">
            第 {page} 页，共 {pagination.totalPages} 页
            （共 {pagination.total} 条）
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage(p => Math.min(pagination.totalPages, p + 1))}
            disabled={page === pagination.totalPages}
          >
            下一页
          </Button>
        </div>
      )}

      {/* 订单详情弹窗 */}
      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>订单详情</DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">订单号:</span>
                  <div className="font-mono font-medium">{selectedOrder.orderNo}</div>
                </div>
                <div>
                  <span className="text-gray-500">状态:</span>
                  <div>
                    <Badge className={statusColors[selectedOrder.paymentStatus]}>
                      {statusLabels[selectedOrder.paymentStatus]}
                    </Badge>
                  </div>
                </div>
                <div>
                  <span className="text-gray-500">用户:</span>
                  <div>{selectedOrder.userEmail}</div>
                  <div className="text-xs text-gray-400">ID: {selectedOrder.userId}</div>
                </div>
                <div>
                  <span className="text-gray-500">方案:</span>
                  <div>{selectedOrder.planName}</div>
                  <div className="text-xs text-gray-400">{selectedOrder.planCode}</div>
                </div>
                <div>
                  <span className="text-gray-500">金额:</span>
                  <div className="text-lg font-bold">
                    {formatCurrency(selectedOrder.amount, selectedOrder.currency)}
                  </div>
                </div>
                <div>
                  <span className="text-gray-500">支付方式:</span>
                  <div>{selectedOrder.paymentMethod || '-'}</div>
                </div>
                <div>
                  <span className="text-gray-500">创建时间:</span>
                  <div>{formatDate(selectedOrder.createdAt)}</div>
                </div>
                {selectedOrder.paidAt && (
                  <div>
                    <span className="text-gray-500">支付时间:</span>
                    <div>{formatDate(selectedOrder.paidAt)}</div>
                  </div>
                )}
              </div>

              {/* Stripe信息 */}
              {(selectedOrder.stripeSessionId || selectedOrder.stripePaymentIntentId) && (
                <div className="p-3 bg-gray-50 rounded-md space-y-1">
                  <div className="text-sm font-medium text-gray-700">Stripe信息</div>
                  {selectedOrder.stripeSessionId && (
                    <div className="text-xs text-gray-500">
                      Session: {selectedOrder.stripeSessionId}
                    </div>
                  )}
                  {selectedOrder.stripePaymentIntentId && (
                    <div className="text-xs text-gray-500">
                      PaymentIntent: {selectedOrder.stripePaymentIntentId}
                    </div>
                  )}
                </div>
              )}
              
              {/* 退款信息 */}
              {selectedOrder.refundAmount && (
                <div className="p-3 bg-red-50 rounded-md">
                  <div className="text-red-600 font-medium">退款信息</div>
                  <div className="text-sm">
                    退款金额: {formatCurrency(selectedOrder.refundAmount, selectedOrder.currency)}
                  </div>
                  <div className="text-sm">
                    退款原因: {selectedOrder.refundReason || '未说明'}
                  </div>
                  <div className="text-sm">
                    退款时间: {formatDate(selectedOrder.refundedAt)}
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* 退款弹窗 */}
      <Dialog open={isRefundOpen} onOpenChange={setIsRefundOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>订单退款</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {selectedOrder && (
              <>
                <div className="p-3 bg-gray-50 rounded-md">
                  <div className="text-sm text-gray-600">订单金额</div>
                  <div className="text-xl font-bold">
                    {formatCurrency(selectedOrder.amount, selectedOrder.currency)}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>退款金额</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={refundAmount}
                    onChange={(e) => setRefundAmount(e.target.value)}
                    placeholder={`最大可退: ${selectedOrder.amount}`}
                  />
                </div>
                <div className="space-y-2">
                  <Label>退款原因 *</Label>
                  <Input
                    value={refundReason}
                    onChange={(e) => setRefundReason(e.target.value)}
                    placeholder="请输入退款原因"
                  />
                </div>
              </>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsRefundOpen(false)}>
              取消
            </Button>
            <Button
              variant="destructive"
              onClick={handleRefundSubmit}
              disabled={refundMutation.isPending}
            >
              {refundMutation.isPending ? '处理中...' : '确认退款'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
