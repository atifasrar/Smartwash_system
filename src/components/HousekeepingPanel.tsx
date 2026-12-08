import React, { useState } from 'react';
import { CheckCircle2, Clock, UserCheck } from 'lucide-react';
import {
  BayId,
  CleanAlert,
  HousekeepingStaff,
  StaffStatus,
  ThresholdConfig,
  WashroomBay,
} from '../types/smartwash';

interface HousekeepingPanelProps {
  bays: WashroomBay[];
  activeBayId: BayId;
  alerts: CleanAlert[];
  staffList: HousekeepingStaff[];
  thresholds: ThresholdConfig;
  onChangeStaffStatus: (staffId: string, status: StaffStatus, taskBayId?: BayId) => void;
  onAcknowledgeAlert: (alertId: string, staffName: string) => void;
  onResolveAlertAndClean: (bayId: BayId, staffName: string) => void;
  onTriggerTestAlert: (bayId: BayId, reason: string) => void;
}

const STATUS_LABELS: Record<StaffStatus, { label: string; cls: string }> = {
  AVAILABLE: { label: 'Available · On Duty', cls: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
  EN_ROUTE: { label: 'En Route to Bay', cls: 'text-amber-800 bg-amber-50 border-amber-200' },
  CLEANING: { label: 'Cleaning in Progress', cls: 'text-cyan-900 bg-cyan-50 border-cyan-200' },
  ON_BREAK: { label: 'On Scheduled Break', cls: 'text-slate-600 bg-slate-100 border-slate-200' },
};

export const HousekeepingPanel: React.FC<HousekeepingPanelProps> = ({
  bays,
  activeBayId,
  alerts,
  staffList,
  thresholds,
  onChangeStaffStatus,
  onAcknowledgeAlert,
  onResolveAlertAndClean,
  onTriggerTestAlert,
}) => {
  const [selectedStaffId, setSelectedStaffId] = useState<string>(staffList[0]?.id ?? 'STF-101');
  const activeBay = bays.find((b) => b.id === activeBayId) ?? bays[0];
  const actingStaff = staffList.find((s) => s.id === selectedStaffId) ?? staffList[0];

  const openAlerts = alerts.filter((a) => a.status !== 'RESOLVED');
  const availableCount = staffList.filter((s) => s.status === 'AVAILABLE').length;
  const activeWorkingCount = staffList.filter(
    (s) => s.status === 'CLEANING' || s.status === 'EN_ROUTE'
  ).length;
  const totalTasksDone = staffList.reduce((acc, s) => acc + s.tasksCompletedToday, 0);

  return (
    <div className="space-y-6">
      {/* Top Working-Status Summary Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/70">
          <p className="text-xs text-slate-500">On-Duty Staff</p>
          <p className="font-mono text-2xl font-semibold text-slate-900 mt-1">
            {staffList.filter((s) => s.status !== 'ON_BREAK').length} / {staffList.length}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">Shift B + Relief active</p>
        </div>

        <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/70">
          <p className="text-xs text-slate-500">Actively Cleaning / En Route</p>
          <p className="font-mono text-2xl font-semibold text-cyan-900 mt-1">
            {activeWorkingCount}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">Live bay task execution</p>
        </div>

        <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/70">
          <p className="text-xs text-slate-500">Available for Dispatch</p>
          <p className="font-mono text-2xl font-semibold text-emerald-700 mt-1">
            {availableCount}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">Ready for Clean Now alerts</p>
        </div>

        <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/70">
          <p className="text-xs text-slate-500">Cleanings Verified Today</p>
          <p className="font-mono text-2xl font-semibold text-slate-900 mt-1">
            {totalTasksDone}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">Open alerts: {openAlerts.length}</p>
        </div>
      </div>

      {/* Main Split: Staff Working Status Roster (Left) + Custodian Mobile App (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Housekeeping Staff Working Status Board */}
        <div className="lg:col-span-7 border border-slate-200 rounded-xl bg-white overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Housekeeping Staff Working Status Board
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Live shift status, assigned campus wing, and completed cleaning count
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                onTriggerTestAlert(
                  activeBay.id,
                  `MQ-135 at ${thresholds.odourThresholdPpm + 45} ppm · Custodian dispatch requested`
                )
              }
              className="px-3 py-1.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              Dispatch Alert to {activeBay.id}
            </button>
          </div>

          <div className="divide-y divide-slate-200">
            {staffList.map((staff) => {
              const badge = STATUS_LABELS[staff.status];
              const isSelected = staff.id === actingStaff.id;
              return (
                <div
                  key={staff.id}
                  className={`p-4 sm:px-5 transition-colors ${
                    isSelected ? 'bg-cyan-50/35' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-display text-sm font-bold text-slate-900">
                          {staff.name}
                        </p>
                        <span className="font-mono text-[11px] text-slate-500">
                          {staff.id} · {staff.phone}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5">
                        {staff.assignedZone} · {staff.shift}
                      </p>
                      <p className="text-[11px] font-mono text-slate-500 mt-1">
                        Assigned: {staff.assignedBays.join(', ')}
                        {staff.currentTaskBayId ? ` · Active at ${staff.currentTaskBayId}` : ''}
                      </p>
                    </div>

                    <div className="flex flex-col items-end gap-2">
                      <span
                        className={`inline-block px-2.5 py-1 text-[11px] font-semibold rounded border ${badge.cls}`}
                      >
                        {badge.label}
                      </span>

                      <div className="flex items-center gap-2 text-xs">
                        <label htmlFor={`status-${staff.id}`} className="sr-only">
                          Update status for {staff.name}
                        </label>
                        <select
                          id={`status-${staff.id}`}
                          value={staff.status}
                          onChange={(e) =>
                            onChangeStaffStatus(
                              staff.id,
                              e.target.value as StaffStatus,
                              staff.assignedBays[0]
                            )
                          }
                          className="px-2 py-1 text-xs bg-white border border-slate-300 rounded text-slate-800 cursor-pointer"
                        >
                          <option value="AVAILABLE">Set: Available</option>
                          <option value="EN_ROUTE">Set: En Route</option>
                          <option value="CLEANING">Set: Cleaning</option>
                          <option value="ON_BREAK">Set: On Break</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                    <div className="flex items-center gap-4 font-mono">
                      <span>Completed: {staff.tasksCompletedToday}</span>
                      <span>Avg Response: {staff.avgResponseMin}m</span>
                      <span className="inline-flex items-center gap-1 text-slate-500">
                        <Clock className="w-3 h-3" aria-hidden="true" />
                        {staff.lastUpdated}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedStaffId(staff.id)}
                      className={`text-xs font-medium cursor-pointer ${
                        isSelected
                          ? 'text-cyan-900 font-semibold'
                          : 'text-slate-600 hover:text-cyan-800'
                      }`}
                    >
                      {isSelected ? 'Previewing on Mobile App' : 'Open Custodian Phone'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Realistic Custodian Mobile App */}
        <div className="lg:col-span-5 flex flex-col items-center">
          <div className="w-full max-w-md bg-slate-900 rounded-[28px] p-3 border border-slate-800 shadow-lg">
            <div className="bg-slate-50 rounded-[20px] overflow-hidden min-h-[500px] flex flex-col">
              {/* Mobile App Header */}
              <div className="bg-[#0B1E36] text-white px-4 py-3.5 flex items-center justify-between gap-2">
                <div>
                  <p className="font-display text-sm font-bold">SmartWash Custodian</p>
                  <p className="text-[11px] text-cyan-300">
                    Signed in: {actingStaff.name} ({actingStaff.id})
                  </p>
                </div>
                <span className="font-mono text-xs bg-slate-800 px-2 py-1 rounded shrink-0">
                  {openAlerts.length} Due
                </span>
              </div>

              {/* Staff Working Status Quick Toggle inside Mobile App */}
              <div className="px-4 py-2.5 bg-white border-b border-slate-200 flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                  <UserCheck className="w-3.5 h-3.5 text-cyan-800" aria-hidden="true" />
                  <span>My Status:</span>
                </span>
                <select
                  aria-label="Acting custodian working status"
                  value={actingStaff.status}
                  onChange={(e) =>
                    onChangeStaffStatus(
                      actingStaff.id,
                      e.target.value as StaffStatus,
                      actingStaff.assignedBays[0]
                    )
                  }
                  className="px-2 py-1 text-xs font-medium bg-slate-50 border border-slate-300 rounded text-slate-900"
                >
                  <option value="AVAILABLE">Available</option>
                  <option value="EN_ROUTE">En Route</option>
                  <option value="CLEANING">Cleaning</option>
                  <option value="ON_BREAK">On Break</option>
                </select>
              </div>

              {/* Mobile Alert Feed */}
              <div className="p-4 space-y-3 flex-1 overflow-y-auto max-h-[430px]">
                {openAlerts.length === 0 ? (
                  <div className="bg-white border border-slate-200 rounded-xl p-6 text-center">
                    <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
                    <p className="font-display text-sm font-semibold text-slate-900">
                      All Campus Bays Clean
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      No pending Clean Now alerts. Use &ldquo;Dispatch Alert&rdquo; or trigger an
                      odour/wet-floor spike in the simulator to test.
                    </p>
                  </div>
                ) : (
                  openAlerts.map((alert) => (
                    <div
                      key={alert.id}
                      className="bg-white border border-slate-200 rounded-xl p-4 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-xs font-semibold text-rose-700">
                            Clean Now · {alert.severity} Priority
                          </p>
                          <p className="font-display text-sm font-bold text-slate-900 mt-0.5">
                            {alert.bayName}
                          </p>
                        </div>
                        <span className="font-mono text-[11px] text-slate-500 shrink-0">
                          {alert.createdAt}
                        </span>
                      </div>

                      <p className="text-xs text-slate-600">{alert.reason}</p>

                      {alert.status === 'DISPATCHED' && (
                        <p className="text-xs font-medium text-cyan-800">
                          Accepted by {alert.acknowledgedBy} · En route / Cleaning
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        {alert.status === 'ACTIVE' && (
                          <button
                            type="button"
                            onClick={() => onAcknowledgeAlert(alert.id, actingStaff.name)}
                            className="flex-1 px-3 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                          >
                            Accept (En Route)
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            onChangeStaffStatus(actingStaff.id, 'CLEANING', alert.bayId)
                          }
                          className="px-3 py-2 text-xs font-semibold text-cyan-900 bg-cyan-50 hover:bg-cyan-100 border border-cyan-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                        >
                          Start Cleaning
                        </button>
                        <button
                          type="button"
                          onClick={() => onResolveAlertAndClean(alert.bayId, actingStaff.name)}
                          className="flex-1 px-3 py-2 text-xs font-semibold text-white bg-cyan-800 hover:bg-cyan-900 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                        >
                          Verify Clean
                        </button>
                      </div>
                    </div>
                  ))
                )}

                {/* Bay Status List inside Custodian App */}
                <div className="pt-2">
                  <p className="text-xs font-semibold text-slate-500 mb-2">
                    Quick Bay Verification
                  </p>
                  <div className="space-y-2">
                    {bays.map((b) => (
                      <div
                        key={b.id}
                        className="bg-white border border-slate-200 rounded-lg px-3 py-2 flex items-center justify-between text-xs"
                      >
                        <div>
                          <p className="font-medium text-slate-900">{b.id}</p>
                          <p className="text-[11px] text-slate-500">
                            Cleaned {b.lastCleanedAgoMin}m ago · {b.visitsSinceClean} visits
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onResolveAlertAndClean(b.id, actingStaff.name)}
                          className="px-2.5 py-1 text-[11px] font-medium text-cyan-800 bg-cyan-50 hover:bg-cyan-100 rounded cursor-pointer"
                        >
                          Verify Clean
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
