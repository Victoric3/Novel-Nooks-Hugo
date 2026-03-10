"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import { formatDate, formatNumber } from "@/utils/helpers";

interface User {
  _id: string;
  username: string;
  email: string;
  role: string;
  createdAt: string;
  coins?: number;
  vouchers?: number;
}

interface UserTableProps {
  users: User[];
  onRoleChange: (userId: string, newRole: string) => void;
  onRefresh: () => void;
}

const ROLES = ["user", "author", "moderator", "admin"];

function RoleBadge({ role }: { role: string }) {
  const colorMap: Record<string, string> = {
    admin: "bg-red-100 text-red-700",
    moderator: "bg-amber-100 text-amber-700",
    author: "bg-blue-100 text-blue-700",
    user: "bg-gray-100 text-gray-700",
  };

  const colors = colorMap[role] || colorMap.user;

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${colors}`}
    >
      {role}
    </span>
  );
}

export default function UserTable({
  users,
  onRoleChange,
  onRefresh,
}: UserTableProps) {
  const [changingRole, setChangingRole] = useState<string | null>(null);

  const handleRoleChange = async (userId: string, newRole: string) => {
    setChangingRole(userId);
    try {
      await onRoleChange(userId, newRole);
    } finally {
      setChangingRole(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">User Management</h2>
        <Button variant="outline" size="sm" onClick={onRefresh}>
          Refresh
        </Button>
      </div>

      <div className="overflow-x-auto rounded-lg border border-gray-200">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-50">
            <tr>
              <th className="whitespace-nowrap px-4 py-3 font-medium text-gray-700">
                Username
              </th>
              <th className="whitespace-nowrap px-4 py-3 font-medium text-gray-700">
                Email
              </th>
              <th className="whitespace-nowrap px-4 py-3 font-medium text-gray-700">
                Role
              </th>
              <th className="whitespace-nowrap px-4 py-3 font-medium text-gray-700">
                Joined
              </th>
              <th className="whitespace-nowrap px-4 py-3 font-medium text-gray-700">
                Coins
              </th>
              <th className="whitespace-nowrap px-4 py-3 font-medium text-gray-700">
                Vouchers
              </th>
              <th className="whitespace-nowrap px-4 py-3 font-medium text-gray-700">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {users.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-4 py-8 text-center text-gray-400"
                >
                  No users found.
                </td>
              </tr>
            ) : (
              users.map((user) => (
                <tr
                  key={user._id}
                  className="transition-colors hover:bg-gray-50"
                >
                  <td className="whitespace-nowrap px-4 py-3 font-medium text-gray-900">
                    {user.username}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-gray-600">
                    {user.email}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <RoleBadge role={user.role} />
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-gray-600">
                    {formatDate(user.createdAt)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-gray-600">
                    {formatNumber(user.coins ?? 0)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-gray-600">
                    {formatNumber(user.vouchers ?? 0)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <select
                      value={user.role}
                      onChange={(e) =>
                        handleRoleChange(user._id, e.target.value)
                      }
                      disabled={changingRole === user._id}
                      className="rounded-md border border-gray-300 bg-white px-2 py-1 text-sm text-gray-700 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {ROLES.map((role) => (
                        <option key={role} value={role}>
                          {role}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
