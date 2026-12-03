import React, { useState } from 'react';
import { formatINR } from '../../utils/formatINR';

export default function MonthlySpendingChart({ data = [], year }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const maxExpense = Math.max(...data.map((d) => Number(d.expenses) || 0), 0);
  const hasSpending = maxExpense > 0;

  return (
    <div className="edusave-card p-6 flex flex-col justify-between h-full">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">Monthly Spending</h2>
          <p className="text-xs text-slate-500">
            Month-wise expenses in INR (₹) for {year || new Date().getFullYear()}
          </p>
        </div>
        {hoveredIdx !== null && data[hoveredIdx] && (
          <div className="rounded-xl bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-700">
            {data[hoveredIdx].fullMonth}: {formatINR(data[hoveredIdx].expenses)}
          </div>
        )}
      </div>

      <div className="relative pt-4">
        {!hasSpending && (
          <div className="mb-3 rounded-xl bg-slate-50 border border-dashed border-slate-200 px-4 py-3 text-center text-xs text-slate-500">
            No expenses recorded yet for {year || new Date().getFullYear()}. Add an expense
            transaction to visualize your monthly pattern.
          </div>
        )}

        <div className="grid grid-cols-12 gap-1.5 sm:gap-2.5 items-end h-52 pt-4 pb-1 border-b border-slate-100">
          {data.map((item, idx) => {
            const val = Number(item.expenses) || 0;
            const heightPct = hasSpending ? Math.max(val > 0 ? 8 : 2, (val / maxExpense) * 100) : 4;
            const isHovered = hoveredIdx === idx;

            return (
              <div
                key={item.monthIndex}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="flex flex-col items-center justify-end h-full group cursor-pointer"
                title={`${item.fullMonth}: ${formatINR(val)}`}
              >
                <div className="w-full flex items-end justify-center flex-1">
                  <div
                    className={`w-full max-w-[26px] rounded-t-lg transition-all duration-300 ${
                      val > 0
                        ? isHovered
                          ? 'bg-teal-600'
                          : 'bg-teal-400'
                        : 'bg-slate-100'
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* X-Axis Labels J F M A M J A S O N D (matching PPT Slide 8) */}
        <div className="grid grid-cols-12 gap-1.5 sm:gap-2.5 pt-2.5 text-center">
          {data.map((item, idx) => (
            <span
              key={item.monthIndex}
              className={`text-[11px] font-medium ${
                hoveredIdx === idx ? 'text-teal-600 font-bold' : 'text-slate-400'
              }`}
            >
              {item.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
