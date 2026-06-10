"use client";

import React from "react";
import { FileText, Check, X, RotateCcw, Loader2 } from "lucide-react";

interface Order {
  id: number;
  user?: {
    name: string;
    email: string;
  };
  guest_name?: string;
  guest_email?: string;
  total_amount: number;
  status: "pending" | "processing" | "shipped" | "delivered" | "cancelled" | "return_requested" | "returned" | "refunded";
  shipping_address: string;
  payment_method: string;
  created_at: string;
  notes?: string;
}

interface OrdersTabProps {
  orders: Order[];
  handleStatusChange: (orderId: number, newStatus: string) => void;
  setSelectedOrderDetail: (order: Order) => void;
  handleReturnAction?: (orderId: number, action: "returned" | "cancelled") => void;
  returnActionLoading?: number | null;
}

const statusBadges: Record<string, string> = {
  pending: "bg-amber-500/10 text-amber-600 border border-amber-500/20",
  processing: "bg-blue-500/10 text-blue-600 border border-blue-500/20",
  shipped: "bg-purple-500/10 text-purple-600 border border-purple-500/20",
  delivered: "bg-green-500/10 text-green-600 border border-green-500/20",
  cancelled: "bg-red-500/10 text-red-600 border border-red-500/20",
  return_requested: "bg-orange-500/10 text-orange-600 border border-orange-500/20",
  returned: "bg-violet-500/10 text-violet-600 border border-violet-500/20",
  refunded: "bg-teal-500/10 text-teal-600 border border-teal-500/20",
};

export default function OrdersTab({
  orders,
  handleStatusChange,
  setSelectedOrderDetail,
  handleReturnAction,
  returnActionLoading,
}: OrdersTabProps) {
  const returnRequested = orders.filter(o => o.status === "return_requested");
  const otherOrders = orders.filter(o => o.status !== "return_requested");

  return (
    <div className="space-y-6">
      {/* Return Requests Panel */}
      {returnRequested.length > 0 && (
        <div className="bg-orange-50 border border-orange-200 rounded-none shadow-sm overflow-hidden">
          <div className="px-8 py-4 border-b border-orange-200 flex justify-between items-center bg-orange-100/40">
            <h3 className="font-brand-header text-xs tracking-widest font-bold text-orange-700 flex items-center gap-2">
              <RotateCcw size={14} /> Return Requests Awaiting Review
            </h3>
            <span className="text-[8px] font-bold bg-orange-500 text-white px-2 py-0.5 rounded-none uppercase tracking-wider">
              {returnRequested.length} Pending
            </span>
          </div>
          <div className="overflow-x-auto no-scrollbar">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-orange-200 text-orange-700 font-bold uppercase tracking-wider bg-orange-50">
                  <th className="px-6 py-3 text-[9px] font-brand-header">Order</th>
                  <th className="px-6 py-3 text-[9px] font-brand-header">Customer</th>
                  <th className="px-6 py-3 text-[9px] font-brand-header">Return Reason</th>
                  <th className="px-6 py-3 text-[9px] font-brand-header text-right">Amount</th>
                  <th className="px-6 py-3 text-[9px] font-brand-header text-center">Action</th>
                </tr>
              </thead>
              <tbody>
                {returnRequested.map((o) => {
                  const reason = o.notes?.replace("Return Reason: ", "") || "Not specified";
                  const isLoading = returnActionLoading === o.id;
                  return (
                    <tr key={o.id} className="border-b border-orange-100 last:border-0 hover:bg-orange-50/60 transition-colors">
                      <td className="px-6 py-4 font-bold text-[11px] text-orange-700">#{o.id}</td>
                      <td className="px-6 py-4 font-extrabold text-foreground">
                        {o.user?.name || o.guest_name || "Guest"}
                        {o.guest_email && <span className="block text-[10px] text-muted-foreground font-normal">{o.guest_email}</span>}
                      </td>
                      <td className="px-6 py-4 text-muted-foreground font-semibold max-w-xs">
                        {reason}
                      </td>
                      <td className="px-6 py-4 text-right font-extrabold text-foreground">
                        ${parseFloat(o.total_amount as any).toFixed(2)}
                      </td>
                      <td className="px-6 py-4 text-center">
                        {isLoading ? (
                          <Loader2 size={14} className="animate-spin text-orange-500 mx-auto" />
                        ) : (
                          <div className="flex gap-2 justify-center">
                            <button
                              onClick={() => handleReturnAction && handleReturnAction(o.id, "returned")}
                              className="flex items-center gap-1 bg-green-600 hover:bg-green-700 text-white text-[9px] px-3 py-1.5 uppercase font-bold tracking-wider transition-colors rounded-none cursor-pointer"
                              title="Approve Return - restores inventory"
                            >
                              <Check size={11} /> Approve
                            </button>
                            <button
                              onClick={() => handleReturnAction && handleReturnAction(o.id, "cancelled")}
                              className="flex items-center gap-1 border border-red-200 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white text-[9px] px-3 py-1.5 uppercase font-bold tracking-wider transition-colors rounded-none cursor-pointer"
                              title="Reject Return Request"
                            >
                              <X size={11} /> Reject
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* All Orders Table */}
      <div className="bg-white border border-border rounded-none shadow-sm overflow-hidden">
        <div className="px-8 py-5 border-b border-border flex justify-between items-center bg-secondary/5">
          <h3 className="font-brand-header text-xs tracking-widest font-bold text-foreground">Advanced Order Tracker</h3>
          <span className="text-[8px] font-bold bg-primary/10 text-primary border border-primary/20 px-3 py-1 rounded-none uppercase tracking-wider font-mono">Realtime logs</span>
        </div>

        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-border text-muted-foreground font-bold uppercase tracking-wider bg-secondary/20">
                <th className="px-8 py-4 text-[9px] font-brand-header">Receipt</th>
                <th className="px-8 py-4 text-[9px] font-brand-header">Date</th>
                <th className="px-8 py-4 text-[9px] font-brand-header">Customer</th>
                <th className="px-8 py-4 text-[9px] font-brand-header">Address</th>
                <th className="px-8 py-4 text-[9px] font-brand-header text-right">Payment</th>
                <th className="px-8 py-4 text-[9px] font-brand-header text-right">Subtotal</th>
                <th className="px-8 py-4 text-[9px] font-brand-header">Status</th>
                <th className="px-8 py-4 text-[9px] font-brand-header text-center">Invoice</th>
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-8 py-10 text-center text-muted-foreground font-semibold">
                    No orders have been recorded in the database ledger yet.
                  </td>
                </tr>
              ) : (
                orders.map((o) => (
                  <tr
                    key={o.id}
                    className={`border-b border-border/40 last:border-0 hover:bg-secondary/10 transition-colors ${
                      o.status === "return_requested" ? "bg-orange-50/30" : ""
                    }`}
                  >
                    <td className="px-8 py-5 font-bold uppercase text-[11px]">#{o.id}</td>
                    <td className="px-8 py-5 text-muted-foreground font-semibold">
                      {new Date(o.created_at).toLocaleDateString(undefined, { dateStyle: "medium" })}
                    </td>
                    <td className="px-8 py-5 font-extrabold">
                      {o.user?.name || o.guest_name || "Boutique Guest"}
                      {(o.guest_name || !o.user) && o.guest_email && (
                        <span className="block text-[9px] text-muted-foreground font-normal">{o.guest_email}</span>
                      )}
                    </td>
                    <td className="px-8 py-5 text-muted-foreground leading-relaxed max-w-xs font-semibold">{o.shipping_address}</td>
                    <td className="px-8 py-5 text-right font-mono uppercase text-primary font-bold text-[10px] tracking-wider">{o.payment_method}</td>
                    <td className="px-8 py-5 text-right font-extrabold text-[13px] text-foreground">${parseFloat(o.total_amount as any).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                    <td className="px-8 py-5">
                      {o.status === "return_requested" ? (
                        <span className={`text-[8px] font-bold px-2.5 py-0.5 rounded-none uppercase tracking-widest ${statusBadges["return_requested"]}`}>
                          Return Requested
                        </span>
                      ) : (
                        <select
                          value={o.status}
                          onChange={(e) => handleStatusChange(o.id, e.target.value)}
                          className="bg-secondary/40 border border-border px-3 py-1.5 text-[10px] font-bold focus:outline-none rounded-none cursor-pointer"
                        >
                          <option value="pending">Pending</option>
                          <option value="processing">Processing</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                          <option value="returned">Returned</option>
                          <option value="refunded">Refunded</option>
                        </select>
                      )}
                    </td>
                    <td className="px-8 py-5 text-center">
                      <button
                        onClick={() => setSelectedOrderDetail(o)}
                        className="p-2 border border-border/50 hover:bg-secondary rounded-none transition-colors text-muted-foreground hover:text-foreground cursor-pointer flex items-center justify-center mx-auto"
                        title="Open Invoice"
                      >
                        <FileText size={13} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
