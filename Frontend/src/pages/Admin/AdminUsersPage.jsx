import React, { useCallback, useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import {
  fetchAdminUsers,
  updateAdminUser,
  deleteAdminUser,
  banAdminUser,
  unbanAdminUser,
  getAuthSnapshot,
} from '../../services/api';
import { useDummyData } from '../../hooks/useDummyData';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Loader } from '../../components/loaders/Loader';
import { FaUsers, FaUserEdit, FaTrash, FaUserSlash, FaUserCheck } from 'react-icons/fa';

function AdminUsersPage() {
  const { user: currentUser } = getAuthSnapshot();
  const isAdmin = currentUser?.role === 'admin';

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [editingUserId, setEditingUserId] = useState(null);
  const [editForm, setEditForm] = useState({ role: '', isBanned: false });

  // Merge with dummy data
  const mergedUsers = useDummyData(users, 'users');

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (roleFilter !== 'all') params.role = roleFilter;
      if (searchTerm) params.search = searchTerm;
      const data = await fetchAdminUsers(params);
      setUsers(Array.isArray(data) ? data : data.data || data.users || []);
    } catch (err) {
      setError('Failed to load users data.');
    } finally {
      setLoading(false);
    }
  }, [roleFilter, searchTerm]);

  useEffect(() => {
    if (isAdmin) {
      loadUsers();
    }
  }, [isAdmin, loadUsers]);

  const filteredUsers = mergedUsers.filter((u) => {
    const matchesSearch =
      u.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const handleDeleteUser = async (userId, userName) => {
    if (userId === currentUser._id) {
      setMessage('⚠️ Cannot delete your own account');
      return;
    }

    if (!window.confirm(`Are you sure you want to delete user ${userName}?`)) return;

    try {
      await deleteAdminUser(userId);
      setUsers((prev) => prev.filter((u) => u._id !== userId));
      setMessage(`✓ User ${userName} deleted successfully`);
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setError('Failed to delete user.');
    }
  };

  const handleBanUser = async (userId, isBanned) => {
    try {
      if (isBanned) {
        await unbanAdminUser(userId);
      } else {
        await banAdminUser(userId);
      }
      setUsers((prev) =>
        prev.map((u) => (u._id === userId ? { ...u, isBanned: !isBanned } : u))
      );
      setMessage(
        `✓ User ${isBanned ? 'unbanned' : 'banned'} successfully`
      );
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setError(`Failed to ${isBanned ? 'unban' : 'ban'} user.`);
    }
  };

  const handleUpdateRole = async (userId) => {
    try {
      await updateAdminUser(userId, { role: editForm.role });
      setUsers((prev) =>
        prev.map((u) => (u._id === userId ? { ...u, role: editForm.role } : u))
      );
      setEditingUserId(null);
      setMessage('✓ User role updated successfully');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setError('Failed to update user role.');
    }
  };

  const startEditRole = (user) => {
    setEditingUserId(user._id);
    setEditForm({ role: user.role, isBanned: user.isBanned || false });
  };

  if (!isAdmin) return <div className="mt-10 text-center text-lg text-red-600 font-bold">Access Denied</div>;

  if (loading && users.length === 0) {
    return (
      <DashboardLayout>
        <Loader fullScreen />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 text-white pb-10">
        
        {/* Header Title Card */}
        <div className="bg-gray-800 p-6 rounded-2xl border border-gray-700 shadow-lg flex items-center gap-4">
          <div className="p-4 bg-indigo-500/10 rounded-xl text-indigo-400">
            <FaUsers size={32} />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">Users Management</h1>
            <p className="text-gray-400 text-sm mt-1">Manage all platform users, update roles, and ban accounts.</p>
          </div>
        </div>

        {/* Message banners */}
        {error && (
          <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
            {error}
          </div>
        )}

        {message && (
          <div className="rounded-xl border border-blue-500/20 bg-blue-500/10 px-4 py-3 text-sm text-blue-400">
            {message}
          </div>
        )}

        {/* Search and Filter Panel */}
        <div className="bg-gray-800 border border-gray-700 rounded-xl p-5 shadow-md grid gap-4 sm:grid-cols-2">
          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-lg bg-gray-900 border border-gray-700 px-4 py-2.5 text-white outline-none focus:border-indigo-500 text-sm transition"
          />
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="w-full rounded-lg bg-gray-900 border border-gray-700 px-4 py-2.5 text-white outline-none focus:border-indigo-500 text-sm transition font-semibold"
          >
            <option value="all">All Roles</option>
            <option value="user">Users</option>
            <option value="provider">Providers</option>
            <option value="admin">Admins</option>
          </select>
        </div>

        {/* Users Table */}
        {filteredUsers.length === 0 ? (
          <div className="bg-gray-800 border border-gray-700 rounded-xl p-12 text-center text-gray-400">
            No users found matching your search.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-gray-700 bg-gray-800 shadow-lg">
            <table className="w-full text-left text-sm text-gray-300">
              <thead className="bg-gray-950/60 text-gray-400 border-b border-gray-700">
                <tr>
                  <th className="p-4 font-semibold text-xs uppercase tracking-wider">Name</th>
                  <th className="p-4 font-semibold text-xs uppercase tracking-wider">Email</th>
                  <th className="p-4 font-semibold text-xs uppercase tracking-wider">Role</th>
                  <th className="p-4 font-semibold text-xs uppercase tracking-wider">Status</th>
                  <th className="p-4 font-semibold text-xs uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700/50">
                {filteredUsers.map((u) => (
                  <tr key={u._id} className="hover:bg-gray-900/30 transition">
                    <td className="p-4 font-medium text-white">{u.name || 'N/A'}</td>
                    <td className="p-4 text-gray-450 text-gray-400">{u.email || 'N/A'}</td>
                    <td className="p-4">
                      {editingUserId === u._id ? (
                        <select
                          value={editForm.role}
                          onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
                          className="rounded-lg bg-gray-900 border border-gray-700 px-3 py-1.5 text-xs text-white outline-none focus:border-indigo-500"
                        >
                          <option value="user">User</option>
                          <option value="provider">Provider</option>
                          <option value="admin">Admin</option>
                        </select>
                      ) : (
                        <span
                          className={`inline-block rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider border ${
                            u.role === 'admin'
                              ? 'bg-purple-500/10 text-purple-400 border-purple-500/20'
                              : u.role === 'provider'
                              ? 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                              : 'bg-gray-500/10 text-gray-400 border-gray-500/20'
                          }`}
                        >
                          {u.role}
                        </span>
                      )}
                    </td>
                    <td className="p-4">
                      {u.isBanned ? (
                        <span className="inline-block rounded-full bg-red-500/10 text-red-400 border border-red-500/20 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider">
                          Banned
                        </span>
                      ) : (
                        <span className="inline-block rounded-full bg-green-500/10 text-green-400 border border-green-500/20 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider">
                          Active
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-right">
                      {editingUserId === u._id ? (
                        <div className="flex gap-2 justify-end">
                          <button
                            onClick={() => handleUpdateRole(u._id)}
                            className="bg-green-600 hover:bg-green-700 px-3 py-1.5 rounded-lg text-white font-bold text-xs transition"
                          >
                            Save
                          </button>
                          <button
                            onClick={() => setEditingUserId(null)}
                            className="bg-gray-700 hover:bg-gray-600 px-3 py-1.5 rounded-lg text-gray-300 font-semibold text-xs transition border border-gray-600"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="flex gap-2 justify-end">
                          {u._id !== currentUser?._id && (
                            <button
                              onClick={() => startEditRole(u)}
                              className="bg-indigo-600/10 hover:bg-indigo-650 text-indigo-400 hover:text-white border border-indigo-500/20 px-3 py-1.5 rounded-lg font-bold text-xs transition flex items-center gap-1.5"
                            >
                              <FaUserEdit /> Edit Role
                            </button>
                          )}
                          <button
                            onClick={() => handleBanUser(u._id, u.isBanned)}
                            className={`px-3 py-1.5 rounded-lg font-bold text-xs border transition flex items-center gap-1.5 ${
                              u.isBanned
                                ? 'bg-green-600/10 hover:bg-green-600 text-green-400 hover:text-white border-green-500/20'
                                : 'bg-orange-600/10 hover:bg-orange-600 text-orange-400 hover:text-white border-orange-500/20'
                            }`}
                            disabled={u._id === currentUser?._id}
                          >
                            {u.isBanned ? <><FaUserCheck /> Unban</> : <><FaUserSlash /> Ban</>}
                          </button>
                          {u._id !== currentUser?._id && (
                            <button
                              onClick={() => handleDeleteUser(u._id, u.name)}
                              className="bg-red-600/10 hover:bg-red-650 text-red-400 hover:text-white border border-red-500/20 px-3 py-1.5 rounded-lg font-bold text-xs transition flex items-center gap-1.5"
                            >
                              <FaTrash /> Delete
                            </button>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="text-xs text-gray-400">
          Total: {filteredUsers.length} user(s) currently managed.
        </div>
      </div>
    </DashboardLayout>
  );
}

export default AdminUsersPage;
