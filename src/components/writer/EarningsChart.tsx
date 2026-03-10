"use client";

import React from "react";
import { formatDate, formatNumber } from "@/utils/helpers";

interface GiftTransaction {
  amount: number;
  from: string;
  date: string;
}

interface EarningsChartProps {
  totalCoins: number;
  giftHistory: GiftTransaction[];
}

const EarningsChart: React.FC<EarningsChartProps> = ({
  totalCoins,
  giftHistory,
}) => {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
      <div className="mb-6">
        <h3 className="text-sm font-medium text-gray-500">Total Coins Earned</h3>
        <p className="mt-1 text-3xl font-semibold text-gray-900">
          {formatNumber(totalCoins)}
        </p>
      </div>

      <div>
        <h4 className="mb-3 text-sm font-medium text-gray-700">
          Recent Gift Transactions
        </h4>

        {giftHistory.length === 0 ? (
          <p className="text-sm text-gray-400">No gift transactions yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="pb-2 font-medium text-gray-500">From</th>
                  <th className="pb-2 font-medium text-gray-500">Amount</th>
                  <th className="pb-2 font-medium text-gray-500">Date</th>
                </tr>
              </thead>
              <tbody>
                {giftHistory.map((gift, idx) => (
                  <tr
                    key={idx}
                    className="border-b border-gray-100 last:border-0"
                  >
                    <td className="py-2 text-gray-900">{gift.from}</td>
                    <td className="py-2 text-gray-900">
                      {formatNumber(gift.amount)} coins
                    </td>
                    <td className="py-2 text-gray-500">
                      {formatDate(gift.date)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default EarningsChart;
