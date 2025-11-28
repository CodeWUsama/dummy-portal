"use client";

import React, { useState, useEffect } from 'react';
import { ProtectedRoute } from '@/components/protected-route';
import { DashboardLayout } from '@/components/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { usersStorage } from '@/lib/storage';
import { User, CreateUserForm } from '@/lib/types';
import { generateId, validateEmail, formatDate } from '@/lib/helpers';
import { toast } from 'sonner';
import { Users as UsersIcon, Plus, Edit, UserX, UserCheck } from 'lucide-react';

export default function UsersPage() {
  return (
    <ProtectedRoute requireManager>
      <DashboardLayout>
        <UsersContent />
      </DashboardLayout>
    </ProtectedRoute>
  );
}

function UsersContent() {
  const [users, setUsers] = useState<User[]>([]);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = () => {
    const allUsers = usersStorage.getAll();
    setUsers(allUsers);
  };

  const handleCreateUser = () => {
    setEditingUser(null);
    setShowCreateDialog(true);
  };

  const handleEditUser = (user: User) => {
    setEditingUser(user);
    setShowCreateDialog(true);
  };

  const handleToggleStatus = (user: User) => {
    const newStatus = user.status === 'active' ? 'inactive' : 'active';
    const action = newStatus === 'inactive' ? 'deactivate' : 'activate';

    if (!confirm(`Are you sure you want to ${action} this user?`)) return;

    usersStorage.update(user.user_id, { status: newStatus });
    toast.success(`User ${action}d successfully`);
    loadUsers();
  };

  const engineerCount = users.filter((u) => u.role === 'engineer' && u.status === 'active').length;
  const managerCount = users.filter((u) => u.role === 'manager' && u.status === 'active').length;
  const inactiveCount = users.filter((u) => u.status === 'inactive').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">User Management</h1>
          <p className="text-gray-600 mt-1">Manage user accounts and roles</p>
        </div>
        <Button onClick={handleCreateUser}>
          <Plus className="w-4 h-4 mr-2" />
          Create User
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Active Engineers</p>
                <p className="text-3xl font-bold text-gray-900">{engineerCount}</p>
              </div>
              <div className="bg-blue-100 p-3 rounded-xl">
                <UsersIcon className="w-6 h-6 text-blue-700" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Active Managers</p>
                <p className="text-3xl font-bold text-gray-900">{managerCount}</p>
              </div>
              <div className="bg-purple-100 p-3 rounded-xl">
                <UsersIcon className="w-6 h-6 text-purple-700" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Inactive Users</p>
                <p className="text-3xl font-bold text-gray-900">{inactiveCount}</p>
              </div>
              <div className="bg-gray-100 p-3 rounded-xl">
                <UserX className="w-6 h-6 text-gray-700" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Users Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Users</CardTitle>
        </CardHeader>
        <CardContent>
          {users.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Last Login</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user.user_id}>
                    <TableCell className="font-medium">{user.name}</TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>
                      <Badge variant={user.role === 'manager' ? 'default' : 'secondary'}>
                        {user.role}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={
                          user.status === 'active'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-800'
                        }
                      >
                        {user.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {user.last_login_date ? formatDate(user.last_login_date) : 'Never'}
                    </TableCell>
                    <TableCell>{formatDate(user.created_date)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEditUser(user)}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleToggleStatus(user)}
                        >
                          {user.status === 'active' ? (
                            <UserX className="w-4 h-4 text-orange-600" />
                          ) : (
                            <UserCheck className="w-4 h-4 text-green-600" />
                          )}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-12">
              <UsersIcon className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-600">No users found</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create/Edit Dialog */}
      <UserFormDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
        user={editingUser}
        onSuccess={() => {
          loadUsers();
          setShowCreateDialog(false);
        }}
      />
    </div>
  );
}

function UserFormDialog({
  open,
  onOpenChange,
  user,
  onSuccess,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: User | null;
  onSuccess: () => void;
}) {
  const [formData, setFormData] = useState<CreateUserForm>({
    email: '',
    password: '',
    name: '',
    role: 'engineer',
  });

  useEffect(() => {
    if (user) {
      setFormData({
        email: user.email,
        password: '', // Don't show existing password
        name: user.name,
        role: user.role,
      });
    } else {
      setFormData({
        email: '',
        password: '',
        name: '',
        role: 'engineer',
      });
    }
  }, [user, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validate email
    if (!validateEmail(formData.email)) {
      toast.error('Please enter a valid email address');
      return;
    }

    // Check for duplicate email
    const existingUsers = usersStorage.getAll();
    const duplicateEmail = existingUsers.find(
      (u) => u.email === formData.email && (!user || u.user_id !== user.user_id)
    );

    if (duplicateEmail) {
      toast.error('This email is already in use');
      return;
    }

    if (user) {
      // Update existing user
      const updates: Partial<User> = {
        email: formData.email,
        name: formData.name,
        role: formData.role,
      };

      // Only update password if provided
      if (formData.password) {
        updates.password_hash = formData.password;
      }

      usersStorage.update(user.user_id, updates);
      toast.success('User updated successfully');
    } else {
      // Create new user
      if (!formData.password) {
        toast.error('Password is required for new users');
        return;
      }

      const newUser: User = {
        user_id: generateId('usr'),
        email: formData.email,
        password_hash: formData.password, // In production, this would be hashed
        name: formData.name,
        role: formData.role,
        status: 'active',
        created_date: new Date().toISOString(),
        last_modified_date: new Date().toISOString(),
      };

      usersStorage.add(newUser);
      toast.success('User created successfully');
    }

    onSuccess();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{user ? 'Edit User' : 'Create New User'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="name">Name *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>

          <div>
            <Label htmlFor="email">Email *</Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
            />
          </div>

          <div>
            <Label htmlFor="password">
              Password {user ? '(leave blank to keep current)' : '*'}
            </Label>
            <Input
              id="password"
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required={!user}
            />
          </div>

          <div>
            <Label htmlFor="role">Role *</Label>
            <select
              id="role"
              className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md"
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value as any })}
              required
            >
              <option value="engineer">Engineer</option>
              <option value="manager">Manager</option>
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">{user ? 'Update User' : 'Create User'}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
