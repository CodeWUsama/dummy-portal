"use client";

import React, { useState, useEffect } from 'react';
import { ProtectedRoute } from '@/components/protected-route';
import { DashboardLayout } from '@/components/dashboard-layout';
import { useAuth } from '@/lib/auth-context';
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
import { SignaturePad } from '@/components/signature-pad';
import { attendanceStorage, usersStorage } from '@/lib/storage';
import { AttendanceRecord, AttendanceFilters as AttendanceFiltersType } from '@/lib/types';
import {
  formatDate,
  formatTime,
  generateId,
  calculateHoursBetween,
  isToday,
  getAttendanceStatusColor,
  exportToCSV,
  filterByDateRange,
} from '@/lib/helpers';
import { toast } from 'sonner';
import {
  ClipboardCheck,
  Download,
  Filter,
  Edit,
  Trash2,
  Eye,
  CheckCircle2,
} from 'lucide-react';

export default function AttendancePage() {
  return (
    <ProtectedRoute>
      <DashboardLayout>
        <AttendanceContent />
      </DashboardLayout>
    </ProtectedRoute>
  );
}

function AttendanceContent() {
  const { user, isManager } = useAuth();
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [filteredAttendance, setFilteredAttendance] = useState<AttendanceRecord[]>([]);
  const [showSignatureDialog, setShowSignatureDialog] = useState(false);
  const [signatureType, setSignatureType] = useState<'check_in' | 'check_out'>('check_in');
  const [todayAttendance, setTodayAttendance] = useState<AttendanceRecord | null>(null);
  const [filters, setFilters] = useState<AttendanceFiltersType>({});
  const [showFilters, setShowFilters] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<AttendanceRecord | null>(null);
  const [showDetailDialog, setShowDetailDialog] = useState(false);

  useEffect(() => {
    loadAttendance();
  }, [user]);

  useEffect(() => {
    applyFilters();
  }, [attendance, filters]);

  const loadAttendance = () => {
    if (!user) return;

    const allAttendance = attendanceStorage.getAll();
    const users = usersStorage.getAll();

    // Enrich attendance records with engineer names
    const enrichedAttendance = allAttendance.map((record) => {
      const engineer = users.find((u) => u.user_id === record.engineer_id);
      return { ...record, engineer_name: engineer?.name || 'Unknown' };
    });

    // Filter based on role
    const records = isManager
      ? enrichedAttendance
      : enrichedAttendance.filter((r) => r.engineer_id === user.user_id);

    setAttendance(records);

    // Check today's attendance for engineers
    if (!isManager) {
      const todayRecord = records.find((r) => isToday(r.date));
      setTodayAttendance(todayRecord || null);
    }
  };

  const applyFilters = () => {
    let filtered = [...attendance];

    if (filters.engineer_id) {
      filtered = filtered.filter((r) => r.engineer_id === filters.engineer_id);
    }

    if (filters.status) {
      filtered = filtered.filter((r) => r.status === filters.status);
    }

    filtered = filterByDateRange(filtered, filters.date_from, filters.date_to);

    // Sort by date descending
    filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    setFilteredAttendance(filtered);
  };

  const handleCheckIn = () => {
    setSignatureType('check_in');
    setShowSignatureDialog(true);
  };

  const handleCheckOut = () => {
    setSignatureType('check_out');
    setShowSignatureDialog(true);
  };

  const handleSignatureSave = (signature: string) => {
    if (!user) return;

    if (signatureType === 'check_in') {
      const newRecord: AttendanceRecord = {
        attendance_id: generateId('att'),
        engineer_id: user.user_id,
        engineer_name: user.name,
        date: new Date().toISOString(),
        check_in_time: new Date().toISOString(),
        check_in_signature: signature,
        status: 'checked_in',
        created_date: new Date().toISOString(),
        last_modified_date: new Date().toISOString(),
      };

      attendanceStorage.add(newRecord);
      toast.success(`Checked in at ${formatTime(newRecord.check_in_time)}`);
      loadAttendance();
    } else {
      if (!todayAttendance) return;

      const checkOutTime = new Date().toISOString();
      const totalHours = calculateHoursBetween(todayAttendance.check_in_time, checkOutTime);

      attendanceStorage.update(todayAttendance.attendance_id, {
        check_out_time: checkOutTime,
        check_out_signature: signature,
        total_hours: totalHours,
        status: 'checked_out',
      });

      toast.success(`Checked out at ${formatTime(checkOutTime)}. Total hours: ${totalHours}h`);
      loadAttendance();
    }

    setShowSignatureDialog(false);
  };

  const handleViewDetails = (record: AttendanceRecord) => {
    setSelectedRecord(record);
    setShowDetailDialog(true);
  };

  const handleDelete = (record: AttendanceRecord) => {
    if (confirm('Are you sure you want to delete this attendance record?')) {
      attendanceStorage.delete(record.attendance_id);
      toast.success('Attendance record deleted');
      loadAttendance();
    }
  };

  const handleExport = () => {
    const exportData = filteredAttendance.map((r) => ({
      Date: formatDate(r.date),
      Engineer: r.engineer_name,
      'Check In': formatTime(r.check_in_time),
      'Check Out': r.check_out_time ? formatTime(r.check_out_time) : 'N/A',
      'Total Hours': r.total_hours || 'N/A',
      Status: r.status,
    }));

    exportToCSV(exportData, 'attendance-records');
    toast.success('Attendance records exported');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {isManager ? 'All Attendance' : 'My Attendance'}
          </h1>
          <p className="text-gray-600 mt-1">Track and manage attendance records</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowFilters(!showFilters)}>
            <Filter className="w-4 h-4 mr-2" />
            Filters
          </Button>
          <Button variant="outline" onClick={handleExport}>
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Engineer Check In/Out Card */}
      {!isManager && (
        <Card className="border-l-4 border-l-purple-600">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Today&apos;s Status</p>
                {todayAttendance ? (
                  <div>
                    {todayAttendance.status === 'checked_in' ? (
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-5 h-5 text-blue-600" />
                        <span className="text-lg font-semibold text-gray-900">
                          Checked In at {formatTime(todayAttendance.check_in_time)}
                        </span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-5 h-5 text-green-600" />
                        <span className="text-lg font-semibold text-gray-900">
                          Checked Out - {todayAttendance.total_hours}h worked
                        </span>
                      </div>
                    )}
                  </div>
                ) : (
                  <span className="text-lg font-semibold text-gray-900">Not Checked In</span>
                )}
              </div>
              {!todayAttendance && (
                <Button onClick={handleCheckIn}>
                  <ClipboardCheck className="w-4 h-4 mr-2" />
                  Sign In
                </Button>
              )}
              {todayAttendance?.status === 'checked_in' && (
                <Button onClick={handleCheckOut}>
                  <ClipboardCheck className="w-4 h-4 mr-2" />
                  Sign Out
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filters */}
      {showFilters && <AttendanceFilters filters={filters} setFilters={setFilters} />}

      {/* Attendance Table */}
      <Card>
        <CardHeader>
          <CardTitle>Attendance Records</CardTitle>
        </CardHeader>
        <CardContent>
          {filteredAttendance.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  {isManager && <TableHead>Engineer</TableHead>}
                  <TableHead>Check In</TableHead>
                  <TableHead>Check Out</TableHead>
                  <TableHead>Total Hours</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAttendance.map((record) => (
                  <TableRow key={record.attendance_id}>
                    <TableCell>{formatDate(record.date)}</TableCell>
                    {isManager && <TableCell>{record.engineer_name}</TableCell>}
                    <TableCell>{formatTime(record.check_in_time)}</TableCell>
                    <TableCell>
                      {record.check_out_time ? formatTime(record.check_out_time) : '-'}
                    </TableCell>
                    <TableCell>{record.total_hours ? `${record.total_hours}h` : '-'}</TableCell>
                    <TableCell>
                      <Badge className={getAttendanceStatusColor(record.status)}>
                        {record.status.replace('_', ' ')}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleViewDetails(record)}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        {isManager && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(record)}
                          >
                            <Trash2 className="w-4 h-4 text-red-600" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-12">
              <ClipboardCheck className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-600">No attendance records found</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Signature Dialog */}
      <Dialog open={showSignatureDialog} onOpenChange={setShowSignatureDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {signatureType === 'check_in' ? 'Sign In' : 'Sign Out'}
            </DialogTitle>
          </DialogHeader>
          <SignaturePad
            onSave={handleSignatureSave}
            onCancel={() => setShowSignatureDialog(false)}
          />
        </DialogContent>
      </Dialog>

      {/* Detail Dialog */}
      <Dialog open={showDetailDialog} onOpenChange={setShowDetailDialog}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Attendance Details</DialogTitle>
          </DialogHeader>
          {selectedRecord && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-gray-600">Date</Label>
                  <p className="text-lg font-medium">{formatDate(selectedRecord.date)}</p>
                </div>
                <div>
                  <Label className="text-gray-600">Engineer</Label>
                  <p className="text-lg font-medium">{selectedRecord.engineer_name}</p>
                </div>
                <div>
                  <Label className="text-gray-600">Check In Time</Label>
                  <p className="text-lg font-medium">{formatTime(selectedRecord.check_in_time)}</p>
                </div>
                <div>
                  <Label className="text-gray-600">Check Out Time</Label>
                  <p className="text-lg font-medium">
                    {selectedRecord.check_out_time
                      ? formatTime(selectedRecord.check_out_time)
                      : 'Not yet'}
                  </p>
                </div>
                <div>
                  <Label className="text-gray-600">Total Hours</Label>
                  <p className="text-lg font-medium">
                    {selectedRecord.total_hours ? `${selectedRecord.total_hours}h` : 'N/A'}
                  </p>
                </div>
                <div>
                  <Label className="text-gray-600">Status</Label>
                  <Badge className={getAttendanceStatusColor(selectedRecord.status)}>
                    {selectedRecord.status.replace('_', ' ')}
                  </Badge>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-gray-600 mb-2 block">Check In Signature</Label>
                  <img
                    src={selectedRecord.check_in_signature}
                    alt="Check In Signature"
                    className="border border-gray-300 rounded-lg bg-white"
                  />
                </div>
                {selectedRecord.check_out_signature && (
                  <div>
                    <Label className="text-gray-600 mb-2 block">Check Out Signature</Label>
                    <img
                      src={selectedRecord.check_out_signature}
                      alt="Check Out Signature"
                      className="border border-gray-300 rounded-lg bg-white"
                    />
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function AttendanceFilters({
  filters,
  setFilters,
}: {
  filters: AttendanceFiltersType;
  setFilters: (filters: AttendanceFiltersType) => void;
}) {
  const { isManager } = useAuth();
  const users = usersStorage.getAll().filter((u) => u.role === 'engineer');

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {isManager && (
            <div>
              <Label>Engineer</Label>
              <select
                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md"
                value={filters.engineer_id || ''}
                onChange={(e) => setFilters({ ...filters, engineer_id: e.target.value || undefined })}
              >
                <option value="">All Engineers</option>
                {users.map((user) => (
                  <option key={user.user_id} value={user.user_id}>
                    {user.name}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div>
            <Label>Status</Label>
            <select
              className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md"
              value={filters.status || ''}
              onChange={(e) =>
                setFilters({ ...filters, status: e.target.value as any || undefined })
              }
            >
              <option value="">All Status</option>
              <option value="checked_in">Checked In</option>
              <option value="checked_out">Checked Out</option>
            </select>
          </div>
          <div>
            <Label>From Date</Label>
            <Input
              type="date"
              value={filters.date_from || ''}
              onChange={(e) => setFilters({ ...filters, date_from: e.target.value || undefined })}
            />
          </div>
          <div>
            <Label>To Date</Label>
            <Input
              type="date"
              value={filters.date_to || ''}
              onChange={(e) => setFilters({ ...filters, date_to: e.target.value || undefined })}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

