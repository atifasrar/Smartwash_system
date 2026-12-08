export type BayId = 'MIT-B2-B1' | 'MIT-B2-G1' | 'MIT-CSE-B2' | 'MIT-LIB-G1';

export type CyclePhase =
  | 'IDLE'
  | 'OCCUPIED'
  | 'EXIT_WAIT'
  | 'FLUSHING'
  | 'FLOOR_SPRAY'
  | 'ODOUR_CHECK'
  | 'FRESHENING'
  | 'LOGGING'
  | 'EMERGENCY_STOP';

export type HardwareNodeId = 1 | 2 | 3 | 4 | 5 | 6;

export type AccessRole = 'FACILITY_ADMIN' | 'CLEANING_STAFF' | 'STUDENT_USER';

export type FixtureType = 'URINAL_BAY' | 'STALL_COMMODE';

export interface SensorReadings {
  presenceDetected: boolean;
  distanceCm: number;
  occupancySeconds: number;
  mq135Ppm: number;
  humidityPct: number;
  tempC: number;
  floorMoisturePct: number;
  waterTankPct: number;
  fragrancePct: number;
  solenoidActive: boolean;
  pumpActive: boolean;
  mistActive: boolean;
  wifiRssi: number;
}

export interface ThresholdConfig {
  exitDelaySec: number;
  flushDurationSec: number;
  sprayDurationSec: number;
  odourThresholdPpm: number;
  moistureAlertPct: number;
  visitsBeforeCleanAlert: number;
}

export interface WashroomBay {
  id: BayId;
  name: string;
  block: string;
  genderWing: string;
  fixtureType: FixtureType;
  espIp: string;
  phase: CyclePhase;
  phaseRemainingSec: number;
  visitsSinceClean: number;
  totalVisitsToday: number;
  lastCleanedAgoMin: number;
  assignedStaff: string;
  readings: SensorReadings;
}

export interface UsageLogEntry {
  id: string;
  timestamp: string;
  bayId: BayId;
  bayName: string;
  trigger: 'Auto Exit Cycle' | 'Wave Touch-Free' | 'Odour Threshold' | 'Manual Override' | 'Staff Cleaned';
  durationSec: number;
  mq135Peak: number;
  waterUsedMl: number;
  actionsExecuted: string;
  outcome: 'Nominal' | 'Alert Raised' | 'Resolved';
}

export interface CleanAlert {
  id: string;
  bayId: BayId;
  bayName: string;
  reason: string;
  severity: 'High' | 'Medium';
  createdAt: string;
  status: 'ACTIVE' | 'DISPATCHED' | 'RESOLVED';
  acknowledgedBy?: string;
}

export interface HardwareNodeSpec {
  id: HardwareNodeId;
  name: string;
  component: string;
  layer: '1. Sensing Input' | '2. ESP32 Control' | '3. Actuation Output';
  gpioPin: string;
  voltage: string;
  purpose: string;
  safetyNote: string;
}

export interface BomItem {
  part: string;
  spec: string;
  qty: number;
  unitCostInr: number;
}

export type StaffStatus = 'AVAILABLE' | 'EN_ROUTE' | 'CLEANING' | 'ON_BREAK';

export interface HousekeepingStaff {
  id: string;
  name: string;
  phone: string;
  shift: string;
  assignedZone: string;
  assignedBays: BayId[];
  status: StaffStatus;
  currentTaskBayId?: BayId;
  tasksCompletedToday: number;
  avgResponseMin: number;
  lastUpdated: string;
}

export interface AdminSession {
  authenticated: boolean;
  phone: string;
  accessChannel: 'WEBSITE' | 'DEVICE_DIRECT';
  boundBayId: BayId | 'ALL';
  verifiedAt?: string;
}
