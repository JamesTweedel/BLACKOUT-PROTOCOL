import { useState, type ReactNode } from 'react';
import {
  Activity,
  CheckCircle2,
  Droplets,
  FlaskConical,
  Gauge,
  Lock,
  MapPinned,
  Network,
  Power,
  Radio,
  Route,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Terminal,
  Waves,
  Zap,
} from 'lucide-react';

export type RoleId = 'hacker' | 'engineer' | 'strategist' | 'technician';

export type WorkstationProps = {
  crisis: any;
  simulation: any;
  disabled: boolean;
  onSimCommand?: (
    workstation: RoleId,
    targetId: string,
    operation: string,
    params?: Record<string, unknown>,
  ) => void;
};

function PanelHead({ icon, name, sub }: { icon: ReactNode; name: string; sub: string }) {
  return (
    <header className="ws-panel-head">
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ color: '#00cfe8', display: 'grid', placeItems: 'center' }}>{icon}</span>
        <div>
          <div style={{ fontWeight: 800, fontSize: '0.96rem', letterSpacing: '0.06em' }}>{name}</div>
          <div style={{ fontSize: '0.7rem', letterSpacing: '0.14em', color: '#6f8696' }}>{sub}</div>
        </div>
      </div>
    </header>
  );
}

function Readout({
  label,
  value,
  status,
}: {
  label: string;
  value: string;
  status: 'good' | 'warn' | 'bad';
}) {
  const color = status === 'good' ? '#34d399' : status === 'warn' ? '#fbbf24' : '#f87171';
  return (
    <div className="ws-readout">
      <span>{label}</span>
      <strong style={{ color }}>{value}</strong>
    </div>
  );
}

// ============================================================================
// 1. CYBERSECURITY ANALYST (HACKER) WORKSTATION
// ============================================================================
export function HackerWorkstation({
  crisis,
  simulation,
  disabled,
  onSimCommand,
}: WorkstationProps) {
  const [srcIp, setSrcIp] = useState('198.51.100.24');
  const [proto, setProto] = useState('udp');
  const [port, setPort] = useState('47808');
  const [targetRelay, setTargetRelay] = useState('edge-relay-02');
  const [r1Channel, setR1Channel] = useState('7');
  const [r2Channel, setR2Channel] = useState('3');
  const [cipher, setCipher] = useState('AES-256');
  const [psk, setPsk] = useState('');

  const cyber = simulation?.cyber;
  const cmd = (targetId: string, operation: string, params?: Record<string, unknown>) => {
    onSimCommand?.('hacker', targetId, operation, params);
  };

  if (!cyber) {
    return (
      <section className="ws-card">
        <PanelHead icon={<Terminal size={19} />} name="OT SECURITY OPERATIONS CENTER" sub="HACKER · INITIALIZING TELEMETRY" />
        <p className="ws-note">Awaiting server simulation state snapshot...</p>
      </section>
    );
  }

  if (crisis?.commsStatus === 'restored' && cyber.repeatersSynchronized) {
    return (
      <section className="ws-card ws-hacker">
        <PanelHead icon={<ShieldCheck size={19} />} name="OT SOC // SCADA INTEGRITY & CRYPTO BACKBONE" sub="CYBERSECURITY ANALYST · NOMINAL" />
        <div className="ws-complete">
          OT NETWORK & DISPATCH CRYPTO SECURED — Replay injection from 198.51.100.24 dropped on edge-relay-02; Repeaters R1 & R2 synchronized on Channel 7 (AES-256 / INCIDENT-26).
        </div>
      </section>
    );
  }

  const ruleValid =
    srcIp.trim() === '198.51.100.24' &&
    proto.trim().toLowerCase() === 'udp' &&
    port.trim() === '47808';

  const radioValid =
    r1Channel === '7' &&
    r2Channel === '7' &&
    cipher === 'AES-256' &&
    psk.trim().toUpperCase() === 'INCIDENT-26';

  return (
    <section className="ws-card ws-hacker">
      <PanelHead
        icon={<Network size={19} />}
        name="OT SOC // SCADA PACKET FORENSICS & CRYPTO BACKBONE"
        sub="CYBERSECURITY ANALYST · BACnet/SCADA REPLAY CONTAINMENT & REPEATER KEYING"
      />

      <div className="ws-status-strip">
        <Readout
          label="SCADA TELEMETRY"
          value={cyber.telemetrySpoofActive ? 'REPLAY SPOOF ACTIVE' : 'AUTHENTICATED'}
          status={cyber.telemetrySpoofActive ? 'bad' : 'good'}
        />
        <Readout
          label="EDGE-RELAY-02"
          value={cyber.edgeRelayCompromised ? 'COMPROMISED' : 'QUARANTINED'}
          status={cyber.edgeRelayCompromised ? 'bad' : 'good'}
        />
        <Readout
          label="FIREWALL IOC"
          value={cyber.firewallRuleApplied ? 'ENFORCED' : cyber.firewallRuleStaged ? 'STAGED' : 'UNCONFIGURED'}
          status={cyber.firewallRuleApplied ? 'good' : cyber.firewallRuleStaged ? 'warn' : 'bad'}
        />
        <Readout
          label="DISPATCH REPEATERS"
          value={cyber.repeatersSynchronized ? 'CH-7 AES-256 SYNC' : 'DESYNCHRONIZED'}
          status={cyber.repeatersSynchronized ? 'good' : 'bad'}
        />
      </div>

      {/* STEP 01: LIVE PACKET CAPTURE & IOC RULE STAGING */}
      <div className="ws-subhead">01 / SCADA PACKET CAPTURE & FIREWALL IOC RULE STAGING</div>
      <div className="ws-event-feed" style={{ maxHeight: 130 }}>
        {(cyber.livePacketFeed ?? []).slice(-5).map((pkt: any, idx: number) => (
          <div key={idx} className="ws-event-item level-critical">
            <span className="ws-event-time">T+{pkt.timestampSec}s · SRC {pkt.srcIp} → {pkt.targetDevice} (UDP/47808)</span>
            <span className="ws-event-msg">PAYLOAD ANOMALY: {pkt.spoofedField}</span>
          </div>
        ))}
      </div>

      <div className="ws-lab-controls three">
        <label>
          Malicious Source CIDR / IP
          <input
            type="text"
            value={srcIp}
            onChange={(e) => setSrcIp(e.target.value)}
            placeholder="e.g. 198.51.100.24"
            disabled={disabled || cyber.firewallRuleApplied}
          />
        </label>
        <label>
          Transport Protocol
          <select
            value={proto}
            onChange={(e) => setProto(e.target.value)}
            disabled={disabled || cyber.firewallRuleApplied}
          >
            <option value="tcp">TCP</option>
            <option value="udp">UDP (BACnet/IP)</option>
            <option value="icmp">ICMP</option>
          </select>
        </label>
        <label>
          Destination Port
          <input
            type="text"
            value={port}
            onChange={(e) => setPort(e.target.value)}
            placeholder="47808"
            disabled={disabled || cyber.firewallRuleApplied}
          />
        </label>
      </div>

      <button
        type="button"
        className="ws-secondary-action"
        disabled={disabled || !ruleValid || cyber.firewallRuleStaged || cyber.firewallRuleApplied}
        onClick={() => cmd('FW-OT-01', 'SYNC_SOC_STATE', { ruleStaged: true })}
      >
        <ShieldAlert size={14} />
        {cyber.firewallRuleStaged || cyber.firewallRuleApplied
          ? 'IOC DROP RULE STAGED (198.51.100.24 UDP/47808)'
          : 'STAGE SCOPED FIREWALL DROP RULE'}
      </button>

      {/* STEP 02: RELAY CONTAINMENT */}
      <div className="ws-subhead">02 / EDGE RELAY QUARANTINE & TELEMETRY RESTORATION</div>
      <div className="ws-operation-step">
        <p style={{ margin: 0, fontSize: '0.82rem', color: '#9cb0bc' }}>
          Spoofed nodes: <strong>{(cyber.spoofedNodeIds ?? []).join(', ') || 'NONE (CLEAN)'}</strong>. Apply the staged ACL to isolate the rogue replay injector while preserving SSH management.
        </p>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <select
            value={targetRelay}
            onChange={(e) => setTargetRelay(e.target.value)}
            disabled={disabled || !cyber.edgeRelayCompromised}
          >
            <option value="edge-relay-01">edge-relay-01 (Core SCADA)</option>
            <option value="edge-relay-02">edge-relay-02 (Perimeter Telemetry)</option>
            <option value="edge-relay-03">edge-relay-03 (Substation RTU)</option>
          </select>
          <button
            type="button"
            className="ws-primary-action"
            disabled={
              disabled ||
              !cyber.firewallRuleStaged ||
              !cyber.edgeRelayCompromised ||
              targetRelay !== 'edge-relay-02'
            }
            onClick={() => cmd('edge-relay-02', 'SYNC_SOC_STATE', { relayIsolated: true })}
          >
            ENFORCE ACL & ISOLATE RELAY
          </button>
        </div>
      </div>

      {/* STEP 03: DISPATCH REPEATER CRYPTO SYNCHRONIZATION */}
      <div className="ws-subhead">03 / EMERGENCY DISPATCH REPEATER CRYPTO SYNCHRONIZATION</div>
      <div className="ws-lab-controls three">
        <label>
          Repeater R1 / R2 Channel
          <div style={{ display: 'flex', gap: 6 }}>
            <input
              type="text"
              value={r1Channel}
              onChange={(e) => setR1Channel(e.target.value)}
              placeholder="R1 Ch"
              disabled={disabled || cyber.repeatersSynchronized}
            />
            <input
              type="text"
              value={r2Channel}
              onChange={(e) => setR2Channel(e.target.value)}
              placeholder="R2 Ch (7)"
              disabled={disabled || cyber.repeatersSynchronized}
            />
          </div>
        </label>
        <label>
          Encryption Standard
          <select
            value={cipher}
            onChange={(e) => setCipher(e.target.value)}
            disabled={disabled || cyber.repeatersSynchronized}
          >
            <option value="CLEAR">CLEAR / UNENCRYPTED</option>
            <option value="DES-OFB">DES-OFB (Legacy)</option>
            <option value="AES-256">AES-256 GCM</option>
          </select>
        </label>
        <label>
          Incident Pre-Shared Key (INCIDENT-26)
          <input
            type="text"
            value={psk}
            onChange={(e) => setPsk(e.target.value)}
            placeholder="INCIDENT-26"
            disabled={disabled || cyber.repeatersSynchronized}
          />
        </label>
      </div>

      <button
        type="button"
        className="ws-primary-action"
        disabled={disabled || cyber.telemetrySpoofActive || !radioValid || cyber.repeatersSynchronized}
        onClick={() => cmd('RADIO-NET', 'SYNC_SOC_STATE', { radioConfigured: true })}
      >
        <Radio size={15} />
        {cyber.repeatersSynchronized
          ? 'REPEATERS R1 & R2 SYNCHRONIZED ON CH-7'
          : 'SYNCHRONIZE REPEATERS R1 & R2 (AES-256)'}
      </button>
    </section>
  );
}

// ============================================================================
// 2. POWER SYSTEMS ENGINEER WORKSTATION
// ============================================================================
export function EngineerWorkstation({
  crisis,
  simulation,
  disabled,
  onSimCommand,
}: WorkstationProps) {
  const power = simulation?.power;
  const cmd = (targetId: string, operation: string, params?: Record<string, unknown>) => {
    onSimCommand?.('engineer', targetId, operation, params);
  };

  if (!power) {
    return (
      <section className="ws-card">
        <PanelHead icon={<Zap size={19} />} name="SUBSTATION SCADA // 13.8 kV MICROGRID" sub="ENGINEER · INITIALIZING BUS" />
        <p className="ws-note">Awaiting server simulation state snapshot...</p>
      </section>
    );
  }

  const gen = power.generator;
  const ef1 = power.breakers['52-EF1'];
  const bt1 = power.breakers['52-BT1'];
  const g1 = power.breakers['52-G1'];
  const feeders = ['52-HOSP', '52-WTP', '52-COMM', '52-SH'].map((id) => power.breakers[id]);

  if (crisis?.hospitalPowered && power.busEnergized) {
    return (
      <section className="ws-card ws-engineer">
        <PanelHead icon={<Zap size={19} />} name="SUBSTATION SCADA // 13.8 kV MICROGRID" sub="POWER SYSTEMS ENGINEER · NOMINAL" />
        <div className="ws-complete">
          MICROGRID ENERGIZED & SYNCHRONIZED — {power.busVoltageKV} kV @ {power.busFrequencyHz.toFixed(2)} Hz · Load {power.totalLoadMW} MW / Reserve {power.spinningReserveMW} MW. Hospital, Water Plant, and Radio online.
        </div>
      </section>
    );
  }

  return (
    <section className="ws-card ws-engineer">
      <PanelHead
        icon={<Power size={19} />}
        name="SUBSTATION SCADA // LOTO SWITCHGEAR & TURBINE SYNCHROSCOPE"
        sub="POWER SYSTEMS ENGINEER · HIGH-VOLTAGE ISOLATION, LOAD SHEDDING & PARALLELING"
      />

      <div className="ws-status-strip">
        <Readout
          label="MAIN BUS A"
          value={power.busEnergized ? `${power.busVoltageKV} kV ENERGIZED` : 'DE-ENERGIZED (0 kV)'}
          status={power.busEnergized ? 'good' : 'bad'}
        />
        <Readout
          label="LOAD / RESERVE"
          value={`${power.totalLoadMW} MW / ${power.spinningReserveMW} MW`}
          status={power.loadSheetLocked ? 'good' : 'warn'}
        />
        <Readout
          label="LOTO / EARTH"
          value={power.earthSwitchClosed ? 'GROUNDED' : power.lotoApplied ? 'LOTO LOCKED' : 'UNISOLATED'}
          status={power.earthSwitchClosed ? 'good' : power.lotoApplied ? 'warn' : 'bad'}
        />
        <Readout
          label="GEN-1 TURBINE"
          value={gen.running ? `${gen.frequencyHz.toFixed(2)} Hz · ${gen.voltagePu.toFixed(2)} pu` : 'OFFLINE'}
          status={gen.running ? 'warn' : 'bad'}
        />
      </div>

      {/* STEP 01: UTILITY FAULT ISOLATION, LOTO & LIVE-DEAD-LIVE DMM */}
      <div className="ws-subhead">01 / UTILITY ISOLATION, LOTO & LIVE-DEAD-LIVE VERIFICATION</div>
      <div className="ws-map-grid">
        {[ef1, bt1].map((brk) => (
          <div key={brk.id} className="ws-map-zone">
            <span>{brk.bus} · {brk.faulted ? brk.faultCode : 'TIE BREAKER'}</span>
            <b>{brk.id} — {brk.label}</b>
            <small>
              State: <strong>{brk.closed ? 'CLOSED (LIVE)' : 'OPEN'}</strong>
              {brk.lockoutRemainingSec > 0 ? ` · LOCKOUT ${brk.lockoutRemainingSec}s` : ''}
            </small>
            <button
              type="button"
              className={brk.closed ? 'ws-primary-action' : 'ws-secondary-action'}
              disabled={disabled || !brk.closed || brk.lockoutRemainingSec > 0}
              onClick={() => cmd(brk.id, 'OPEN_BREAKER')}
            >
              {brk.closed ? `TRIP / OPEN ${brk.id}` : `${brk.id} OPENED`}
            </button>
          </div>
        ))}
      </div>

      <div className="ws-operation-step">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <button
            type="button"
            className={`ws-secondary-action ${power.disconnectorOpen ? 'selected' : ''}`}
            disabled={disabled || ef1.closed || power.lotoApplied}
            onClick={() => cmd('DS-EF1', 'TOGGLE_DISCONNECTOR')}
          >
            1. ISOLATOR DS-EF1: {power.disconnectorOpen ? 'RACKED OPEN' : 'CLOSED'}
          </button>
          <button
            type="button"
            className={`ws-secondary-action ${power.lotoApplied ? 'selected' : ''}`}
            disabled={disabled || ef1.closed || bt1.closed || !power.disconnectorOpen}
            onClick={() => cmd('LOTO-EF1', 'TOGGLE_LOTO')}
          >
            <Lock size={13} /> 2. LOTO: {power.lotoApplied ? 'LOCK APPLIED' : 'APPLY LOCK/TAG'}
          </button>
          <button
            type="button"
            className={`ws-secondary-action ${power.meterProvedBefore ? 'selected' : ''}`}
            disabled={disabled || !power.lotoApplied}
            onClick={() => cmd('DMM-04', 'PROVE_METER')}
          >
            <Gauge size={13} /> {power.meterProvedBefore ? (power.meterProvedAfter ? 'DMM PROVED (PRE & POST)' : 'PROVE DMM POST-TEST') : '3. PROVE DMM (120V)'}
          </button>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          {(['A', 'B', 'C'] as const).map((phase) => {
            const val = power.phaseReadingsVac[phase];
            return (
              <button
                key={phase}
                type="button"
                className={`ws-secondary-action ${val !== undefined && val < 10 ? 'selected' : ''}`}
                disabled={disabled || !power.meterProvedBefore}
                onClick={() => cmd('DMM-04', 'MEASURE_PHASE', { phase })}
              >
                TEST PHASE {phase}: {val !== undefined ? `${val.toFixed(1)} V` : '---'}
              </button>
            );
          })}
          <button
            type="button"
            className={`ws-primary-action`}
            disabled={disabled || !power.meterProvedAfter}
            onClick={() => cmd('ES-EF1', 'TOGGLE_EARTH_SWITCH', { apply: !power.earthSwitchClosed })}
          >
            {power.earthSwitchClosed ? 'EARTH SWITCH ES-EF1 CLOSED (READY)' : '4. CLOSE EARTH SWITCH ES-EF1'}
          </button>
        </div>
      </div>

      {/* STEP 02: 15 MW CRITICAL LOAD SHEDDING SCHEDULE */}
      <div className="ws-subhead">02 / CRITICAL FEEDER LOAD SCHEDULE (18 MW TURBINE CAP · KEEP 3 MW RESERVE)</div>
      <div className="ws-map-grid">
        {feeders.map((fb) => (
          <div key={fb.id} className="ws-map-zone">
            <span>{fb.id} · {fb.loadMW} MW DEMAND</span>
            <b>{fb.label}</b>
            <button
              type="button"
              className={`ws-secondary-action ${fb.closed ? 'selected' : ''}`}
              disabled={disabled || power.loadSheetLocked}
              onClick={() => cmd(fb.id, fb.closed ? 'OPEN_BREAKER' : 'CLOSE_BREAKER')}
            >
              {fb.closed ? 'ARMED (CLOSED)' : 'SHED (OPEN)'}
            </button>
          </div>
        ))}
      </div>
      <button
        type="button"
        className="ws-secondary-action"
        disabled={disabled || !power.earthSwitchClosed || power.loadSheetLocked}
        onClick={() => cmd('LOAD-BUS', 'LOCK_LOAD_SHEET')}
      >
        {power.loadSheetLocked
          ? '15.0 MW CRITICAL LOAD SHEET LOCKED (HOSP 8 + WTP 5 + COMM 2)'
          : 'VERIFY & LOCK 15.0 MW CRITICAL LOAD SHEET'}
      </button>

      {/* STEP 03: GENERATOR STARTUP & SYNCHROSCOPE */}
      <div className="ws-subhead">03 / TURBINE GEN-1 STARTUP, GOVERNOR/AVR TRIM & SYNCHROSCOPE</div>
      <div className="ws-operation-step">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
          <button
            type="button"
            className="ws-secondary-action"
            disabled={disabled || !power.loadSheetLocked || gen.running}
            onClick={() => cmd('GEN-1', 'START_GENERATOR')}
          >
            {gen.running ? 'GEN-1 RUNNING & EXCITED' : 'START & EXCITE GEN-1'}
          </button>
          <button
            type="button"
            className="ws-secondary-action"
            disabled={disabled || !gen.running}
            onClick={() => cmd('GEN-1', 'TUNE_GENERATOR', { frequencyHz: 60.0 })}
          >
            TRIM GOVERNOR → 60.00 Hz (NOW {gen.frequencyHz.toFixed(2)})
          </button>
          <button
            type="button"
            className="ws-secondary-action"
            disabled={disabled || !gen.running}
            onClick={() => cmd('GEN-1', 'TUNE_GENERATOR', { voltagePu: 1.0 })}
          >
            TRIM AVR → 1.00 pu (NOW {gen.voltagePu.toFixed(2)})
          </button>
          <button
            type="button"
            className="ws-secondary-action"
            disabled={disabled || !gen.running}
            onClick={() => cmd('GEN-1', 'TUNE_GENERATOR', { syncPhase: true })}
          >
            ZERO PHASE → 0.0° (NOW {gen.phaseAngleDeg.toFixed(1)}°)
          </button>
        </div>

        <button
          type="button"
          className="ws-primary-action"
          disabled={disabled || !gen.running || g1.closed || g1.lockoutRemainingSec > 0}
          onClick={() => cmd('52-G1', 'CLOSE_BREAKER')}
        >
          <Zap size={15} />
          {g1.lockoutRemainingSec > 0
            ? `52-G1 RELAY LOCKOUT (${g1.lockoutRemainingSec}s)`
            : 'CLOSE GENERATOR BREAKER 52-G1 (ENERGIZE MICROGRID)'}
        </button>
      </div>
    </section>
  );
}

// ============================================================================
// 3. WATER QUALITY TECHNICIAN WORKSTATION
// ============================================================================
export function TechnicianWorkstation({
  crisis,
  simulation,
  disabled,
  onSimCommand,
}: WorkstationProps) {
  const [sampleId, setSampleId] = useState('GC-RW-041');
  const [sealNumber, setSealNumber] = useState('SEAL-8841');
  const [condLow, setCondLow] = useState('1413');
  const [condHigh, setCondHigh] = useState('12880');
  const [turbZero, setTurbZero] = useState('0.0');
  const [turbSpan, setTurbSpan] = useState('20.0');
  const [ph4, setPh4] = useState('4.00');
  const [ph7, setPh7] = useState('7.00');
  const [pumpIndex, setPumpIndex] = useState('72');
  const [doseLbs, setDoseLbs] = useState('');
  const [chemical, setChemical] = useState('hypochlorite');

  const water = simulation?.water;
  const cmd = (targetId: string, operation: string, params?: Record<string, unknown>) => {
    onSimCommand?.('technician', targetId, operation, params);
  };

  if (!water) {
    return (
      <section className="ws-card">
        <PanelHead icon={<Droplets size={19} />} name="WATER TREATMENT SCADA & QA LAB" sub="TECHNICIAN · INITIALIZING P&ID" />
        <p className="ws-note">Awaiting server simulation state snapshot...</p>
      </section>
    );
  }

  const xv101 = water.valves['XV-101'];
  const xv202 = water.valves['XV-202'];
  const xv305 = water.valves['XV-305'];
  const p204 = water.pumps['P-204'];

  if (crisis?.waterStatus === 'safe' && water.releaseAuthorized && xv305?.open) {
    return (
      <section className="ws-card ws-technician">
        <PanelHead icon={<Droplets size={19} />} name="WATER TREATMENT SCADA & QA LAB" sub="WATER QUALITY TECHNICIAN · POTABLE RELEASED" />
        <div className="ws-complete">
          POTABLE WATER CERTIFIED & ONLINE — Clearwell turbidity {water.trueTurbidityNtu} NTU, free Cl2 {water.trueChlorineMgL} mg/L, pH {water.truePh}. Distribution header XV-305 open.
        </div>
      </section>
    );
  }

  return (
    <section className="ws-card ws-technician">
      <PanelHead
        icon={<FlaskConical size={19} />}
        name="WATER TREATMENT P&ID // BENCH CALIBRATION & CHEMICAL DOSING"
        sub="WATER QUALITY TECHNICIAN · INTAKE ISOLATION, BYPASS HYDRAULICS & QC RELEASE"
      />

      <div className="ws-status-strip">
        <Readout
          label="WTP FEEDER 52-WTP"
          value={water.powered ? '13.8 kV ONLINE' : 'NO POWER (WAIT ENG)'}
          status={water.powered ? 'good' : 'bad'}
        />
        <Readout
          label="SCADA vs BENCH COND"
          value={`${water.reportedRawConductivityUs} vs ${water.trueRawConductivityUs} µS`}
          status={water.trueRawConductivityUs > 1000 ? 'bad' : 'good'}
        />
        <Readout
          label="CLEARWELL QUALITY"
          value={`${water.trueTurbidityNtu} NTU · ${water.trueChlorineMgL} mg/L`}
          status={water.chemicalDoseLbs > 0 ? 'good' : 'warn'}
        />
        <Readout
          label="QC RELEASE"
          value={water.releaseAuthorized ? 'SIGNED / UNLOCKED' : 'QUARANTINED'}
          status={water.releaseAuthorized ? 'good' : 'bad'}
        />
      </div>

      {/* STEP 01: P&ID VALVES & TRANSFER PUMP */}
      <div className="ws-subhead">01 / P&ID VALVE LINEUP & RESERVOIR BYPASS HYDRAULICS</div>
      <div className="ws-map-grid">
        {[xv101, xv202, xv305].map((v) => (
          <div key={v.id} className="ws-map-zone">
            <span>{v.id} · {v.lockedOut ? 'QC LOCKOUT' : 'ACTUATED VALVE'}</span>
            <b>{v.label}</b>
            <small>Position: <strong>{v.open ? 'OPEN' : 'CLOSED'}</strong></small>
            <button
              type="button"
              className={`ws-secondary-action ${v.open ? 'selected' : ''}`}
              disabled={disabled || (v.id === 'XV-305' && !water.releaseAuthorized)}
              onClick={() => cmd(v.id, 'SET_VALVE', { open: !v.open })}
            >
              {v.open ? `CLOSE ${v.id}` : `OPEN ${v.id}`}
            </button>
          </div>
        ))}

        <div className="ws-map-zone">
          <span>P-204 · {water.powered ? 'ENERGIZED' : 'AWAITING 52-WTP'}</span>
          <b>{p204.label}</b>
          <small>Flow: {p204.flowGpm} GPM · Index {p204.actualRpm}/100</small>
          <div style={{ display: 'flex', gap: 6 }}>
            <input
              type="number"
              min="0"
              max="100"
              value={pumpIndex}
              onChange={(e) => setPumpIndex(e.target.value)}
              style={{ width: 72 }}
              disabled={disabled || !water.powered}
            />
            <button
              type="button"
              className="ws-secondary-action"
              disabled={disabled || !water.powered}
              onClick={() =>
                cmd('P-204', 'SET_PUMP', {
                  running: true,
                  targetFlowIndex: Number(pumpIndex),
                })
              }
            >
              RUN PUMP
            </button>
            <button
              type="button"
              className="ws-secondary-action"
              disabled={disabled || !p204.running}
              onClick={() => cmd('P-204', 'PROVE_BYPASS_FLOW')}
            >
              PROVE BAND (68–76)
            </button>
          </div>
        </div>
      </div>

      {/* STEP 02: CHAIN OF CUSTODY & 2-POINT BENCH CALIBRATION */}
      <div className="ws-subhead">02 / SAMPLE CHAIN OF CUSTODY & 2-POINT BENCH CALIBRATION</div>
      <div className="ws-operation-step">
        <div className="ws-lab-controls three">
          <label>
            Sample ID & Tamper Seal
            <div style={{ display: 'flex', gap: 6 }}>
              <input value={sampleId} onChange={(e) => setSampleId(e.target.value)} disabled={disabled} />
              <input value={sealNumber} onChange={(e) => setSealNumber(e.target.value)} disabled={disabled} />
            </div>
          </label>
          <label>
            Conductivity Cal (1413 / 12880 µS)
            <div style={{ display: 'flex', gap: 6 }}>
              <input value={condLow} onChange={(e) => setCondLow(e.target.value)} disabled={disabled} />
              <input value={condHigh} onChange={(e) => setCondHigh(e.target.value)} disabled={disabled} />
            </div>
          </label>
          <label>
            Turbidity (0 / 20) & pH (4.0 / 7.0)
            <div style={{ display: 'flex', gap: 4 }}>
              <input value={turbZero} onChange={(e) => setTurbZero(e.target.value)} style={{ width: 48 }} disabled={disabled} />
              <input value={turbSpan} onChange={(e) => setTurbSpan(e.target.value)} style={{ width: 48 }} disabled={disabled} />
              <input value={ph4} onChange={(e) => setPh4(e.target.value)} style={{ width: 48 }} disabled={disabled} />
              <input value={ph7} onChange={(e) => setPh7(e.target.value)} style={{ width: 48 }} disabled={disabled} />
            </div>
          </label>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <button
            type="button"
            className={`ws-secondary-action ${water.custodyRecord.logged ? 'selected' : ''}`}
            disabled={disabled || water.custodyRecord.logged}
            onClick={() => cmd('CUSTODY', 'LOG_SAMPLE_CUSTODY', { sampleId, sealNumber })}
          >
            1. LOG SAMPLE CUSTODY
          </button>
          <button
            type="button"
            className={`ws-secondary-action ${water.calibration.allCalibrated ? 'selected' : ''}`}
            disabled={disabled || water.calibration.allCalibrated}
            onClick={() =>
              cmd('LAB-BENCH', 'CALIBRATE_BENCH', {
                condLow: Number(condLow),
                condHigh: Number(condHigh),
                turbZero: Number(turbZero),
                turbSpan: Number(turbSpan),
                ph4: Number(ph4),
                ph7: Number(ph7),
              })
            }
          >
            2. LOCK 2-POINT CALIBRATION
          </button>
          <button
            type="button"
            className={`ws-secondary-action ${water.samples.length > 0 ? 'selected' : ''}`}
            disabled={disabled || !water.custodyRecord.logged || !water.calibration.allCalibrated}
            onClick={() => cmd('GC-RW-041', 'COLLECT_AND_ANALYZE_RAW')}
          >
            3. ANALYZE RAW SAMPLE
          </button>
        </div>
      </div>

      {/* STEP 03: DISINFECTION BATCH & POST-TREATMENT QC ASSAYS */}
      <div className="ws-subhead">03 / SODIUM HYPOCHLORITE BATCH DOSING & INDEPENDENT QC RELEASE</div>
      <div className="ws-operation-step">
        <p style={{ margin: 0, fontSize: '0.8rem', color: '#9cb0bc' }}>
          Batch formula: <strong>2.5 MG clearwell × 8.34 lb/gal × 12.0 mg/L = 250.2 lb active Cl2</strong> ÷ <strong>0.12</strong> (12% NaOCl stock).
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <select value={chemical} onChange={(e) => setChemical(e.target.value)} disabled={disabled}>
            <option value="hypochlorite">12% Sodium Hypochlorite (LOT H-12)</option>
            <option value="alum">Aluminum Sulfate Coagulant</option>
          </select>
          <input
            type="number"
            placeholder="Stock mass (lb)"
            value={doseLbs}
            onChange={(e) => setDoseLbs(e.target.value)}
            disabled={disabled}
          />
          <button
            type="button"
            className="ws-primary-action"
            disabled={disabled || !doseLbs || water.chemicalDoseLbs > 0}
            onClick={() =>
              cmd('CHEM-SKID-1', 'DOSE_CHEMICAL_BATCH', {
                chemical,
                lbs: Number(doseLbs),
              })
            }
          >
            <Sliders size={14} /> DOSE CHEMICAL BATCH
          </button>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <button
            type="button"
            className={`ws-secondary-action ${water.postAssays.turbidityRun ? 'selected' : ''}`}
            disabled={disabled || water.chemicalDoseLbs === 0 || water.postAssays.turbidityRun}
            onClick={() => cmd('QA-LAB', 'RUN_POST_ASSAY', { assay: 'turbidity' })}
          >
            ASSAY: TURBIDITY
          </button>
          <button
            type="button"
            className={`ws-secondary-action ${water.postAssays.conductivityRun ? 'selected' : ''}`}
            disabled={disabled || water.chemicalDoseLbs === 0 || water.postAssays.conductivityRun}
            onClick={() => cmd('QA-LAB', 'RUN_POST_ASSAY', { assay: 'conductivity' })}
          >
            ASSAY: CONDUCTIVITY
          </button>
          <button
            type="button"
            className={`ws-secondary-action ${water.postAssays.residualRun ? 'selected' : ''}`}
            disabled={disabled || water.chemicalDoseLbs === 0 || water.postAssays.residualRun}
            onClick={() => cmd('QA-LAB', 'RUN_POST_ASSAY', { assay: 'residual' })}
          >
            ASSAY: FREE CL2 RESIDUAL
          </button>
          <button
            type="button"
            className="ws-primary-action"
            disabled={
              disabled ||
              !water.postAssays.turbidityRun ||
              !water.postAssays.conductivityRun ||
              !water.postAssays.residualRun ||
              water.releaseAuthorized
            }
            onClick={() => cmd('QC-RELEASE', 'SIGN_RELEASE_RECORD')}
          >
            <CheckCircle2 size={14} /> SIGN QC RELEASE & UNLOCK XV-305
          </button>
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// 4. INCIDENT COMMANDER (STRATEGIST) WORKSTATION
// ============================================================================
export function StrategistWorkstation({
  crisis,
  simulation,
  disabled,
  onSimCommand,
}: WorkstationProps) {
  const [selectedRoute, setSelectedRoute] = useState<'NORTH_RIDGE' | 'SOUTH_UNDERPASS' | ''>('');
  const [selectedUnit, setSelectedUnit] = useState<'UNIT-ALPHA' | 'UNIT-BRAVO'>('UNIT-ALPHA');
  const [medicalCount, setMedicalCount] = useState('');
  const [careCount, setCareCount] = useState('');
  const [shelterCount, setShelterCount] = useState('');

  const cmdState = simulation?.command;
  const cmd = (targetId: string, operation: string, params?: Record<string, unknown>) => {
    onSimCommand?.('strategist', targetId, operation, params);
  };

  if (!cmdState) {
    return (
      <section className="ws-card">
        <PanelHead icon={<MapPinned size={19} />} name="FIELD OPERATIONS MAP" sub="STRATEGIST · INITIALIZING GIS FEED" />
        <p className="ws-note">Awaiting server simulation state snapshot...</p>
      </section>
    );
  }

  const alpha = cmdState.units['UNIT-ALPHA'];
  const bravo = cmdState.units['UNIT-BRAVO'];
  const northSector = cmdState.sectors['NORTH_RIDGE'];
  const southSector = cmdState.sectors['SOUTH_UNDERPASS'];
  const telemetryTrusted = !simulation?.cyber.telemetrySpoofActive;
  const radioOnline = Boolean(simulation?.cyber.repeatersSynchronized);

  if (crisis?.evacuationStatus === 'complete') {
    return (
      <section className="ws-card ws-strategist">
        <PanelHead icon={<MapPinned size={19} />} name="INCIDENT COMMAND // GIS & FIELD OPS" sub="STRATEGIST · EMERGENCY MANAGEMENT" />
        <div className="ws-complete">
          EVACUATION ACCOUNTED FOR — {cmdState.reconciledEvacuees}/49 high-priority evacuees reconciled at North Ridge Shelter over authenticated AES-256 radio.
        </div>
      </section>
    );
  }

  return (
    <section className="ws-card ws-strategist">
      <PanelHead
        icon={<MapPinned size={19} />}
        name="INCIDENT COMMAND // LIVE GIS & RESOURCE ALLOCATION"
        sub="STRATEGIST · HYDROLOGY INTELLIGENCE, TRIAGE DISPATCH & ACCOUNTABILITY"
      />
      <div className="ws-status-strip">
        <Readout
          label="FLOOD STAGE"
          value={`${cmdState.floodStageFt.toFixed(2)} ft`}
          status={cmdState.floodStageFt >= 4.5 ? 'bad' : 'warn'}
        />
        <Readout
          label="NORTH RIDGE"
          value={northSector?.roadPassable ? `PASSABLE (${northSector.floodDepthFt.toFixed(1)} ft)` : 'FLOODED'}
          status={northSector?.roadPassable ? 'good' : 'bad'}
        />
        <Readout
          label="SOUTH UNDERPASS"
          value={`IMPASSABLE (${southSector?.floodDepthFt.toFixed(1) ?? '4.9'} ft)`}
          status="bad"
        />
        <Readout
          label="RADIO NET"
          value={radioOnline ? 'AES-256 ONLINE' : 'COMPROMISED'}
          status={radioOnline ? 'good' : 'bad'}
        />
      </div>

      {!telemetryTrusted && (
        <p className="ws-note warning">
          TELEMETRY INTEGRITY WARNING: Flood gauge replay anomaly active. Coordinate with Cybersecurity Analyst to verify sensor baseline before committing field elements.
        </p>
      )}

      <div className="ws-subhead">TACTICAL GIS MAP / COASTAL PARISH SECTOR 4</div>
      <div className="ws-map-board">
        <svg className="ws-map-roads" viewBox="0 0 700 350" preserveAspectRatio="none" aria-label="Schematic evacuation corridors">
          <path d="M45 285 C150 250 180 210 285 175 S500 100 655 55" />
          <path className="blocked" d="M55 55 C180 90 220 160 350 205 S540 285 655 310" />
          <path className="connector" d="M285 175 L350 80 L500 100" />
          <path className="connector" d="M285 175 L440 235 L555 265" />
        </svg>
        <div className="ws-map-grid">
          <div className="ws-map-zone clinic">
            <span>CRITICAL MEDICAL · {simulation?.power.busEnergized ? 'GRID POWERED' : 'BACKUP FUEL'}</span>
            <b>DIALYSIS CLINIC</b>
            <small>18 patients · urgent transfer</small>
            <button
              type="button"
              className="ws-secondary-action"
              disabled={disabled || !selectedRoute}
              onClick={() =>
                cmd(selectedUnit, 'ASSIGN_AND_DISPATCH_UNIT', {
                  facilityId: 'DIALYSIS_CLINIC',
                  routeId: selectedRoute,
                })
              }
            >
              DISPATCH {selectedUnit} HERE
            </button>
          </div>

          <div className="ws-map-zone care">
            <span>ASSISTED EVACUATION · PRIORITY 2</span>
            <b>BAYOU OAKS CARE HOME</b>
            <small>31 non-ambulatory residents</small>
            <button
              type="button"
              className="ws-secondary-action"
              disabled={disabled || !selectedRoute}
              onClick={() =>
                cmd(selectedUnit, 'ASSIGN_AND_DISPATCH_UNIT', {
                  facilityId: 'CARE_HOME',
                  routeId: selectedRoute,
                })
              }
            >
              DISPATCH {selectedUnit} HERE
            </button>
          </div>

          <div className="ws-map-zone general">
            <span>GENERAL POPULATION · SHELTERED IN PLACE</span>
            <b>COASTAL RESIDENTIAL ZONE</b>
            <small>240 ambulatory residents</small>
            <button
              type="button"
              className="ws-secondary-action"
              disabled={disabled || !selectedRoute}
              onClick={() =>
                cmd(selectedUnit, 'ASSIGN_AND_DISPATCH_UNIT', {
                  facilityId: 'RESIDENTIAL_ZONE',
                  routeId: selectedRoute,
                })
              }
            >
              DISPATCH {selectedUnit} HERE
            </button>
          </div>

          <div className="ws-map-zone shelter">
            <span>RECEIVING SHELTER · {simulation?.water.releaseAuthorized ? 'POTABLE WATER OK' : 'WATER PENDING'}</span>
            <b>NORTH RIDGE SHELTER</b>
            <small>Occupancy: {cmdState.shelterOccupancy} / {cmdState.shelterCapacityTotal} · Reconciled: {cmdState.reconciledEvacuees}/49</small>
          </div>

          <div className="ws-map-label blocked-label">SOUTH UNDERPASS / FLOODED</div>
          <div className="ws-map-label ridge-label">NORTH RIDGE ROAD / OPEN</div>
        </div>
      </div>

      <div className="ws-route-choice">
        <div>
          <b>01 / SELECT CORRIDOR</b>
          <small>Choose evacuation corridor before tasking units.</small>
        </div>
        <button
          type="button"
          className={selectedRoute === 'NORTH_RIDGE' ? 'selected' : ''}
          onClick={() => setSelectedRoute('NORTH_RIDGE')}
          disabled={disabled}
        >
          <Route size={15} /> NORTH RIDGE ROAD / PASSABLE
        </button>
        <button
          type="button"
          className={selectedRoute === 'SOUTH_UNDERPASS' ? 'selected danger' : ''}
          onClick={() => setSelectedRoute('SOUTH_UNDERPASS')}
          disabled={disabled}
        >
          <Waves size={15} /> SOUTH UNDERPASS / FLOODED
        </button>
      </div>

      <div className="ws-team-bench">
        <div>
          <b>02 / HIGH-WATER RESCUE UNITS</b>
          <small>Select a unit to dispatch, or order return once evacuees are boarded.</small>
        </div>
        {[alpha, bravo].map((unit) => {
          if (!unit) return null;
          return (
            <div key={unit.id} className="ws-operation-step">
              <b>{unit.label}</b>
              <p style={{ margin: 0, fontSize: '0.82rem', color: '#9cb0bc' }}>
                Status: <strong>{unit.status}</strong>
                {unit.etaSec > 0 ? ` (ETA ${unit.etaSec}s)` : ''}
                {unit.assignedFacilityId ? ` · Target: ${unit.assignedFacilityId}` : ''}
                {unit.patientsLoaded > 0 ? ` · ${unit.patientsLoaded} aboard` : ''}
              </p>
              {unit.status === 'STAGED' && (
                <button
                  type="button"
                  className={`ws-secondary-action ${selectedUnit === unit.id ? 'selected' : ''}`}
                  onClick={() => setSelectedUnit(unit.id)}
                  disabled={disabled}
                >
                  {selectedUnit === unit.id ? 'SELECTED FOR DISPATCH' : 'SELECT UNIT'}
                </button>
              )}
              {unit.status === 'ON_SCENE' && (
                <button
                  type="button"
                  className="ws-primary-action"
                  onClick={() => cmd(unit.id, 'ORDER_SHELTER_RETURN')}
                  disabled={disabled}
                >
                  RETURN TO RIDGE SHELTER ({unit.patientsLoaded} PATIENTS)
                </button>
              )}
            </div>
          );
        })}
      </div>

      {cmdState.reconciledEvacuees > 0 && (
        <>
          <div className="ws-subhead">03 / SHELTER INTAKE & RADIO ACCOUNTABILITY RECONCILIATION</div>
          <div className="ws-lab-controls three">
            <label>
              Dialysis clinic transfer count
              <input
                type="number"
                min="0"
                value={medicalCount}
                onChange={(e) => setMedicalCount(e.target.value)}
                placeholder="18"
                disabled={disabled}
              />
            </label>
            <label>
              Care home transfer count
              <input
                type="number"
                min="0"
                value={careCount}
                onChange={(e) => setCareCount(e.target.value)}
                placeholder="31"
                disabled={disabled}
              />
            </label>
              Total shelter intake log
              <input
                type="number"
                min="0"
                value={shelterCount}
                onChange={(e) => setShelterCount(
                  value={shelterCount}
                onChange={(e) => setShelterCount(e.target.value)}
                placeholder="49"
                disabled={disabled}
              />
            </label>
          </div>
          <button
            type="button"
            className="ws-primary-action"
            disabled={disabled || !medicalCount || !careCount || !shelterCount}
            onClick={() =>
              cmd('EOC-MANIFEST', 'RECONCILE_EVACUATION', {
                medicalCount: Number(medicalCount),
                careCount: Number(careCount),
                shelterCount: Number(shelterCount),
              })
            }
          >
            RECONCILE MANIFESTS & CLOSE EVACUATION ({cmdState.reconciledEvacuees}/49 AT SHELTER)
          </button>
        </>
      )}
    </section>
  );
}
