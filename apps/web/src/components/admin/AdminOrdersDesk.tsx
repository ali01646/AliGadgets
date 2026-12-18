'use client';

import React from 'react';
import { PackageCheck, Truck, ShieldCheck } from 'lucide-react';
import { formatBDT } from '../../data/catalog';
import { OrderStage } from '../../types/rbac';
import { OrderRecord } from '../CartDrawer';

const STAGES: OrderStage[] = [
  'Placed',
  'IMEI Verified',
  'Dispatched',
  'Out for Delivery',
  'Delivered',
];

interface AdminOrdersDeskProps {
  orders: OrderRecord[];
  onAdvanceOrder: (orderId: string, nextStage: OrderStage) => void;
}

export const AdminOrdersDesk: React.FC<AdminOrdersDeskProps> = ({
  orders,
  onAdvanceOrder,
}) => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-lg font-bold">
          Orders &amp; Sealed IMEI Fulfillment ({orders.length})
        </h2>
        <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
          Verify sealed IMEIs, assign courier partners, and advance delivery stages. Orders
          are stored in PostgreSQL via the Orders API.
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="p-8 rounded-2xl bg-white dark:bg-[#13161C] border border-[#E5E7EB] dark:border-[#242934] text-center space-y-2">
          <PackageCheck className="w-8 h-8 text-[#F26522] mx-auto" />
          <div className="text-sm font-semibold">No customer orders queued yet</div>
          <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">
            Orders placed from the AliGadgets shopping bag will appear here for IMEI
            inspection and courier dispatch.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((ord) => {
            const currentStage =
              STAGES[Math.min(STAGES.length - 1, Math.max(0, ord.stageIndex ?? 0))] ||
              'Placed';
            return (
              <div
                key={ord.orderId}
                className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#13161C] border border-[#E5E7EB] dark:border-[#242934] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#F26522]">
                      {ord.orderId}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#F4F3EF] dark:bg-[#1E222B] text-[10px] font-semibold">
                      DB Saved
                    </span>
                    <span className="text-xs font-semibold">{ord.customerName}</span>
                  </div>
                  <div className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF] mt-0.5 flex items-center gap-2">
                    <Truck className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {ord.address} · {ord.items?.length || ord.itemsCount} item(s) ·{' '}
                      <span className="font-mono font-semibold text-[#111318] dark:text-white">
                        {formatBDT(ord.total)}
                      </span>
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#16A34A]" />
                  <select
                    value={currentStage}
                    onChange={(e) =>
                      onAdvanceOrder(ord.orderId, e.target.value as OrderStage)
                    }
                    className="px-3 py-1.5 rounded-lg border border-[#E5E7EB] dark:border-[#2A303D] bg-[#FAFAFA] dark:bg-[#0F1115] text-xs font-semibold"
                  >
                    {STAGES.map((st) => (
                      <option key={st} value={st}>
                        Stage: {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
