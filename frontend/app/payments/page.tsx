"use client";

import React, { useState, useEffect } from 'react';
import { ProtectedRoute } from '@/components/protected-route';
import { DashboardLayout } from '@/components/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  paymentsStorage,
  projectsStorage,
  workHoursStorage,
} from '@/lib/storage';
import { PaymentRecord, Project } from '@/lib/types';
import {
  calculateAmountDue,
  calculateBudgetVariance,
  calculateTotalHoursForProject,
  getPaymentStatusColor,
  exportToCSV,
  formatDate,
} from '@/lib/helpers';
import { toast } from 'sonner';
import { DollarSign, Download, TrendingUp, TrendingDown, AlertCircle } from 'lucide-react';

export default function PaymentsPage() {
  return (
    <ProtectedRoute requireManager>
      <DashboardLayout>
        <PaymentsContent />
      </DashboardLayout>
    </ProtectedRoute>
  );
}

function PaymentsContent() {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [summaryStats, setSummaryStats] = useState({
    totalBudget: 0,
    totalDue: 0,
    totalVariance: 0,
    overBudgetCount: 0,
  });

  useEffect(() => {
    loadPayments();
  }, []);

  const loadPayments = () => {
    const allPayments = paymentsStorage.getAll();
    const allProjects = projectsStorage.getAll();
    const allWorkHours = workHoursStorage.getAll();

    // Enrich payments with calculated data
    const enrichedPayments = allPayments.map((payment) => {
      const project = allProjects.find((p) => p.project_id === payment.project_id);
      const totalHours = calculateTotalHoursForProject(payment.project_id, allWorkHours);
      const amountDue = calculateAmountDue(totalHours, payment.hourly_rate);
      const variance = calculateBudgetVariance(payment.budget_amount, amountDue);

      return {
        ...payment,
        project_name: project?.name || 'Unknown',
        total_hours_logged: totalHours,
        amount_due: amountDue,
        variance: variance,
      };
    });

    // Sort by variance (most over budget first)
    enrichedPayments.sort((a, b) => a.variance - b.variance);

    setPayments(enrichedPayments);
    calculateSummary(enrichedPayments);
  };

  const calculateSummary = (payments: PaymentRecord[]) => {
    const totalBudget = payments.reduce((sum, p) => sum + p.budget_amount, 0);
    const totalDue = payments.reduce((sum, p) => sum + (p.amount_due || 0), 0);
    const totalVariance = payments.reduce((sum, p) => sum + (p.variance || 0), 0);
    const overBudgetCount = payments.filter((p) => (p.variance || 0) < 0).length;

    setSummaryStats({
      totalBudget: Math.round(totalBudget * 100) / 100,
      totalDue: Math.round(totalDue * 100) / 100,
      totalVariance: Math.round(totalVariance * 100) / 100,
      overBudgetCount,
    });
  };

  const handleUpdateStatus = (paymentId: string, newStatus: string) => {
    // Note: Payment records are immutable, but we can update the status field
    // In a real system, this might create a new payment record instead
    const payment = payments.find((p) => p.payment_id === paymentId);
    if (!payment) return;

    // For demo purposes, we'll just show a message about immutability
    toast.info('Payment records are immutable for audit compliance. Status updates would typically create a new audit record.');
  };

  const handleExport = () => {
    const exportData = payments.map((p) => ({
      Project: p.project_name,
      Budget: p.budget_amount,
      'Hourly Rate': p.hourly_rate,
      'Hours Logged': p.total_hours_logged,
      'Amount Due': p.amount_due,
      Variance: p.variance,
      Status: p.payment_status,
    }));

    exportToCSV(exportData, 'payments');
    toast.success('Payments exported');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Payment Tracking</h1>
          <p className="text-gray-600 mt-1">Monitor project budgets and costs</p>
        </div>
        <Button variant="outline" onClick={handleExport}>
          <Download className="w-4 h-4 mr-2" />
          Export
        </Button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Budget</p>
                <p className="text-2xl font-bold text-gray-900">${summaryStats.totalBudget}</p>
              </div>
              <div className="bg-blue-100 p-3 rounded-xl">
                <DollarSign className="w-6 h-6 text-blue-700" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Due</p>
                <p className="text-2xl font-bold text-gray-900">${summaryStats.totalDue}</p>
              </div>
              <div className="bg-purple-100 p-3 rounded-xl">
                <DollarSign className="w-6 h-6 text-purple-700" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Variance</p>
                <p
                  className={`text-2xl font-bold ${
                    summaryStats.totalVariance >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}
                >
                  ${Math.abs(summaryStats.totalVariance)}
                </p>
              </div>
              <div
                className={`p-3 rounded-xl ${
                  summaryStats.totalVariance >= 0 ? 'bg-green-100' : 'bg-red-100'
                }`}
              >
                {summaryStats.totalVariance >= 0 ? (
                  <TrendingDown className="w-6 h-6 text-green-700" />
                ) : (
                  <TrendingUp className="w-6 h-6 text-red-700" />
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Over Budget</p>
                <p className="text-2xl font-bold text-gray-900">{summaryStats.overBudgetCount}</p>
              </div>
              <div className="bg-orange-100 p-3 rounded-xl">
                <AlertCircle className="w-6 h-6 text-orange-700" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Alert Box for Immutability */}
      <Card className="border-l-4 border-l-yellow-500">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
            <div>
              <p className="font-medium text-gray-900">Payment Records are Immutable</p>
              <p className="text-sm text-gray-600 mt-1">
                For audit compliance, payment records cannot be edited or deleted once created. Any
                adjustments would require creating new payment records with proper audit trails.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payments Table */}
      <Card>
        <CardHeader>
          <CardTitle>Project Payment Details</CardTitle>
        </CardHeader>
        <CardContent>
          {payments.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Project</TableHead>
                  <TableHead className="text-right">Budget</TableHead>
                  <TableHead className="text-right">Hours Logged</TableHead>
                  <TableHead className="text-right">Amount Due</TableHead>
                  <TableHead className="text-right">Variance</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">% of Budget</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.map((payment) => {
                  const percentOfBudget =
                    payment.budget_amount > 0
                      ? Math.round(((payment.amount_due || 0) / payment.budget_amount) * 100)
                      : 0;
                  const isOverBudget = (payment.variance || 0) < 0;

                  return (
                    <TableRow key={payment.payment_id} className={isOverBudget ? 'bg-red-50' : ''}>
                      <TableCell className="font-medium">{payment.project_name}</TableCell>
                      <TableCell className="text-right">${payment.budget_amount}</TableCell>
                      <TableCell className="text-right">
                        {payment.total_hours_logged}h @ ${payment.hourly_rate}/h
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        ${payment.amount_due}
                      </TableCell>
                      <TableCell className="text-right">
                        <span
                          className={`font-medium ${
                            (payment.variance || 0) >= 0 ? 'text-green-600' : 'text-red-600'
                          }`}
                        >
                          {(payment.variance || 0) >= 0 ? '+' : ''}$
                          {payment.variance}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge className={getPaymentStatusColor(payment.payment_status)}>
                          {payment.payment_status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge
                          variant={percentOfBudget > 100 ? 'destructive' : 'secondary'}
                          className={percentOfBudget > 100 ? '' : ''}
                        >
                          {percentOfBudget}%
                        </Badge>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-12">
              <DollarSign className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-600">No payment records found</p>
              <p className="text-sm text-gray-500 mt-2">
                Payment records are created automatically when projects are created
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
