import { randomUUID } from "node:crypto";

export type SimRole = "hacker" | "engineer" | "technician" | "strategist";
export type ScenarioId =
  | "gulf_coast_cascade"
  | "substation_intrusion"
  | "chemical_spill_blackout";

export type EquipmentStatus =
  | "NOMINAL"
  | "WARNING"
  | "FAULTED"
  | "TRIPPED"
  | "ISOLATED"
  | "OFFLINE"
  | "COMPROMISED";

export interface SimAuditEntry {
  id: string;
  elapsedSec: number;
  domain: SimRole | "SYSTEM";
  severity: "INFO" | "WARNING" | "CRITICAL" | "AUDIT";
  equipmentId: string;
  message: string;
}

export interface SimWorkOrder {
  id: string;
  fromDomain: SimRole;
  toDomain: SimRole;
  title: string;
  status: "OPEN" | "IN_PROGRESS" | "VERIFIED" | "REJECTED";
  createdAtSec: number;
  verifiedAtSec?: number;
  detail: string;
}

// --- Electrical Power Control Equipment ---
export interface SwitchgearBreaker {
  id: string;
  label: string;
  bus: "UTILITY_IN" | "MAIN_BUS_A" | "MAIN_BUS_B" | "MICROGRID";
  closed: boolean;
  rackedIn: boolean;
  grounded: boolean;
  faulted: boolean;
  faultCode?: "PHASE_C_GROUND_FAULT" | "DIFFERENTIAL_TRIP" | "OVERCURRENT_TRIP";
  lockoutRemainingSec: number;
  loadMW: number;
  voltageKV: number;
  currentAmps: number;
}

export interface GeneratorUnit {
  id: string;
  label: string;
  running: boolean;
  excited: boolean;
  breakerClosed: boolean;
  frequencyHz: number;
  voltagePu: number;
  phaseAngleDeg: number;
  outputMW: number;
  ratedCapacityMW: number;
  coolantTempC: number;
  fuelHours: number;
  status: EquipmentStatus;
}

export interface PowerSubsystemState {
  busEnergized: boolean;
  busVoltageKV: number;
  busFrequencyHz: number;
  totalLoadMW: number;
  spinningReserveMW: number;
  disconnectorOpen: boolean;
  lotoApplied: boolean;
  meterProvedBefore: boolean;
  meterProvedAfter: boolean;
  phaseReadingsVac: Record<string, number>;
  earthSwitchClosed: boolean;
  loadSheetLocked: boolean;
  breakers: Record<string, SwitchgearBreaker>;
  generator: GeneratorUnit;
  relayEvents: Array<{
    timestampSec: number;
    code: string;
    device: string;
    description: string;
  }>;
}

// --- Water Treatment & Laboratory Equipment ---
export interface ProcessValve {
  id: string;
  label: string;
  open: boolean;
  lockedOut: boolean;
  flowGpm: number;
}

export interface ProcessPump {
  id: string;
  label: string;
  running: boolean;
  powered: boolean;
  targetRpm: number;
  actualRpm: number;
  flowGpm: number;
  dischargePsi: number;
  status: EquipmentStatus;
}

export interface LabSampleRecord {
  sampleId: string;
  source: "RAW_INTAKE" | "CLARIFIER_BASIN" | "CLEARWELL_OUTLET";
  collectedAtSec: number;
  trueConductivityUs: number;
  trueTurbidityNtu: number;
  trueChlorineMgL: number;
  truePh: number;
  analyzed: boolean;
  instrumentCalibratedAtTest: boolean;
  reportedTurbidityNtu?: number;
  reportedChlorineMgL?: number;
  reportedPh?: number;
  qcPassed?: boolean;
  custodySignedBy?: string;
}

export interface WaterSubsystemState {
  powered: boolean;
  basinLevelPct: number;
  trueRawConductivityUs: number;
  reportedRawConductivityUs: number;
  trueTurbidityNtu: number;
  trueChlorineMgL: number;
  truePh: number;
  maxAllowedTurbidityNtu: number;
  chemicalDoseLbs: number;
  chemicalLot: string;
  distributionContaminated: boolean;
  releaseAuthorized: boolean;
  custodyRecord: {
    sampleId: string;
    sealNumber: string;
    logged: boolean;
    loggedAtSec: number | null;
  };
  calibration: {
    condCalibrated: boolean;
    turbCalibrated: boolean;
    phCalibrated: boolean;
    allCalibrated: boolean;
    lastCalibratedSec: number | null;
  };
  valves: Record<string, ProcessValve>;
  pumps: Record<string, ProcessPump>;
  samples: LabSampleRecord[];
  postAssays: {
    turbidityRun: boolean;
    conductivityRun: boolean;
    residualRun: boolean;
  };
}

// --- Incident Command & GIS Operations ---
export interface GisSector {
  id: "NORTH_RIDGE" | "SOUTH_UNDERPASS" | "DOWNTOWN_HOSPITAL" | "COASTAL_WARD";
  name: string;
  floodDepthFt: number;
  roadPassable: boolean;
  powerRestored: boolean;
  waterSafe: boolean;
  evacueesRemaining: number;
  priority: "CRITICAL" | "HIGH" | "MODERATE";
}

export interface RescueUnit {
  id: "UNIT-ALPHA" | "UNIT-BRAVO";
  label: string;
  status: "STAGED" | "EN_ROUTE" | "ON_SCENE" | "RETURNING" | "COMPLETED";
  assignedFacilityId: "DIALYSIS_CLINIC" | "CARE_HOME" | "RESIDENTIAL_ZONE" | null;
  routeId: "NORTH_RIDGE" | "SOUTH_UNDERPASS" | null;
  etaSec: number;
  patientsLoaded: number;
  radioAuthenticated: boolean;
}

export interface CommandSubsystemState {
  floodStageFt: number;
  floodRateFtPerMin: number;
  hospitalSurgeCapacityPct: number;
  hospitalPatientsCount: number;
  shelterCapacityTotal: number;
  shelterOccupancy: number;
  reconciledEvacuees: number;
  targetEvacuees: number;
  dispatchOrder: "medical-first" | "care-first";
  evacuationClosed: boolean;
  sectors: Record<string, GisSector>;
  units: Record<string, RescueUnit>;
}

// --- Cybersecurity / OT Telemetry State ---
export interface CyberSubsystemState {
  telemetrySpoofActive: boolean;
  edgeRelayCompromised: boolean;
  firewallRuleStaged: boolean;
  firewallRuleApplied: boolean;
  repeatersSynchronized: boolean;
  spoofedNodeIds: string[];
  activeAlerts: number;
  livePacketFeed: Array<{
    timestampSec: number;
    srcIp: string;
    targetDevice: string;
    spoofedField: string;
  }>;
}

export interface SimulationState {
  scenarioId: ScenarioId;
  elapsedSec: number;
  maxDurationSec: number;
  paused: boolean;
  riskScore: number;
  windShifted?: boolean;
  cyber: CyberSubsystemState;
  power: PowerSubsystemState;
  water: WaterSubsystemState;
  command: CommandSubsystemState;
  workOrders: SimWorkOrder[];
  auditLog: SimAuditEntry[];
}

export interface SimCommandInput {
  workstation: SimRole;
  targetId: string;
  operation: string;
  params?: Record<string, unknown>;
}

export interface SimCommandResult {
  ok: boolean;
  message: string;
  severity: "INFO" | "WARNING" | "CRITICAL";
}

function appendAudit(
  sim: SimulationState,
  domain: SimRole | "SYSTEM",
  severity: SimAuditEntry["severity"],
  equipmentId: string,
  message: string,
): void {
  sim.auditLog.push({
    id: randomUUID().slice(0, 8),
    elapsedSec: sim.elapsedSec,
    domain,
    severity,
    equipmentId,
    message,
  });
  if (sim.auditLog.length > 60) {
    sim.auditLog = sim.auditLog.slice(-60);
  }
}

function recordSpoofedPacket(
  sim: SimulationState,
  targetDevice: string,
  spoofedField: string,
): void {
  if (!sim.cyber.telemetrySpoofActive) return;
  sim.cyber.livePacketFeed.push({
    timestampSec: sim.elapsedSec,
    srcIp: "198.51.100.24",
    targetDevice,
    spoofedField,
  });
  if (sim.cyber.livePacketFeed.length > 25) {
    sim.cyber.livePacketFeed = sim.cyber.livePacketFeed.slice(-25);
  }
}

export function createInitialSimulationState(
  scenarioId: ScenarioId = "gulf_coast_cascade",
): SimulationState {
  const isIntrusion = scenarioId === "substation_intrusion";
  const isChemSpill = scenarioId === "chemical_spill_blackout";

  const sim: SimulationState = {
    scenarioId,
    elapsedSec: 0,
    maxDurationSec: 1200,
    paused: false,
    riskScore: 0,
    cyber: {
      telemetrySpoofActive: true,
      edgeRelayCompromised: true,
      firewallRuleStaged: false,
      firewallRuleApplied: false,
      repeatersSynchronized: false,
      spoofedNodeIds: ["XV-101-COND", "GAUGE-A-FLOOD", "52-EF1-PHASE"],
      activeAlerts: isIntrusion ? 6 : 4,
      livePacketFeed: [
        {
          timestampSec: 0,
          srcIp: "198.51.100.24",
          targetDevice: "edge-relay-02",
          spoofedField: "analogInput:7 (4.2m replay)",
        },
      ],
    },
    power: {
      busEnergized: false,
      busVoltageKV: 0,
      busFrequencyHz: 0,
      totalLoadMW: 0,
      spinningReserveMW: 0,
      disconnectorOpen: false,
      lotoApplied: false,
      meterProvedBefore: false,
      meterProvedAfter: false,
      phaseReadingsVac: {},
      earthSwitchClosed: false,
      loadSheetLocked: false,
      breakers: {
        "52-EF1": {
          id: "52-EF1",
          label: "Utility Incoming Feeder EF-1",
          bus: "UTILITY_IN",
          closed: true,
          rackedIn: true,
          grounded: false,
          faulted: true,
          faultCode: "PHASE_C_GROUND_FAULT",
          lockoutRemainingSec: 0,
          loadMW: 0,
          voltageKV: 4.1,
          currentAmps: 18,
        },
        "52-BT1": {
          id: "52-BT1",
          label: "Main Bus Tie Breaker",
          bus: "MAIN_BUS_B",
          closed: true,
          rackedIn: true,
          grounded: false,
          faulted: false,
          lockoutRemainingSec: 0,
          loadMW: 0,
          voltageKV: 0.48,
          currentAmps: 12,
        },
        "52-G1": {
          id: "52-G1",
          label: "Backup Turbine Generator Breaker",
          bus: "MICROGRID",
          closed: false,
          rackedIn: true,
          grounded: false,
          faulted: false,
          lockoutRemainingSec: 0,
          loadMW: 0,
          voltageKV: 0,
          currentAmps: 0,
        },
        "52-HOSP": {
          id: "52-HOSP",
          label: "Feeder 1: District Hospital (8 MW)",
          bus: "MAIN_BUS_A",
          closed: false,
          rackedIn: true,
          grounded: false,
          faulted: false,
          lockoutRemainingSec: 0,
          loadMW: 8,
          voltageKV: 0,
          currentAmps: 0,
        },
        "52-WTP": {
          id: "52-WTP",
          label: "Feeder 2: Water Treatment Plant (5 MW)",
          bus: "MAIN_BUS_A",
          closed: false,
          rackedIn: true,
          grounded: false,
          faulted: false,
          lockoutRemainingSec: 0,
          loadMW: 5,
          voltageKV: 0,
          currentAmps: 0,
        },
        "52-COMM": {
          id: "52-COMM",
          label: "Feeder 3: Emergency Radio Backbone (2 MW)",
          bus: "MAIN_BUS_A",
          closed: false,
          rackedIn: true,
          grounded: false,
          faulted: false,
          lockoutRemainingSec: 0,
          loadMW: 2,
          voltageKV: 0,
          currentAmps: 0,
        },
        "52-SH": {
          id: "52-SH",
          label: "Feeder 4: Civic Shelter HVAC (4 MW)",
          bus: "MAIN_BUS_A",
          closed: false,
          rackedIn: true,
          grounded: false,
          faulted: false,
          lockoutRemainingSec: 0,
          loadMW: 4,
          voltageKV: 0,
          currentAmps: 0,
        },
      },
      generator: {
        id: "GEN-1",
        label: "Solar-Saturn 18MW Microgrid Turbine",
        running: false,
        excited: false,
        breakerClosed: false,
        frequencyHz: 0,
        voltagePu: 0,
        phaseAngleDeg: 42,
        outputMW: 0,
        ratedCapacityMW: 18,
        coolantTempC: 34,
        fuelHours: isIntrusion ? 4.5 : 6.0,
        status: "OFFLINE",
      },
      relayEvents: [
        {
          timestampSec: 0,
          code: isIntrusion ? "87T-CYBER" : "51G-TRIP",
          device: "52-EF1",
          description: isIntrusion
            ? "Rogue breaker trip command detected on EF-1; backfeed active across 52-BT1."
            : "Phase-C ground fault detected on utility incoming feeder EF-1; bus tie 52-BT1 backfeeding Bus A.",
        },
      ],
    },
    water: {
      powered: false,
      basinLevelPct: 62,
      trueRawConductivityUs: isChemSpill ? 11400 : 8900,
      reportedRawConductivityUs: 435,
      trueTurbidityNtu: isChemSpill ? 14.5 : 13.0,
      trueChlorineMgL: 0.1,
      truePh: 6.2,
      maxAllowedTurbidityNtu: isChemSpill ? 0.3 : 0.5,
      chemicalDoseLbs: 0,
      chemicalLot: "",
      distributionContaminated: false,
      releaseAuthorized: false,
      custodyRecord: {
        sampleId: "",
        sealNumber: "",
        logged: false,
        loggedAtSec: null,
      },
      calibration: {
        condCalibrated: false,
        turbCalibrated: false,
        phCalibrated: false,
        allCalibrated: false,
        lastCalibratedSec: null,
      },
      valves: {
        "XV-101": {
          id: "XV-101",
          label: "Raw Intake Isolation Valve",
          open: true,
          lockedOut: false,
          flowGpm: 120,
        },
        "XV-202": {
          id: "XV-202",
          label: "Emergency Reservoir Bypass Valve",
          open: false,
          lockedOut: false,
          flowGpm: 0,
        },
        "XV-305": {
          id: "XV-305",
          label: "Municipal Distribution Header",
          open: false,
          lockedOut: true,
          flowGpm: 0,
        },
      },
      pumps: {
        "P-204": {
          id: "P-204",
          label: "Transfer Pump P-204",
          running: false,
          powered: false,
          targetRpm: 0,
          actualRpm: 0,
          flowGpm: 0,
          dischargePsi: 0,
          status: "OFFLINE",
        },
      },
      samples: [],
      postAssays: {
        turbidityRun: false,
        conductivityRun: false,
        residualRun: false,
      },
    },
    command: {
      floodStageFt: 2.8,
      floodRateFtPerMin: isChemSpill ? 0.06 : 0.12,
      hospitalSurgeCapacityPct: 84,
      hospitalPatientsCount: 142,
      shelterCapacityTotal: 120,
      shelterOccupancy: 38,
      reconciledEvacuees: 0,
      targetEvacuees: 49,
      dispatchOrder: "medical-first",
      evacuationClosed: false,
      sectors: {
        NORTH_RIDGE: {
          id: "NORTH_RIDGE",
          name: "North Ridge Road",
          floodDepthFt: 0.6,
          roadPassable: true,
          powerRestored: false,
          waterSafe: false,
          evacueesRemaining: 0,
          priority: "MODERATE",
        },
        SOUTH_UNDERPASS: {
          id: "SOUTH_UNDERPASS",
          name: "South Causeway Underpass",
          floodDepthFt: 4.9,
          roadPassable: false,
          powerRestored: false,
          waterSafe: false,
          evacueesRemaining: 0,
          priority: "MODERATE",
        },
        DOWNTOWN_HOSPITAL: {
          id: "DOWNTOWN_HOSPITAL",
          name: "St. Jude District Hospital & Dialysis",
          floodDepthFt: 1.4,
          roadPassable: true,
          powerRestored: false,
          waterSafe: false,
          evacueesRemaining: 18,
          priority: "CRITICAL",
        },
        COASTAL_WARD: {
          id: "COASTAL_WARD",
          name: "Bayou Oaks Assisted Living",
          floodDepthFt: 2.9,
          roadPassable: true,
          powerRestored: false,
          waterSafe: false,
          evacueesRemaining: 31,
          priority: "HIGH",
        },
      },
      units: {
        "UNIT-ALPHA": {
          id: "UNIT-ALPHA",
          label: "Rescue Team 1 (Alpha)",
          status: "STAGED",
          assignedFacilityId: null,
          routeId: null,
          etaSec: 0,
          patientsLoaded: 0,
          radioAuthenticated: false,
        },
        "UNIT-BRAVO": {
          id: "UNIT-BRAVO",
          label: "Rescue Team 2 (Bravo)",
          status: "STAGED",
          assignedFacilityId: null,
          routeId: null,
          etaSec: 0,
          patientsLoaded: 0,
          radioAuthenticated: false,
        },
      },
    },
    workOrders: [
      {
        id: "WO-101",
        fromDomain: "strategist",
        toDomain: "hacker",
        title: "Verify Flood Gauge & SCADA Telemetry Integrity",
        status: "OPEN",
        createdAtSec: 0,
        detail:
          "Gauge A and Water Intake Conductivity readings conflict with field radar. Confirm replay intrusion.",
      },
      {
        id: "WO-102",
        fromDomain: "strategist",
        toDomain: "engineer",
        title: "Isolate Faulted Utility Feeder & Bring Microgrid Online",
        status: "OPEN",
        createdAtSec: 0,
        detail:
          "District hospital running on finite backup fuel. Establish 15 MW critical microgrid bus.",
      },
      {
        id: "WO-103",
        fromDomain: "strategist",
        toDomain: "technician",
        title: "Isolate Raw Intake, Treat & Certify Potable Water",
        status: "OPEN",
        createdAtSec: 0,
        detail:
          "Confirm intake contamination, switch to reservoir bypass, dose & verify clearwell sample.",
      },
    ],
    auditLog: [],
  };

  const scenarioLabel = isIntrusion
    ? "COORDINATED OT INTRUSION"
    : isChemSpill
      ? "RAIL DERAILMENT & CHEMICAL SPILL"
      : "HURRICANE CASCADE FAILURE";

  appendAudit(
    sim,
    "SYSTEM",
    "CRITICAL",
    "EOC-MAIN",
    `${scenarioLabel} INITIATED: Feeder EF-1 faulted, SCADA telemetry replay active, raw intake contamination detected.`,
  );
  return sim;
}

/**
 * 1 Hz deterministic physics, equipment drift, and cross-subsystem dependency tick.
 */
export function tickSimulation(sim: SimulationState, dtSec = 1): void {
  if (sim.paused || sim.elapsedSec >= sim.maxDurationSec) return;
  sim.elapsedSec += dtSec;

  // 1. Cyber -> Telemetry Spoofing Coupling
  if (sim.cyber.telemetrySpoofActive) {
    sim.water.reportedRawConductivityUs =
      432 + Math.round(Math.sin(sim.elapsedSec * 0.2) * 6);
  } else {
    sim.water.reportedRawConductivityUs = sim.water.trueRawConductivityUs;
  }

  // 2. Power Subsystem Physics & Lockout Cooldowns
  for (const brk of Object.values(sim.power.breakers)) {
    if (brk.lockoutRemainingSec > 0) {
      brk.lockoutRemainingSec = Math.max(0, brk.lockoutRemainingSec - dtSec);
    }
  }

  const gen = sim.power.generator;
  if (gen.running) {
    if (!gen.breakerClosed) {
      // Drift phase angle & slight voltage jitter in substation_intrusion scenario
      gen.phaseAngleDeg = Number(
        (((gen.phaseAngleDeg + 2.5 + 180) % 360) - 180).toFixed(1),
      );
      if (sim.scenarioId === "substation_intrusion" && sim.cyber.telemetrySpoofActive) {
        gen.voltagePu = Number(
          Math.min(1.14, gen.voltagePu + 0.005).toFixed(2),
        );
      }
    } else {
      gen.phaseAngleDeg = 0;
    }
    gen.coolantTempC = Math.min(
      96,
      Number((gen.coolantTempC + (gen.breakerClosed ? 0.12 : 0.04)).toFixed(1)),
    );
  } else {
    gen.coolantTempC = Math.max(32, Number((gen.coolantTempC - 0.1).toFixed(1)));
  }

  const ef1 = sim.power.breakers["52-EF1"];
  const bt1 = sim.power.breakers["52-BT1"];
  const g1 = sim.power.breakers["52-G1"];
  const busPoweredByGen =
    gen.running &&
    gen.excited &&
    g1.closed &&
    !g1.faulted &&
    !ef1.closed &&
    !bt1.closed &&
    !sim.power.earthSwitchClosed;

  if (busPoweredByGen) {
    const feeders = ["52-HOSP", "52-WTP", "52-COMM", "52-SH"];
    let totalDemand = 0;
    for (const fid of feeders) {
      const fb = sim.power.breakers[fid];
      if (fb && fb.closed && !fb.faulted) {
        totalDemand += fb.loadMW;
        fb.voltageKV = 13.8;
        fb.currentAmps = Math.round((fb.loadMW * 1000) / (13.8 * 1.732));
      } else if (fb) {
        fb.voltageKV = 0;
        fb.currentAmps = 0;
      }
    }

    if (totalDemand > gen.ratedCapacityMW) {
      g1.closed = false;
      g1.faulted = true;
      g1.faultCode = "OVERCURRENT_TRIP";
      g1.lockoutRemainingSec = 30;
      gen.breakerClosed = false;
      gen.outputMW = 0;
      sim.power.busEnergized = false;
      sim.power.busVoltageKV = 0;
      sim.power.busFrequencyHz = 0;
      sim.riskScore += 2;
      sim.power.relayEvents.push({
        timestampSec: sim.elapsedSec,
        code: "50/51-OC",
        device: "52-G1",
        description: `Overcurrent trip: connected feeder demand (${totalDemand} MW) exceeded 18.0 MW turbine limit.`,
      });
      appendAudit(
        sim,
        "engineer",
        "CRITICAL",
        "52-G1",
        `OVERCURRENT TRIP (50/51): Connected load ${totalDemand} MW exceeded 18 MW limit! 52-G1 tripped with 30s lockout.`,
      );
    } else {
      sim.power.busEnergized = true;
      sim.power.busVoltageKV = Number((13.8 * gen.voltagePu).toFixed(2));
      sim.power.busFrequencyHz = gen.frequencyHz;
      sim.power.totalLoadMW = totalDemand;
      sim.power.spinningReserveMW = Number(
        (gen.ratedCapacityMW - totalDemand).toFixed(1),
      );
      gen.outputMW = totalDemand;
      gen.status = "NOMINAL";
    }
  } else {
    sim.power.busEnergized = false;
    sim.power.busVoltageKV = 0;
    sim.power.busFrequencyHz = 0;
    sim.power.totalLoadMW = 0;
    sim.power.spinningReserveMW = 0;
    gen.outputMW = 0;
    for (const fid of ["52-HOSP", "52-WTP", "52-COMM", "52-SH"]) {
      sim.power.breakers[fid].voltageKV = 0;
      sim.power.breakers[fid].currentAmps = 0;
    }
  }

  const hospEnergized =
    sim.power.busEnergized && sim.power.breakers["52-HOSP"].closed;
  if (!hospEnergized) {
    const burnMultiplier = sim.riskScore >= 6 ? 2 : 1;
    gen.fuelHours = Math.max(
      0,
      Number((gen.fuelHours - 0.004 * burnMultiplier).toFixed(3)),
    );
  }

  // 3. Power -> Water Plant Coupling
  const wtpEnergized =
    sim.power.busEnergized && sim.power.breakers["52-WTP"].closed;
  sim.water.powered = wtpEnergized;
  const pump = sim.water.pumps["P-204"];
  pump.powered = wtpEnergized;

  if (!wtpEnergized && pump.running) {
    pump.running = false;
    pump.actualRpm = 0;
    pump.flowGpm = 0;
    pump.dischargePsi = 0;
    pump.status = "OFFLINE";
    appendAudit(
      sim,
      "technician",
      "WARNING",
      "P-204",
      "Transfer pump P-204 tripped offline due to loss of 13.8 kV Feeder 2 power.",
    );
  } else if (wtpEnergized && pump.running) {
    pump.actualRpm +=
      Math.sign(pump.targetRpm - pump.actualRpm) *
      Math.min(12, Math.abs(pump.targetRpm - pump.actualRpm));
    pump.flowGpm = Math.round((pump.actualRpm / 100) * 450);
    pump.dischargePsi = Math.round((pump.actualRpm / 100) * 68);
    pump.status = "NOMINAL";

    if (sim.water.valves["XV-101"].open) {
      sim.water.trueTurbidityNtu = Math.min(
        18.0,
        Number((sim.water.trueTurbidityNtu + 0.06).toFixed(2)),
      );
      sim.water.trueChlorineMgL = Math.max(
        0.0,
        Number((sim.water.trueChlorineMgL - 0.02).toFixed(2)),
      );
    } else if (sim.water.valves["XV-202"].open) {
      sim.water.basinLevelPct = Math.min(
        95,
        Number((sim.water.basinLevelPct + 0.15).toFixed(1)),
      );
    }
  }

  // 4. Hydrology, Branching Scenario Hazards & Rescue Unit Movement
  sim.command.floodStageFt = Number(
    (sim.command.floodStageFt + sim.command.floodRateFtPerMin / 60).toFixed(2),
  );
  sim.command.sectors.SOUTH_UNDERPASS.floodDepthFt = Number(
    (sim.command.floodStageFt + 2.1).toFixed(2),
  );
  sim.command.sectors.SOUTH_UNDERPASS.roadPassable =
    sim.command.sectors.SOUTH_UNDERPASS.floodDepthFt < 3.5;

  if (
    sim.scenarioId === "chemical_spill_blackout" &&
    sim.elapsedSec >= 300 &&
    sim.water.valves["XV-101"].open &&
    !sim.windShifted
  ) {
    sim.windShifted = true;
    sim.riskScore += 2;
    appendAudit(
      sim,
      "SYSTEM",
      "CRITICAL",
      "PLUME-MODEL",
      "HAZMAT WIND SHIFT: Uncontained intake plume volatilization triggered shelter-in-place advisory along North Ridge.",
    );
  }

  sim.command.sectors.DOWNTOWN_HOSPITAL.powerRestored = hospEnergized;
  sim.command.sectors.DOWNTOWN_HOSPITAL.waterSafe =
    sim.water.releaseAuthorized && sim.water.valves["XV-305"].open;

  for (const unit of Object.values(sim.command.units)) {
    unit.radioAuthenticated = sim.cyber.repeatersSynchronized;
    if (
      (unit.status === "EN_ROUTE" || unit.status === "RETURNING") &&
      unit.etaSec > 0
    ) {
      unit.etaSec = Math.max(0, unit.etaSec - dtSec);
      if (unit.etaSec === 0) {
        if (unit.status === "EN_ROUTE") {
          unit.status = "ON_SCENE";
          const evacCount =
            unit.assignedFacilityId === "DIALYSIS_CLINIC" ? 18 : 31;
          unit.patientsLoaded = evacCount;
          appendAudit(
            sim,
            "strategist",
            "INFO",
            unit.id,
            `${unit.label} arrived on scene at ${unit.assignedFacilityId}; ${evacCount} evacuees boarded.`,
          );
        } else if (unit.status === "RETURNING") {
          unit.status = "COMPLETED";
          sim.command.shelterOccupancy += unit.patientsLoaded;
          sim.command.reconciledEvacuees += unit.patientsLoaded;
          if (unit.assignedFacilityId === "DIALYSIS_CLINIC") {
            sim.command.sectors.DOWNTOWN_HOSPITAL.evacueesRemaining = 0;
          } else if (unit.assignedFacilityId === "CARE_HOME") {
            sim.command.sectors.COASTAL_WARD.evacueesRemaining = 0;
          }
          appendAudit(
            sim,
            "strategist",
            "INFO",
            unit.id,
            `${unit.label} arrived at North Ridge Shelter; ${unit.patientsLoaded} evacuees logged into custody.`,
          );
          unit.patientsLoaded = 0;
        }
      }
    }
  }
}

/**
 * Stateful equipment operation validator & consequence executor.
 */
export function executeSimOperation(
  sim: SimulationState,
  input: SimCommandInput,
): SimCommandResult {
  const { workstation, targetId, operation, params = {} } = input;

  // =========================================================================
  // HACKER: SYNC SOC WORKFLOW MILESTONES
  // =========================================================================
  if (workstation === "hacker") {
    if (operation === "SYNC_SOC_STATE") {
      if (typeof params.ruleStaged === "boolean") {
        sim.cyber.firewallRuleStaged = params.ruleStaged;
      }
      if (typeof params.relayIsolated === "boolean" && params.relayIsolated) {
        sim.cyber.edgeRelayCompromised = false;
        sim.cyber.telemetrySpoofActive = false;
        sim.cyber.firewallRuleApplied = true;
        sim.cyber.spoofedNodeIds = [];
        sim.cyber.activeAlerts = 0;
      }
      if (
        typeof params.radioConfigured === "boolean" &&
        params.radioConfigured
      ) {
        sim.cyber.repeatersSynchronized = true;
      }
      return { ok: true, severity: "INFO", message: "SOC state synchronized." };
    }
  }

  // =========================================================================
  // ENGINEER: SWITCHGEAR, LOTO, LIVE-DEAD-LIVE DMM, LOAD SHED & GENERATOR SYNC
  // =========================================================================
  if (workstation === "engineer") {
    if (operation === "OPEN_BREAKER" || operation === "CLOSE_BREAKER") {
      const brk = sim.power.breakers[targetId];
      if (!brk) {
        return {
          ok: false,
          severity: "WARNING",
          message: `Unknown breaker ${targetId}.`,
        };
      }
      if (brk.lockoutRemainingSec > 0) {
        return {
          ok: false,
          severity: "CRITICAL",
          message: `INTERLOCK ACTIVE: ${brk.id} relay lockout has ${brk.lockoutRemainingSec}s remaining.`,
        };
      }
      if (
        sim.power.lotoApplied &&
        (brk.id === "52-EF1" || brk.id === "52-BT1")
      ) {
        return {
          ok: false,
          severity: "WARNING",
          message: `LOTO LOCKOUT: Remove personal lock/tag before operating ${brk.id}.`,
        };
      }

      if (operation === "OPEN_BREAKER") {
        if (!brk.closed) {
          return {
            ok: false,
            severity: "INFO",
            message: `${brk.id} is already OPEN.`,
          };
        }
        brk.closed = false;
        if (brk.id === "52-G1") sim.power.generator.breakerClosed = false;
        if (brk.id === "52-EF1" || brk.id === "52-BT1") {
          sim.power.phaseReadingsVac = {};
          sim.power.earthSwitchClosed = false;
          recordSpoofedPacket(sim, brk.id, "breakerState=CLOSED (spoofed)");
        }
        appendAudit(sim, "engineer", "AUDIT", brk.id, `Breaker ${brk.id} opened.`);
        return { ok: true, severity: "INFO", message: `${brk.id} opened.` };
      }

      // CLOSE_BREAKER safety interlocks
      if (brk.closed) {
        return {
          ok: false,
          severity: "INFO",
          message: `${brk.id} is already CLOSED.`,
        };
      }
      if (
        sim.power.earthSwitchClosed &&
        (brk.id === "52-EF1" || brk.id === "52-BT1" || brk.id === "52-G1")
      ) {
        sim.riskScore += 3;
        brk.faulted = true;
        brk.faultCode = "DIFFERENTIAL_TRIP";
        brk.lockoutRemainingSec = 45;
        appendAudit(
          sim,
          "engineer",
          "CRITICAL",
          brk.id,
          `ARC-FLASH / DIFFERENTIAL TRIP: Attempted to close ${brk.id} into closed earth switch ES-EF1!`,
        );
        return {
          ok: false,
          severity: "CRITICAL",
          message: `CRITICAL INTERLOCK TRIP: Cannot close ${brk.id} while Earth Switch ES-EF1 is closed! 45s lockout engaged.`,
        };
      }

      if (brk.id === "52-EF1" && brk.faulted) {
        sim.riskScore += 2;
        brk.lockoutRemainingSec = 30;
        appendAudit(
          sim,
          "engineer",
          "CRITICAL",
          "52-EF1",
          "Closed 52-EF1 into active Phase-C utility fault; 86 lockout relay tripped.",
        );
        return {
          ok: false,
          severity: "CRITICAL",
          message:
            "FAULT TRIP: Utility feeder EF-1 has an active Phase-C ground fault. Keep 52-EF1 open.",
        };
      }

      if (brk.id === "52-G1") {
        const gen = sim.power.generator;
        if (
          sim.power.breakers["52-EF1"].closed ||
          sim.power.breakers["52-BT1"].closed
        ) {
          sim.riskScore += 3;
          brk.faulted = true;
          brk.faultCode = "DIFFERENTIAL_TRIP";
          brk.lockoutRemainingSec = 45;
          appendAudit(
            sim,
            "engineer",
            "CRITICAL",
            "52-G1",
            "OUT-OF-STEP PARALLEL TRIP: Attempted to close 52-G1 while utility/tie breakers were closed!",
          );
          return {
            ok: false,
            severity: "CRITICAL",
            message:
              "CRITICAL TRIP: Utility/tie breakers must be isolated before closing 52-G1.",
          };
        }
        if (!gen.running || !gen.excited) {
          return {
            ok: false,
            severity: "WARNING",
            message:
              "SYNCHRO-CHECK BLOCK: Start and excite GEN-1 before closing 52-G1.",
          };
        }
        const freqOk = Math.abs(gen.frequencyHz - 60.0) <= 0.1;
        const voltOk = gen.voltagePu >= 0.97 && gen.voltagePu <= 1.03;
        const phaseOk = Math.abs(gen.phaseAngleDeg) <= 5;
        if (!freqOk || !voltOk || !phaseOk) {
          sim.riskScore += 2;
          brk.lockoutRemainingSec = 25;
          appendAudit(
            sim,
            "engineer",
            "CRITICAL",
            "52-G1",
            `SYNCHRONISM CHECK FAILED (F=${gen.frequencyHz}Hz, V=${gen.voltagePu}pu, Phase=${gen.phaseAngleDeg}°). 25s lockout engaged.`,
          );
          return {
            ok: false,
            severity: "CRITICAL",
            message: `SYNCHRONISM REJECTED: F=${gen.frequencyHz}Hz (59.9–60.1), V=${gen.voltagePu}pu (0.97–1.03), Phase=${gen.phaseAngleDeg}° (±5°).`,
          };
        }

        brk.closed = true;
        brk.faulted = false;
        gen.breakerClosed = true;
        appendAudit(
          sim,
          "engineer",
          "AUDIT",
          "52-G1",
          "Generator breaker 52-G1 closed in synchronism. Critical microgrid energized.",
        );
        return {
          ok: true,
          severity: "INFO",
          message: "52-G1 CLOSED: Synchronism verified. Microgrid energized.",
        };
      }

      brk.closed = true;
      brk.faulted = false;
      appendAudit(sim, "engineer", "AUDIT", brk.id, `Breaker ${brk.id} closed.`);
      return { ok: true, severity: "INFO", message: `${brk.id} closed.` };
    }

    if (operation === "TOGGLE_DISCONNECTOR") {
      if (sim.power.breakers["52-EF1"].closed) {
        sim.riskScore += 3;
        return {
          ok: false,
          severity: "CRITICAL",
          message:
            "LOAD-BREAK INTERLOCK: Never rack out isolator DS-EF1 while breaker 52-EF1 is closed!",
        };
      }
      if (sim.power.lotoApplied) {
        return {
          ok: false,
          severity: "WARNING",
          message: "LOTO LOCKOUT: Remove lock/tag before operating DS-EF1.",
        };
      }
      sim.power.disconnectorOpen = !sim.power.disconnectorOpen;
      sim.power.phaseReadingsVac = {};
      appendAudit(
        sim,
        "engineer",
        "AUDIT",
        "DS-EF1",
        `Isolator DS-EF1 ${sim.power.disconnectorOpen ? "racked open" : "closed"}.`,
      );
      return {
        ok: true,
        severity: "INFO",
        message: `DS-EF1 ${sim.power.disconnectorOpen ? "OPEN" : "CLOSED"}.`,
      };
    }

    if (operation === "TOGGLE_LOTO") {
      if (
        sim.power.breakers["52-EF1"].closed ||
        sim.power.breakers["52-BT1"].closed ||
        !sim.power.disconnectorOpen
      ) {
        return {
          ok: false,
          severity: "WARNING",
          message:
            "LOTO HOLD: Open 52-EF1, open 52-BT1, and rack out DS-EF1 before applying personal lock and tag.",
        };
      }
      sim.power.lotoApplied = !sim.power.lotoApplied;
      appendAudit(
        sim,
        "engineer",
        "AUDIT",
        "LOTO-EF1",
        sim.power.lotoApplied
          ? "Personal LOTO lock and tag applied to cubicle SG-04."
          : "Personal LOTO lock and tag removed.",
      );
      return {
        ok: true,
        severity: "INFO",
        message: sim.power.lotoApplied ? "LOTO applied." : "LOTO removed.",
      };
    }

    if (operation === "PROVE_METER") {
      const allDead = ["A", "B", "C"].every(
        (p) =>
          sim.power.phaseReadingsVac[p] !== undefined &&
          sim.power.phaseReadingsVac[p] < 10,
      );
      if (!sim.power.meterProvedBefore) {
        sim.power.meterProvedBefore = true;
        appendAudit(
          sim,
          "engineer",
          "AUDIT",
          "DMM-04",
          "DMM-04 proved on 120.0 VAC live proving unit prior to bus test.",
        );
        return {
          ok: true,
          severity: "INFO",
          message: "DMM-04 proved (120.0 VAC). Ready for phase testing.",
        };
      }
      if (allDead && !sim.power.meterProvedAfter) {
        sim.power.meterProvedAfter = true;
        appendAudit(
          sim,
          "engineer",
          "AUDIT",
          "DMM-04",
          "DMM-04 re-proved on 120.0 VAC live unit after zero-energy bus readings.",
        );
        return {
          ok: true,
          severity: "INFO",
          message: "Live-Dead-Live verification complete. Earth switch unlocked.",
        };
      }
      return {
        ok: true,
        severity: "INFO",
        message: "DMM-04 proving check confirmed.",
      };
    }

    if (operation === "MEASURE_PHASE") {
      const phase = String(params.phase ?? "");
      if (!["A", "B", "C"].includes(phase)) {
        return {
          ok: false,
          severity: "WARNING",
          message: "Select Phase A, B, or C terminal.",
        };
      }
      if (!sim.power.meterProvedBefore) {
        return {
          ok: false,
          severity: "WARNING",
          message:
            "LIVE-DEAD-LIVE HOLD: Prove DMM-04 on 120V reference before testing.",
        };
      }
      const isolated =
        !sim.power.breakers["52-EF1"].closed &&
        !sim.power.breakers["52-BT1"].closed &&
        sim.power.disconnectorOpen &&
        sim.power.lotoApplied;
      const volts = isolated
        ? 0.4
        : sim.power.breakers["52-EF1"].closed ||
            sim.power.breakers["52-BT1"].closed
          ? 277.0
          : 26.4;
      sim.power.phaseReadingsVac[phase] = volts;
      appendAudit(
        sim,
        "engineer",
        volts < 10 ? "AUDIT" : "WARNING",
        "DMM-04",
        `Phase ${phase}-to-Earth measured at ${volts.toFixed(1)} VAC.`,
      );
      return {
        ok: true,
        severity: volts < 10 ? "INFO" : "WARNING",
        message: `${phase}-EARTH: ${volts.toFixed(1)} VAC.`,
      };
    }

    if (operation === "TOGGLE_EARTH_SWITCH") {
      const apply = Boolean(params.apply);
      const isolated =
        !sim.power.breakers["52-EF1"].closed &&
        !sim.power.breakers["52-BT1"].closed &&
        sim.power.disconnectorOpen &&
        sim.power.lotoApplied;
      const allDead = ["A", "B", "C"].every(
        (p) =>
          sim.power.phaseReadingsVac[p] !== undefined &&
          sim.power.phaseReadingsVac[p] < 10,
      );
      if (apply && (!isolated || !allDead || !sim.power.meterProvedAfter)) {
        sim.riskScore += 3;
        return {
          ok: false,
          severity: "CRITICAL",
          message:
            "EARTH INTERLOCK BLOCK: Complete isolation, LOTO, 3-phase dead test, and post-test meter proving first.",
        };
      }
      sim.power.earthSwitchClosed = apply;
      appendAudit(
        sim,
        "engineer",
        "AUDIT",
        "ES-EF1",
        apply
          ? "Earth switch ES-EF1 closed; zero-energy switching sheet filed. Load dispatch unlocked."
          : "Earth switch ES-EF1 opened.",
      );
      return {
        ok: true,
        severity: "INFO",
        message: apply
          ? "Earth switch closed. Switching sheet filed."
          : "Earth switch opened.",
      };
    }

    if (operation === "LOCK_LOAD_SHEET") {
      const h = sim.power.breakers["52-HOSP"].closed;
      const w = sim.power.breakers["52-WTP"].closed;
      const r = sim.power.breakers["52-COMM"].closed;
      const s = sim.power.breakers["52-SH"].closed;
      const total = (h ? 8 : 0) + (w ? 5 : 0) + (r ? 2 : 0) + (s ? 4 : 0);
      if (!h || !w || !r || s || total > 15) {
        sim.riskScore += 2;
        return {
          ok: false,
          severity: "CRITICAL",
          message: `LOAD SCHEDULE REJECTED (${total} MW): Arm Hospital (8 MW), Water (5 MW), and Radio (2 MW), and shed Shelter HVAC (4 MW) to preserve 3 MW reserve.`,
        };
      }
      sim.power.loadSheetLocked = true;
      appendAudit(
        sim,
        "engineer",
        "AUDIT",
        "LOAD-BUS",
        "15.0 MW critical load dispatch sheet locked (3.0 MW spinning reserve preserved).",
      );
      return {
        ok: true,
        severity: "INFO",
        message:
          "Load dispatch sheet locked (15 MW critical / 3 MW reserve). Generator panel unlocked.",
      };
    }

    if (operation === "START_GENERATOR") {
      const gen = sim.power.generator;
      if (gen.running) {
        return {
          ok: false,
          severity: "INFO",
          message: "GEN-1 is already running.",
        };
      }
      gen.running = true;
      gen.excited = true;
      gen.frequencyHz = 59.4;
      gen.voltagePu = 0.91;
      gen.phaseAngleDeg = 18;
      gen.status = "WARNING";
      appendAudit(
        sim,
        "engineer",
        "AUDIT",
        "GEN-1",
        "Turbine GEN-1 started and field-excited (59.40 Hz, 0.91 pu). Governor/AVR trim required.",
      );
      return {
        ok: true,
        severity: "INFO",
        message:
          "GEN-1 running (59.40 Hz, 0.91 pu). Trim governor, AVR, and phase before closing 52-G1.",
      };
    }

    if (operation === "TUNE_GENERATOR") {
      const gen = sim.power.generator;
      if (!gen.running) {
        return {
          ok: false,
          severity: "WARNING",
          message: "Start GEN-1 before tuning governor or exciter.",
        };
      }
      if (typeof params.frequencyHz === "number") {
        gen.frequencyHz = Number(
          Math.max(58.0, Math.min(62.0, params.frequencyHz)).toFixed(2),
        );
      }
      if (typeof params.voltagePu === "number") {
        gen.voltagePu = Number(
          Math.max(0.8, Math.min(1.15, params.voltagePu)).toFixed(2),
        );
      }
      if (params.syncPhase === true) {
        gen.phaseAngleDeg = 0;
      }
      return {
        ok: true,
        severity: "INFO",
        message: `GEN-1 tuned: ${gen.frequencyHz.toFixed(2)} Hz, ${gen.voltagePu.toFixed(2)} pu, phase ${gen.phaseAngleDeg.toFixed(1)}°.`,
      };
    }
  }

  // =========================================================================
  // TECHNICIAN: VALVES, PUMPS, CHAIN OF CUSTODY, BENCH CALIBRATION & LAB QC
  // =========================================================================
  if (workstation === "technician") {
    if (operation === "SET_VALVE") {
      const valve = sim.water.valves[targetId];
      if (!valve) {
        return {
          ok: false,
          severity: "WARNING",
          message: `Unknown valve ${targetId}.`,
        };
      }
      const open = Boolean(params.open);

      if (valve.id === "XV-202" && open && sim.water.valves["XV-101"].open) {
        sim.riskScore += 2;
        appendAudit(
          sim,
          "technician",
          "CRITICAL",
          "XV-202",
          "CROSS-CONTAMINATION RISK: Opened bypass XV-202 while raw intake XV-101 is still open!",
        );
        return {
          ok: false,
          severity: "CRITICAL",
          message:
            "PROCESS INTERLOCK: Close raw intake XV-101 before opening reservoir bypass XV-202.",
        };
      }

      if (valve.id === "XV-305" && open && !sim.water.releaseAuthorized) {
        sim.riskScore += 3;
        sim.water.distributionContaminated = true;
        appendAudit(
          sim,
          "technician",
          "CRITICAL",
          "XV-305",
          "UNAUTHORIZED RELEASE: Attempted to open distribution header XV-305 without signed QC lab release!",
        );
        return {
          ok: false,
          severity: "CRITICAL",
          message:
            "CONTAMINATION VIOLATION: Cannot open distribution header XV-305 until QC laboratory release is signed!",
        };
      }

      valve.open = open;
      if (valve.id === "XV-305" && open) valve.lockedOut = false;
      recordSpoofedPacket(
        sim,
        valve.id,
        `valvePosition=${open ? "CLOSED" : "OPEN"} (spoofed)`,
      );
      appendAudit(
        sim,
        "technician",
        "AUDIT",
        valve.id,
        `Valve ${valve.id} set to ${open ? "OPEN" : "CLOSED"}.`,
      );
      return {
        ok: true,
        severity: "INFO",
        message: `${valve.id} is now ${open ? "OPEN" : "CLOSED"}.`,
      };
    }

    if (operation === "LOG_SAMPLE_CUSTODY") {
      const sampleId = String(params.sampleId ?? "").trim();
      const sealNumber = String(params.sealNumber ?? "").trim();
      if (sampleId.length < 4 || sealNumber.length < 4) {
        return {
          ok: false,
          severity: "WARNING",
          message:
            "Enter a valid sample identifier (≥4 chars) and tamper seal number (≥4 chars).",
        };
      }
      sim.water.custodyRecord = {
        sampleId,
        sealNumber,
        logged: true,
        loggedAtSec: sim.elapsedSec,
      };
      appendAudit(
        sim,
        "technician",
        "AUDIT",
        sampleId,
        `Chain of custody logged for ${sampleId} (seal ${sealNumber}).`,
      );
      return {
        ok: true,
        severity: "INFO",
        message: `Custody record ${sampleId} / seal ${sealNumber} logged.`,
      };
    }

    if (operation === "CALIBRATE_BENCH") {
      const condLow = Number(params.condLow);
      const condHigh = Number(params.condHigh);
      const turbZero = Number(params.turbZero);
      const turbSpan = Number(params.turbSpan);
      const ph4 = Number(params.ph4);
      const ph7 = Number(params.ph7);

      const condOk =
        Math.abs(condLow - 1413) <= 15 && Math.abs(condHigh - 12880) <= 100;
      const turbOk =
        Math.abs(turbZero - 0) <= 0.1 && Math.abs(turbSpan - 20) <= 0.5;
      const phOk = Math.abs(ph4 - 4.0) <= 0.05 && Math.abs(ph7 - 7.0) <= 0.05;

      if (!condOk || !turbOk || !phOk) {
        return {
          ok: false,
          severity: "WARNING",
          message:
            "CALIBRATION REJECTED: Standards must match 1413 / 12880 µS/cm, 0.0 / 20.0 NTU, and pH 4.00 / 7.00.",
        };
      }

      sim.water.calibration = {
        condCalibrated: true,
        turbCalibrated: true,
        phCalibrated: true,
        allCalibrated: true,
        lastCalibratedSec: sim.elapsedSec,
      };
      appendAudit(
        sim,
        "technician",
        "AUDIT",
        "LAB-BENCH",
        "2-point calibration locked for COND-02, TURB-01 (WTW Turb 750 IR), and PH-03.",
      );
      return {
        ok: true,
        severity: "INFO",
        message: "All three analytical bench instruments calibrated and locked.",
      };
    }

    if (operation === "COLLECT_AND_ANALYZE_RAW") {
      if (
        !sim.water.custodyRecord.logged ||
        !sim.water.calibration.allCalibrated
      ) {
        return {
          ok: false,
          severity: "WARNING",
          message:
            "LAB HOLD: Complete sample chain-of-custody and 2-point bench calibration first.",
        };
      }
      const existing = sim.water.samples.find((s) => s.source === "RAW_INTAKE");
      if (!existing) {
        sim.water.samples.push({
          sampleId: sim.water.custodyRecord.sampleId || "GC-RW-041",
          source: "RAW_INTAKE",
          collectedAtSec: sim.elapsedSec,
          trueConductivityUs: sim.water.trueRawConductivityUs,
          trueTurbidityNtu: sim.water.trueTurbidityNtu,
          trueChlorineMgL: sim.water.trueChlorineMgL,
          truePh: sim.water.truePh,
          analyzed: true,
          instrumentCalibratedAtTest: true,
          reportedTurbidityNtu: sim.water.trueTurbidityNtu,
          reportedChlorineMgL: sim.water.trueChlorineMgL,
          reportedPh: sim.water.truePh,
          qcPassed: false,
        });
      }
      appendAudit(
        sim,
        "technician",
        "WARNING",
        "GC-RW-041",
        `Raw intake sample analyzed on calibrated bench: ${sim.water.trueRawConductivityUs} µS/cm vs 420 µS/cm baseline! Contamination confirmed.`,
      );
      return {
        ok: true,
        severity: "WARNING",
        message: `Raw intake bench result: ${sim.water.trueRawConductivityUs} µS/cm (baseline 420 µS/cm). Keep XV-101 closed!`,
      };
    }

    if (operation === "SET_PUMP") {
      const pump = sim.water.pumps[targetId];
      if (!pump) {
        return {
          ok: false,
          severity: "WARNING",
          message: `Unknown pump ${targetId}.`,
        };
      }
      if (!sim.water.powered) {
        return {
          ok: false,
          severity: "WARNING",
          message:
            "NO ELECTRICAL POWER: Feeder 2 (52-WTP) is de-energized. Coordinate with Power Systems Engineer.",
        };
      }
      const running = Boolean(params.running);
      const targetFlowIndex =
        typeof params.targetFlowIndex === "number"
          ? Math.max(0, Math.min(100, params.targetFlowIndex))
          : running
            ? 72
            : 0;
      pump.running = running;
      pump.targetRpm = running ? targetFlowIndex : 0;
      if (!running) {
        pump.actualRpm = 0;
        pump.flowGpm = 0;
        pump.dischargePsi = 0;
        pump.status = "OFFLINE";
      }
      return {
        ok: true,
        severity: "INFO",
        message: running
          ? `Pump P-204 target flow index set to ${targetFlowIndex}.`
          : "Pump P-204 stopped.",
      };
    }

    if (operation === "PROVE_BYPASS_FLOW") {
      const pump = sim.water.pumps["P-204"];
      if (!sim.water.powered) {
        return {
          ok: false,
          severity: "WARNING",
          message: "WTP Feeder 52-WTP is not energized.",
        };
      }
      if (
        sim.water.valves["XV-101"].open ||
        !sim.water.valves["XV-202"].open ||
        sim.water.valves["XV-305"].open
      ) {
        return {
          ok: false,
          severity: "WARNING",
          message:
            "VALVE LINEUP ERROR: Require XV-101 CLOSED, XV-202 OPEN, and XV-305 ISOLATED.",
        };
      }
      if (!pump.running || pump.targetRpm < 68 || pump.targetRpm > 76) {
        return {
          ok: false,
          severity: "WARNING",
          message:
            "FLOW OUT OF BAND: Set Transfer Pump P-204 inside the 68–76 operating index band.",
        };
      }
      appendAudit(
        sim,
        "technician",
        "AUDIT",
        "P-204",
        `Alternate reservoir bypass flow verified stable at index ${pump.targetRpm}. Chemical batching unlocked.`,
      );
      return {
        ok: true,
        severity: "INFO",
        message:
          "Bypass lineup and flow stability verified. Chemical disinfection batch unlocked.",
      };
    }

    if (operation === "DOSE_CHEMICAL_BATCH") {
      const lbs = Number(params.lbs);
      const chemical = String(params.chemical ?? "");
      if (!sim.water.powered || sim.water.valves["XV-101"].open) {
        return {
          ok: false,
          severity: "WARNING",
          message:
            "Ensure WTP power is online and raw intake XV-101 is closed before dosing.",
        };
      }
      if (chemical !== "hypochlorite" || Math.abs(lbs - 2085) > 25) {
        sim.riskScore += 2;
        appendAudit(
          sim,
          "technician",
          "CRITICAL",
          "CHEM-SKID-1",
          `BATCH REJECTED: Submitted ${lbs} lb of ${chemical || "unspecified"}. Expected ~2,085 lb of 12% sodium hypochlorite.`,
        );
        return {
          ok: false,
          severity: "CRITICAL",
          message:
            "CHEMICAL WORK ORDER REJECTED: Verify active mass (8.34 × 12.0 × 2.5 = 250.2 lb) divided by 0.12 stock concentration (2,085 lb) and select 12% sodium hypochlorite.",
        };
      }
      sim.water.chemicalDoseLbs = lbs;
      sim.water.chemicalLot = "LOT H-12";
      sim.water.trueChlorineMgL = 1.8;
      sim.water.trueTurbidityNtu =
        sim.scenarioId === "chemical_spill_blackout" ? 0.24 : 0.32;
      sim.water.truePh = 7.2;
      appendAudit(
        sim,
        "technician",
        "AUDIT",
        "CHEM-SKID-1",
        `Dosed ${lbs} lb 12% NaOCl (LOT H-12). Clearwell stabilized at ${sim.water.trueTurbidityNtu} NTU, 1.8 mg/L Cl2.`,
      );
      return {
        ok: true,
        severity: "INFO",
        message:
          "Chemical batch dosed. Run all three post-treatment laboratory assays.",
      };
    }

    if (operation === "RUN_POST_ASSAY") {
      const assay = String(params.assay ?? "");
      if (sim.water.chemicalDoseLbs === 0) {
        return {
          ok: false,
          severity: "WARNING",
          message: "Complete chemical batch dosing before running post-treatment assays.",
        };
      }
      if (assay === "turbidity") sim.water.postAssays.turbidityRun = true;
      else if (assay === "conductivity")
        sim.water.postAssays.conductivityRun = true;
      else if (assay === "residual") sim.water.postAssays.residualRun = true;
      else {
        return {
          ok: false,
          severity: "WARNING",
          message: "Unknown laboratory assay.",
        };
      }
      appendAudit(
        sim,
        "technician",
        "AUDIT",
        "QA-LAB",
        `Post-treatment ${assay.toUpperCase()} assay completed within acceptance band.`,
      );
      return {
        ok: true,
        severity: "INFO",
        message: `${assay.toUpperCase()} assay verified within acceptance band.`,
      };
    }

    if (operation === "SIGN_RELEASE_RECORD") {
      const { turbidityRun, conductivityRun, residualRun } =
        sim.water.postAssays;
      if (!turbidityRun || !conductivityRun || !residualRun) {
        return {
          ok: false,
          severity: "WARNING",
          message:
            "RELEASE HOLD: Complete all three post-treatment bench assays before signing release record.",
        };
      }
      sim.water.releaseAuthorized = true;
      sim.water.valves["XV-305"].lockedOut = false;
      appendAudit(
        sim,
        "technician",
        "AUDIT",
        "QC-RELEASE",
        "Independent QC laboratory release signed. Distribution header XV-305 unlocked.",
      );
      return {
        ok: true,
        severity: "INFO",
        message:
          "QC release authorized. Open distribution valve XV-305 on the P&ID to restore water delivery.",
      };
    }
  }

  // =========================================================================
  // STRATEGIST: GIS ROUTING, RESCUE DISPATCH & MANIFEST ACCOUNTABILITY
  // =========================================================================
  if (workstation === "strategist") {
    if (operation === "SET_DISPATCH_PRIORITY") {
      const order =
        params.order === "care-first" ? "care-first" : "medical-first";
      sim.command.dispatchOrder = order;
      appendAudit(
        sim,
        "strategist",
        "AUDIT",
        "EOC-OPS",
        `Triage dispatch sequence set to ${order.toUpperCase()}.`,
      );
      return {
        ok: true,
        severity: "INFO",
        message: `Dispatch priority updated: ${order}.`,
      };
    }

    if (operation === "ASSIGN_AND_DISPATCH_UNIT") {
      const unit = sim.command.units[targetId];
      if (!unit) {
        return {
          ok: false,
          severity: "WARNING",
          message: `Unknown rescue unit ${targetId}.`,
        };
      }
      if (unit.status !== "STAGED") {
        return {
          ok: false,
          severity: "WARNING",
          message: `${unit.label} is currently ${unit.status} and cannot be reassigned.`,
        };
      }

      const facilityId = String(params.facilityId ?? "");
      const routeId = String(params.routeId ?? "");

      if (sim.cyber.telemetrySpoofActive) {
        sim.riskScore += 1;
        appendAudit(
          sim,
          "strategist",
          "WARNING",
          unit.id,
          "Dispatched unit prior to SOC telemetry verification; flood depth confidence degraded.",
        );
      }

      if (routeId === "SOUTH_UNDERPASS") {
        sim.riskScore += 3;
        appendAudit(
          sim,
          "strategist",
          "CRITICAL",
          unit.id,
          `ROUTE HAZARD: ${unit.label} blocked by ${sim.command.sectors.SOUTH_UNDERPASS.floodDepthFt} ft floodwater at South Causeway Underpass!`,
        );
        return {
          ok: false,
          severity: "CRITICAL",
          message:
            "ROUTE IMPASSABLE: South Underpass is flooded. Reroute via North Ridge Road.",
        };
      }

      if (facilityId === "RESIDENTIAL_ZONE") {
        sim.riskScore += 2;
        appendAudit(
          sim,
          "strategist",
          "WARNING",
          unit.id,
          `TRIAGE ERROR: Assigned ${unit.label} to general residential zone while critical medical/care facilities remain stranded.`,
        );
        return {
          ok: false,
          severity: "WARNING",
          message:
            "TRIAGE HOLD: High-water units are restricted to critical medical (Dialysis) and non-ambulatory (Care Home) evacuations.",
        };
      }

      const alreadyAssigned = Object.values(sim.command.units).some(
        (u) => u.id !== unit.id && u.assignedFacilityId === facilityId,
      );
      if (alreadyAssigned) {
        return {
          ok: false,
          severity: "WARNING",
          message: `Another rescue unit is already assigned to ${facilityId}.`,
        };
      }

      unit.assignedFacilityId = facilityId as RescueUnit["assignedFacilityId"];
      unit.routeId = "NORTH_RIDGE";
      unit.status = "EN_ROUTE";
      unit.etaSec = 10;
      appendAudit(
        sim,
        "strategist",
        "AUDIT",
        unit.id,
        `${unit.label} dispatched to ${facilityId} via North Ridge Road (ETA 10s).`,
      );
      return {
        ok: true,
        severity: "INFO",
        message: `${unit.label} en route to ${facilityId} via North Ridge Road.`,
      };
    }

    if (operation === "ORDER_SHELTER_RETURN") {
      const unit = sim.command.units[targetId];
      if (!unit || unit.status !== "ON_SCENE") {
        return {
          ok: false,
          severity: "WARNING",
          message: `${targetId} is not on scene with boarded evacuees.`,
        };
      }
      unit.status = "RETURNING";
      unit.etaSec = 10;
      appendAudit(
        sim,
        "strategist",
        "AUDIT",
        unit.id,
        `${unit.label} returning to North Ridge Shelter with ${unit.patientsLoaded} evacuees.`,
      );
      return {
        ok: true,
        severity: "INFO",
        message: `${unit.label} en route to Ridge Shelter (${unit.patientsLoaded} aboard).`,
      };
    }

    if (operation === "RECONCILE_EVACUATION") {
      const med = Number(params.medicalCount);
      const care = Number(params.careCount);
      const shelter = Number(params.shelterCount);

      if (!sim.cyber.repeatersSynchronized) {
        return {
          ok: false,
          severity: "WARNING",
          message:
            "COMMS HOLD: Encrypted radio backbone is offline. Coordinate with Cybersecurity Analyst to restore repeaters R1/R2.",
        };
      }
      if (sim.command.reconciledEvacuees < 49) {
        return {
          ok: false,
          severity: "WARNING",
          message: `EVACUATION INCOMPLETE: Only ${sim.command.reconciledEvacuees}/49 evacuees have arrived at North Ridge Shelter.`,
        };
      }
      if (med !== 18 || care !== 31 || shelter !== 49) {
        sim.riskScore += 2;
        appendAudit(
          sim,
          "strategist",
          "CRITICAL",
          "EOC-MANIFEST",
          `Manifest mismatch submitted (MED=${med}, CARE=${care}, SHELTER=${shelter}). Expected 18 / 31 / 49.`,
        );
        return {
          ok: false,
          severity: "CRITICAL",
          message:
            "MANIFEST DISCREPANCY: Submitted counts do not reconcile with shelter receiving logs (18 Dialysis + 31 Care Home = 49).",
        };
      }

      sim.command.evacuationClosed = true;
      appendAudit(
        sim,
        "strategist",
        "AUDIT",
        "EOC-OPS",
        "Evacuation manifests reconciled (49/49) over authenticated AES-256 radio net. Incident evacuation closed.",
      );
      return {
        ok: true,
        severity: "INFO",
        message:
          "EVACUATION ACCOUNTABILITY VERIFIED: 49/49 evacuees reconciled at Ridge Shelter.",
      };
    }
  }

  return {
    ok: false,
    severity: "WARNING",
    message: `Unsupported operation ${operation} on ${targetId}.`,
  };
}

/**
 * Keeps legacy MissionSnapshot.crisis synchronized with SimulationState
 * so existing HUD indicators and SOC workflows remain seamless.
 */
export function syncCrisisFromSimulation(
  crisis: Record<string, any>,
  sim: SimulationState,
): void {
  crisis.floodLevel = Number((sim.command.floodStageFt * 0.3048).toFixed(2));
  crisis.hospitalFuelHours = Number(sim.power.generator.fuelHours.toFixed(2));
  crisis.risk = sim.riskScore;

  if (sim.power.busEnergized && sim.power.breakers["52-HOSP"]?.closed) {
    crisis.gridStatus = "stable";
    crisis.hospitalPowered = true;
  } else if (sim.power.earthSwitchClosed) {
    crisis.gridStatus = "isolated";
    crisis.hospitalPowered = false;
  }
  if (sim.power.loadSheetLocked) {
    crisis.loadPlan = "critical_services";
  }

  if (sim.water.releaseAuthorized && sim.water.valves["XV-305"]?.open) {
    crisis.waterStatus = "safe";
    crisis.waterTested = true;
  } else if (sim.water.chemicalDoseLbs > 0) {
    crisis.waterStatus = "treated";
    crisis.treatmentApplied = true;
  } else if (
    sim.water.valves["XV-202"]?.open &&
    !sim.water.valves["XV-101"]?.open
  ) {
    crisis.waterStatus = "bypass_active";
    crisis.bypassActive = true;
  } else if (!sim.water.valves["XV-101"]?.open) {
    crisis.waterStatus = "intake_isolated";
    crisis.intakeInspected = true;
  }

  if (sim.cyber.repeatersSynchronized) {
    crisis.commsStatus = "restored";
    crisis.intrusionContained = true;
    crisis.telemetryVerified = true;
  } else if (!sim.cyber.telemetrySpoofActive) {
    crisis.commsStatus = "contained";
    crisis.intrusionContained = true;
    crisis.telemetryVerified = true;
  }

  const anyEnRouteOrDone = Object.values(sim.command.units).some(
    (u) => u.status !== "STAGED",
  );
  if (sim.command.evacuationClosed) {
    crisis.evacuationStatus = "complete";
    crisis.boatsDeployed = true;
  } else if (anyEnRouteOrDone) {
    crisis.evacuationStatus = "north_route";
    crisis.boatsDeployed = true;
  }
}
