import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Download,
  Droplets,
  Hand,
  LogOut,
  QrCode,
  Search,
  ShieldCheck,
  Sliders,
  Smartphone,
  UserCheck,
  Wrench,
} from 'lucide-react';
import {
  AccessRole,
  AdminSession,
  BayId,
  CleanAlert,
  HousekeepingStaff,
  StaffStatus,
  ThresholdConfig,
  UsageLogEntry,
  WashroomBay,
} from '../types/smartwash';
import { AdminOtpLoginPanel } from './AdminOtpLoginPanel';
import { HousekeepingPanel } from './HousekeepingPanel';

interface AccessRolesSectionProps {
  bays: WashroomBay[];
  activeBayId: BayId;
  onSelectBay: (id: BayId) => void;
  activeRole: AccessRole;
  onChangeRole: (role: AccessRole) => void;
  adminSession: AdminSession;
  onAdminLogin: (session: AdminSession) => void;
  onAdminLogout: () => void;
  onAdminBindDevice: (bayId: BayId | 'ALL') => void;
  alerts: CleanAlert[];
  logs: UsageLogEntry[];
  staffList: HousekeepingStaff[];
  thresholds: ThresholdConfig;
  onUpdateThresholds: (next: ThresholdConfig) => void;
  onManualTrigger: (bayId: BayId, action: 'FLUSH' | 'SPRAY' | 'MIST' | 'STOP' | 'RESET') => void;
  onChangeStaffStatus: (staffId: string, status: StaffStatus, taskBayId?: BayId) => void;
  onAcknowledgeAlert: (alertId: string, staffName: string) => void;
  onResolveAlertAndClean: (bayId: BayId, staffName: string) => void;
  onStudentReportIssue: (bayId: BayId, reason: string) => void;
  onSimulateWaveDemo: (bayId: BayId) => void;
}

const STAFF_STATUS_TEXT: Record<StaffStatus, { label: string; cls: string }> = {
  AVAILABLE: { label: 'Available', cls: 'text-emerald-700' },
  EN_ROUTE: { label: 'En Route', cls: 'text-amber-700' },
  CLEANING: { label: 'Cleaning Now', cls: 'text-cyan-800' },
  ON_BREAK: { label: 'On Break', cls: 'text-slate-500' },
};

export const AccessRolesSection: React.FC<AccessRolesSectionProps> = ({
  bays,
  activeBayId,
  onSelectBay,
  activeRole,
  onChangeRole,
  adminSession,
  onAdminLogin,
  onAdminLogout,
  onAdminBindDevice,
  alerts,
  logs,
  staffList,
  thresholds,
  onUpdateThresholds,
  onManualTrigger,
  onChangeStaffStatus,
  onAcknowledgeAlert,
  onResolveAlertAndClean,
  onStudentReportIssue,
  onSimulateWaveDemo,
}) => {
  const [logSearch, setLogSearch] = useState('');
  const [logFilter, setLogFilter] = useState<'ALL' | 'Nominal' | 'Alert Raised' | 'Resolved'>('ALL');
  const [qrConfirmMsg, setQrConfirmMsg] = useState<string | null>(null);
  const [bgLogoError, setBgLogoError] = useState(false);

  const activeBay = bays.find((b) => b.id === activeBayId) ?? bays[0];
  const openAlertsCount = alerts.filter((a) => a.status !== 'RESOLVED').length;

  const visibleBays = useMemo(() => {
    if (!adminSession.authenticated || adminSession.boundBayId === 'ALL') {
      return bays;
    }
    return bays.filter((b) => b.id === adminSession.boundBayId);
  }, [adminSession, bays]);

  const filteredLogs = useMemo(() => {
    return logs.filter((entry) => {
      const matchesFilter = logFilter === 'ALL' || entry.outcome === logFilter;
      const q = logSearch.trim().toLowerCase();
      const matchesQuery =
        !q ||
        entry.bayId.toLowerCase().includes(q) ||
        entry.bayName.toLowerCase().includes(q) ||
        entry.trigger.toLowerCase().includes(q) ||
        entry.actionsExecuted.toLowerCase().includes(q);
      return matchesFilter && matchesQuery;
    });
  }, [logs, logFilter, logSearch]);

  const handleDownloadCsv = () => {
    const header = 'ID,Time,BayID,BayName,Trigger,DurationSec,MQ135PeakPPM,WaterUsedML,Actions,Outcome\n';
    const rows = filteredLogs
      .map(
        (l) =>
          `"${l.id}","${l.timestamp}","${l.bayId}","${l.bayName}","${l.trigger}",${l.durationSec},${l.mq135Peak},${l.waterUsedMl},"${l.actionsExecuted}","${l.outcome}"`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `smartwash_mit_mysore_logs.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleStudentIssue = (reason: string) => {
    onStudentReportIssue(activeBay.id, reason);
    setQrConfirmMsg(`Alert sent to ${activeBay.assignedStaff} for ${activeBay.id}.`);
    setTimeout(() => setQrConfirmMsg(null), 4000);
  };

  return (
    <section
      id="access-roles"
      className="relative overflow-hidden py-14 lg:py-18 bg-white border-b border-slate-200"
    >
      {/* MIT Mysore Institutional Crest Background */}
      {!bgLogoError && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
        >
          <img
            src="/assets/aistudio/image_e5b13d24.png"
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setBgLogoError(true)}
            className="w-[420px] sm:w-[540px] lg:w-[620px] aspect-square object-contain opacity-[0.16] select-none"
          />
        </div>
      )}

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="bg-white/85 backdrop-blur-[2px] rounded-xl p-1 -m-1">
            <p className="text-sm font-medium text-cyan-800 mb-2">
              Access &amp; Daily Operations · Role-Based Portals
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Admin OTP Login, Housekeeping Status &amp; User Access
            </h2>
            <p className="mt-2 text-slate-600 max-w-2xl">
              Authenticate into the Admin Panel via mobile number and OTP to open the website
              portal or pair directly with an ESP32 device, monitor live housekeeping staff working
              status, or test student touch-free access.
            </p>
          </div>

          {/* Segmented Role Switcher */}
          <div
            role="tablist"
            aria-label="Access role view selector"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 border border-slate-200 rounded-lg self-start"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeRole === 'FACILITY_ADMIN'}
              onClick={() => onChangeRole('FACILITY_ADMIN')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeRole === 'FACILITY_ADMIN'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Sliders className="w-4 h-4 text-cyan-800" aria-hidden="true" />
              <span>1. Admin Panel (OTP &amp; Device)</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeRole === 'CLEANING_STAFF'}
              onClick={() => onChangeRole('CLEANING_STAFF')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeRole === 'CLEANING_STAFF'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Smartphone className="w-4 h-4 text-cyan-800" aria-hidden="true" />
              <span>2. Housekeeping Staff Panel ({openAlertsCount})</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeRole === 'STUDENT_USER'}
              onClick={() => onChangeRole('STUDENT_USER')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeRole === 'STUDENT_USER'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <UserCheck className="w-4 h-4 text-cyan-800" aria-hidden="true" />
              <span>3. Student / User Access</span>
            </button>
          </div>
        </div>

        {/* ROLE 1: ADMIN PANEL WITH PHONE + OTP AUTHENTICATION */}
        {activeRole === 'FACILITY_ADMIN' && (
          <motion.div
            key="FACILITY_ADMIN"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-8"
          >
            {!adminSession.authenticated ? (
              <AdminOtpLoginPanel bays={bays} onVerifySuccess={onAdminLogin} />
            ) : (
              <>
                {/* Authenticated Admin Session Header */}
                <div className="bg-[#0B1E36] text-white rounded-xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <ShieldCheck className="w-5 h-5 text-cyan-300 shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <p className="font-display text-sm sm:text-base font-bold">
                        Admin Session Verified · {adminSession.phone}
                      </p>
                      <p className="text-xs text-slate-300 mt-0.5">
                        Channel:{' '}
                        <span className="text-white font-medium">
                          {adminSession.accessChannel === 'DEVICE_DIRECT'
                            ? 'Direct ESP32 Device Pairing'
                            : 'Campus Website Admin Console'}
                        </span>{' '}
                        · OTP verified at {adminSession.verifiedAt}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <label htmlFor="admin-device-scope" className="sr-only">
                      Switch bound device scope
                    </label>
                    <select
                      id="admin-device-scope"
                      value={adminSession.boundBayId}
                      onChange={(e) => onAdminBindDevice(e.target.value as BayId | 'ALL')}
                      className="px-3 py-1.5 text-xs font-mono bg-slate-900 border border-slate-700 rounded-lg text-slate-100 cursor-pointer"
                    >
                      <option value="ALL">All Campus Devices (Website Fleet)</option>
                      {bays.map((b) => (
                        <option key={b.id} value={b.id}>
                          Device: {b.id} ({b.espIp})
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={onAdminLogout}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Lock / Sign Out</span>
                    </button>
                  </div>
                </div>

                {/* Multi-Bay Campus Fleet Table */}
                <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
                  <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h3 className="font-display text-base font-semibold text-slate-900">
                        MIT Mysore Connected ESP32 Devices
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Real-time device telemetry &amp; remote relay control
                      </p>
                    </div>
                    <span className="text-xs font-mono text-slate-600">
                      Active Alerts: {openAlertsCount}
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                          <th className="py-3 px-4">Bay / Device IP</th>
                          <th className="py-3 px-4">State</th>
                          <th className="py-3 px-4 text-right">Visits</th>
                          <th className="py-3 px-4 text-right">MQ-135</th>
                          <th className="py-3 px-4 text-right">Moisture</th>
                          <th className="py-3 px-4 text-right">Tank / Mist</th>
                          <th className="py-3 px-4 text-right">Remote Operations</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {visibleBays.map((bay) => {
                          const needsClean =
                            bay.readings.mq135Ppm >= thresholds.odourThresholdPpm ||
                            bay.readings.floorMoisturePct >= thresholds.moistureAlertPct ||
                            bay.visitsSinceClean >= thresholds.visitsBeforeCleanAlert;
                          const isSelected = bay.id === activeBayId;

                          return (
                            <tr
                              key={bay.id}
                              className={`hover:bg-slate-50 transition-colors ${
                                isSelected ? 'bg-cyan-50/40' : ''
                              }`}
                            >
                              <td className="py-3 px-4">
                                <button
                                  type="button"
                                  onClick={() => onSelectBay(bay.id)}
                                  className="text-left cursor-pointer group"
                                >
                                  <p className="font-medium text-slate-900 group-hover:text-cyan-800">
                                    {bay.name}
                                  </p>
                                  <p className="text-xs text-slate-500 font-mono">
                                    {bay.id} · {bay.espIp} · Staff: {bay.assignedStaff}
                                  </p>
                                </button>
                              </td>
                              <td className="py-3 px-4">
                                <span
                                  className={`text-xs font-medium ${
                                    needsClean ? 'text-rose-700' : 'text-emerald-700'
                                  }`}
                                >
                                  {needsClean ? 'Clean Alert' : 'Nominal'}
                                </span>
                                <span className="block font-mono text-[11px] text-slate-500">
                                  {bay.phase}
                                </span>
                              </td>
                              <td className="py-3 px-4 text-right font-mono text-slate-800">
                                {bay.visitsSinceClean}/{thresholds.visitsBeforeCleanAlert}
                              </td>
                              <td
                                className={`py-3 px-4 text-right font-mono ${
                                  bay.readings.mq135Ppm >= thresholds.odourThresholdPpm
                                    ? 'text-amber-700 font-semibold'
                                    : 'text-slate-800'
                                }`}
                              >
                                {bay.readings.mq135Ppm} ppm
                              </td>
                              <td
                                className={`py-3 px-4 text-right font-mono ${
                                  bay.readings.floorMoisturePct >= thresholds.moistureAlertPct
                                    ? 'text-rose-700 font-semibold'
                                    : 'text-slate-800'
                                }`}
                              >
                                {bay.readings.floorMoisturePct}%
                              </td>
                              <td className="py-3 px-4 text-right font-mono text-slate-700">
                                {bay.readings.waterTankPct}% / {bay.readings.fragrancePct}%
                              </td>
                              <td className="py-3 px-4 text-right">
                                <div className="inline-flex items-center justify-end gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => onManualTrigger(bay.id, 'FLUSH')}
                                    className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                                  >
                                    Flush
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => onManualTrigger(bay.id, 'SPRAY')}
                                    className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                                  >
                                    Spray
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => onResolveAlertAndClean(bay.id, bay.assignedStaff)}
                                    className="px-2.5 py-1 text-xs font-medium text-cyan-900 bg-cyan-50 hover:bg-cyan-100 border border-cyan-200 rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                                  >
                                    Mark Cleaned
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Live Housekeeping Working Status Summary inside Admin Panel */}
                <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
                  <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-display text-base font-semibold text-slate-900">
                        Housekeeping Staff Working Status Monitor
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Synced live with the Housekeeping Staff Panel
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onChangeRole('CLEANING_STAFF')}
                      className="px-3 py-1.5 text-xs font-medium text-cyan-900 bg-cyan-50 hover:bg-cyan-100 border border-cyan-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Open Full Staff Panel
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs sm:text-sm">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                          <th className="py-2.5 px-4">Staff Member</th>
                          <th className="py-2.5 px-4">Assigned Zone</th>
                          <th className="py-2.5 px-4">Working Status</th>
                          <th className="py-2.5 px-4 text-right">Tasks Today</th>
                          <th className="py-2.5 px-4 text-right">Avg Response</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {staffList.map((staff) => {
                          const st = STAFF_STATUS_TEXT[staff.status];
                          return (
                            <tr key={staff.id} className="hover:bg-slate-50">
                              <td className="py-2.5 px-4">
                                <p className="font-medium text-slate-900">{staff.name}</p>
                                <p className="font-mono text-[11px] text-slate-500">{staff.phone}</p>
                              </td>
                              <td className="py-2.5 px-4 text-slate-600">
                                {staff.assignedZone}
                                {staff.currentTaskBayId && (
                                  <span className="block font-mono text-[11px] text-cyan-800">
                                    Active bay: {staff.currentTaskBayId}
                                  </span>
                                )}
                              </td>
                              <td className={`py-2.5 px-4 font-semibold ${st.cls}`}>{st.label}</td>
                              <td className="py-2.5 px-4 text-right font-mono text-slate-800">
                                {staff.tasksCompletedToday}
                              </td>
                              <td className="py-2.5 px-4 text-right font-mono text-slate-700">
                                {staff.avgResponseMin} min
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Threshold Configuration + Usage Logs Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Editable ESP32 Thresholds */}
                  <div className="lg:col-span-4 border border-slate-200 rounded-xl p-5 bg-slate-50/60">
                    <h3 className="font-display text-base font-semibold text-slate-900">
                      Automation Thresholds
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5 mb-5">
                      Pushed via Wi-Fi to ESP32 NVS memory across campus bays.
                    </p>

                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between text-xs mb-1">
                          <label htmlFor="thresh-odour" className="font-medium text-slate-700">
                            Odour Mist Trigger (MQ-135)
                          </label>
                          <span className="font-mono text-slate-900">
                            {thresholds.odourThresholdPpm} ppm
                          </span>
                        </div>
                        <input
                          id="thresh-odour"
                          type="range"
                          min={200}
                          max={450}
                          step={10}
                          value={thresholds.odourThresholdPpm}
                          onChange={(e) =>
                            onUpdateThresholds({
                              ...thresholds,
                              odourThresholdPpm: Number(e.target.value),
                            })
                          }
                          className="w-full accent-cyan-800 cursor-pointer"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between text-xs mb-1">
                          <label htmlFor="thresh-visits" className="font-medium text-slate-700">
                            Visits Before &ldquo;Clean Now&rdquo; Alert
                          </label>
                          <span className="font-mono text-slate-900">
                            {thresholds.visitsBeforeCleanAlert} visits
                          </span>
                        </div>
                        <input
                          id="thresh-visits"
                          type="range"
                          min={10}
                          max={50}
                          step={1}
                          value={thresholds.visitsBeforeCleanAlert}
                          onChange={(e) =>
                            onUpdateThresholds({
                              ...thresholds,
                              visitsBeforeCleanAlert: Number(e.target.value),
                            })
                          }
                          className="w-full accent-cyan-800 cursor-pointer"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between text-xs mb-1">
                          <label htmlFor="thresh-moisture" className="font-medium text-slate-700">
                            Wet-Floor Slip Safety Limit
                          </label>
                          <span className="font-mono text-slate-900">
                            {thresholds.moistureAlertPct}%
                          </span>
                        </div>
                        <input
                          id="thresh-moisture"
                          type="range"
                          min={45}
                          max={90}
                          step={1}
                          value={thresholds.moistureAlertPct}
                          onChange={(e) =>
                            onUpdateThresholds({
                              ...thresholds,
                              moistureAlertPct: Number(e.target.value),
                            })
                          }
                          className="w-full accent-cyan-800 cursor-pointer"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3 pt-2">
                        <div>
                          <label
                            htmlFor="flush-sec"
                            className="block text-xs font-medium text-slate-700 mb-1"
                          >
                            Flush Time (s)
                          </label>
                          <input
                            id="flush-sec"
                            type="number"
                            min={2}
                            max={10}
                            value={thresholds.flushDurationSec}
                            onChange={(e) =>
                              onUpdateThresholds({
                                ...thresholds,
                                flushDurationSec: Math.max(2, Math.min(10, Number(e.target.value))),
                              })
                            }
                            className="w-full px-3 py-1.5 font-mono text-sm bg-white border border-slate-300 rounded-lg"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="spray-sec"
                            className="block text-xs font-medium text-slate-700 mb-1"
                          >
                            Floor Spray (s)
                          </label>
                          <input
                            id="spray-sec"
                            type="number"
                            min={1}
                            max={8}
                            value={thresholds.sprayDurationSec}
                            onChange={(e) =>
                              onUpdateThresholds({
                                ...thresholds,
                                sprayDurationSec: Math.max(1, Math.min(8, Number(e.target.value))),
                              })
                            }
                            className="w-full px-3 py-1.5 font-mono text-sm bg-white border border-slate-300 rounded-lg"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Filterable Usage & Actuation Logs */}
                  <div className="lg:col-span-8 border border-slate-200 rounded-xl bg-white overflow-hidden flex flex-col">
                    <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="font-display text-base font-semibold text-slate-900">
                          Usage &amp; Hygiene Audit Log
                        </h3>
                        <p className="text-xs text-slate-500">
                          Every auto-flush, floor rinse, mist burst, and cleaning verification is logged
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <div className="relative">
                          <Search
                            className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2"
                            aria-hidden="true"
                          />
                          <input
                            type="text"
                            value={logSearch}
                            onChange={(e) => setLogSearch(e.target.value)}
                            placeholder="Filter logs..."
                            aria-label="Filter usage logs"
                            className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-cyan-700"
                          />
                        </div>

                        <select
                          aria-label="Filter log outcome"
                          value={logFilter}
                          onChange={(e) =>
                            setLogFilter(
                              e.target.value as 'ALL' | 'Nominal' | 'Alert Raised' | 'Resolved'
                            )
                          }
                          className="px-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700"
                        >
                          <option value="ALL">All Outcomes</option>
                          <option value="Nominal">Nominal</option>
                          <option value="Alert Raised">Alert Raised</option>
                          <option value="Resolved">Resolved</option>
                        </select>

                        <button
                          type="button"
                          onClick={handleDownloadCsv}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Export CSV</span>
                        </button>
                      </div>
                    </div>

                    <div className="overflow-x-auto max-h-[300px]">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 text-slate-600">
                          <tr>
                            <th className="py-2.5 px-4">Time</th>
                            <th className="py-2.5 px-4">Bay</th>
                            <th className="py-2.5 px-4">Trigger</th>
                            <th className="py-2.5 px-4">Actions Executed</th>
                            <th className="py-2.5 px-4 text-right">Water</th>
                            <th className="py-2.5 px-4 text-right">Outcome</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {filteredLogs.length === 0 ? (
                            <tr>
                              <td colSpan={6} className="py-8 text-center text-slate-500">
                                No log entries match your current filter.
                              </td>
                            </tr>
                          ) : (
                            filteredLogs.map((log) => (
                              <tr key={log.id} className="hover:bg-slate-50">
                                <td className="py-2.5 px-4 font-mono text-slate-600 whitespace-nowrap">
                                  {log.timestamp}
                                </td>
                                <td className="py-2.5 px-4 font-mono text-slate-900 whitespace-nowrap">
                                  {log.bayId}
                                </td>
                                <td className="py-2.5 px-4 text-slate-700 whitespace-nowrap">
                                  {log.trigger}
                                </td>
                                <td className="py-2.5 px-4 text-slate-700">{log.actionsExecuted}</td>
                                <td className="py-2.5 px-4 text-right font-mono text-slate-700 whitespace-nowrap">
                                  {log.waterUsedMl} mL
                                </td>
                                <td
                                  className={`py-2.5 px-4 text-right font-medium whitespace-nowrap ${
                                    log.outcome === 'Alert Raised'
                                      ? 'text-rose-700'
                                      : log.outcome === 'Resolved'
                                      ? 'text-cyan-800'
                                      : 'text-emerald-700'
                                  }`}
                                >
                                  {log.outcome}
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        )}

        {/* ROLE 2: HOUSEKEEPING STAFF PANEL */}
        {activeRole === 'CLEANING_STAFF' && (
          <motion.div
            key="CLEANING_STAFF"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          >
            <HousekeepingPanel
              bays={bays}
              activeBayId={activeBayId}
              alerts={alerts}
              staffList={staffList}
              thresholds={thresholds}
              onChangeStaffStatus={onChangeStaffStatus}
              onAcknowledgeAlert={onAcknowledgeAlert}
              onResolveAlertAndClean={onResolveAlertAndClean}
              onTriggerTestAlert={onStudentReportIssue}
            />
          </motion.div>
        )}

        {/* ROLE 3: STUDENT / USER ACCESS */}
        {activeRole === 'STUDENT_USER' && (
          <motion.div
            key="STUDENT_USER"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          >
            <div className="lg:col-span-6 space-y-6">
              <div>
                <h3 className="font-display text-xl font-bold text-slate-900">
                  Zero-App, Touch-Free Student &amp; Faculty Experience
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Students and visitors never need to download an app or log in. Everyday operation
                  is 100% passive and touch-free, backed by physical wall override switches and an
                  optional stall-door QR code for instant issue reporting.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="border border-slate-200 rounded-xl p-4 bg-slate-50">
                  <Hand className="w-5 h-5 text-cyan-800 mb-2" aria-hidden="true" />
                  <h4 className="font-display text-sm font-semibold text-slate-900">
                    1. Touch-Free Presence &amp; Wave
                  </h4>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    PIR &amp; ultrasonic sensors detect entry and trigger flush + floor rinse 3
                    seconds after exit—or wave a hand 10 cm in front of sensor 1 for immediate
                    flush.
                  </p>
                  <button
                    type="button"
                    onClick={() => onSimulateWaveDemo(activeBay.id)}
                    className="mt-3 px-3 py-1.5 text-xs font-semibold text-white bg-cyan-800 hover:bg-cyan-900 rounded-lg transition-colors cursor-pointer"
                  >
                    Test Wave Gesture Now
                  </button>
                </div>

                <div className="border border-slate-200 rounded-xl p-4 bg-slate-50">
                  <Wrench className="w-5 h-5 text-slate-800 mb-2" aria-hidden="true" />
                  <h4 className="font-display text-sm font-semibold text-slate-900">
                    2. Physical Fail-Safe Override
                  </h4>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    A sealed stainless manual button and mechanical bypass valve allow instant
                    manual flushing even during campus power maintenance.
                  </p>
                  <button
                    type="button"
                    onClick={() => onManualTrigger(activeBay.id, 'FLUSH')}
                    className="mt-3 px-3 py-1.5 text-xs font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                  >
                    Press Wall Flush Switch
                  </button>
                </div>
              </div>
            </div>

            {/* Interactive Stall-Door QR Scan Card */}
            <div className="lg:col-span-6 border border-slate-200 rounded-xl p-6 bg-slate-50">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0">
                    <QrCode className="w-7 h-7 text-slate-900" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-cyan-800">
                      Optional Stall Door QR Check-In
                    </p>
                    <h4 className="font-display text-base font-bold text-slate-900">
                      {activeBay.name}
                    </h4>
                  </div>
                </div>
                <span className="font-mono text-xs text-slate-500">
                  Cleaned {activeBay.lastCleanedAgoMin} min ago
                </span>
              </div>

              <div className="grid grid-cols-3 gap-4 py-4 border-b border-slate-200 text-xs">
                <div>
                  <p className="text-slate-500">Air Freshness</p>
                  <p className="font-mono font-semibold text-slate-900 mt-0.5">
                    {activeBay.readings.mq135Ppm < thresholds.odourThresholdPpm
                      ? 'Fresh'
                      : 'Needs Care'}{' '}
                    ({activeBay.readings.mq135Ppm} ppm)
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Floor Status</p>
                  <p className="font-mono font-semibold text-slate-900 mt-0.5">
                    {activeBay.readings.floorMoisturePct < thresholds.moistureAlertPct
                      ? 'Dry'
                      : 'Wet Hazard'}{' '}
                    ({activeBay.readings.floorMoisturePct}%)
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Water Supply</p>
                  <p className="font-mono font-semibold text-slate-900 mt-0.5">
                    {activeBay.readings.waterTankPct}% Ready
                  </p>
                </div>
              </div>

              <div className="pt-4">
                <p className="text-xs font-medium text-slate-700 mb-2.5">
                  One-Tap Student Feedback (Routes directly to Housekeeping Staff Queue):
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleStudentIssue('Student QR Report: Washroom needs cleaning')}
                    className="px-3.5 py-2 text-xs font-medium text-slate-800 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg transition-colors cursor-pointer"
                  >
                    Needs Cleaning
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStudentIssue('Student QR Report: Floor wet / slippery')}
                    className="px-3.5 py-2 text-xs font-medium text-slate-800 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg transition-colors cursor-pointer"
                  >
                    Wet Floor
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStudentIssue('Student QR Report: Fragrance / water low')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-800 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg transition-colors cursor-pointer"
                  >
                    <Droplets className="w-3.5 h-3.5 text-cyan-800" aria-hidden="true" />
                    <span>Low Supply</span>
                  </button>
                </div>

                {qrConfirmMsg && (
                  <p className="mt-3 text-xs font-medium text-cyan-800" role="status">
                    {qrConfirmMsg}
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
};
