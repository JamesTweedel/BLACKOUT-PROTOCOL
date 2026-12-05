import { useState, type ReactNode } from 'react';
import {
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
      <div className="ws-panel-title-wrap">
        <span className="ws-panel-icon">{icon}</span>
        <div>
          <div className="ws-panel-title">{name}</div>
          <div className="ws-panel-sub">{sub}</div>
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
  return (
    <div className={`ws-readout status-${status}`}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

// ============================================================================
// 1. CYBERSECURITY ANALYST (HACKER) — TRUE UNIX/SCADA SOC CLI & PCAP MONITOR
// ============================================================================
export function HackerWorkstation({
  crisis,
  simulation,
  disabled,
  onSimCommand,
}: WorkstationProps) {
  const [cliInput, setCliInput] = useState('');
  const [cmdHistory, setCmdHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const [terminalLog, setTerminalLog] = useState<Array<{ prompt?: string; text: string; tone: 'sys' | 'ok' | 'err' | 'pcap' }>>([
    {
      text: 'OT-SOC-NODE01 (Linux 6.1.0-rt-scada) // INTRUSION DETECTION SUBSYSTEM ACTIVE',
      tone: 'sys',
    },
    {
      text: '[ALERT] Anomalous BACnet/IP UDP sequence replay detected on perimeter telemetry bus. Type "help" for forensic & mitigation commands.',
      tone: 'err',
    },
  ]);

  const cyber = simulation?.cyber;
  const cmd = (targetId: string, operation: string, params?: Record<string, unknown>) => {
    onSimCommand?.('hacker', targetId, operation, params);
  };

  const pushLog = (text: string, tone: 'sys' | 'ok' | 'err' | 'pcap' = 'sys', prompt?: string) => {
    setTerminalLog((prev) => [...prev.slice(-22), { prompt, text, tone }]);
  };

  const executeShell = (raw: string) => {
    const line = raw.trim();
    if (!line) return;
    setCmdHistory((prev) => [line, ...prev.slice(0, 19)]);
    setHistoryIdx(-1);
    setCliInput('');

    const lower = line.toLowerCase();

    if (lower === 'clear') {
      setTerminalLog([]);
      return;
    }

    if (lower === 'help') {
      pushLog(line, 'sys', 'soc@ot-node01:~$');
      pushLog(
        [
          'FORENSIC & MITIGATION COMMANDS:',
          '  tcpdump -i eth0 udp           Capture live BACnet/SCADA UDP frames & identify attacker IP/port',
          '  show interfaces               Inspect edge relay RX packet rates & compromise status',
          '  cat /etc/radio/repeater.conf  Read primary/backup dispatch repeater channel & cipher config',
          '  verify sensors                Cross-check SCADA values against physical radar & lab bench',
          '  iptables -A INPUT -s <IP> -p udp --dport <PORT> -j DROP   Stage perimeter firewall IOC rule',
          '  quarantine <RELAY_ID>         Enforce staged ACL & isolate compromised edge relay',
          '  radio-ctl --chan 7 --cipher AES-256 --psk <KEY>           Synchronize R1 & R2 crypto net',
        ].join('\n'),
        'sys',
      );
      return;
    }

    if (lower.startsWith('tcpdump')) {
      pushLog(line, 'sys', 'soc@ot-node01:~$');
      if (!cyber?.telemetrySpoofActive) {
        pushLog('0 packets dropped by kernel · Perimeter BACnet/IP bus clean (authenticated RTU polling only).', 'ok');
      } else {
        pushLog(
          '14:02:11.041 IP 198.51.100.24.51920 > 10.24.8.12.47808: UDP, length 64 | BACnet-APDU analogInput:7=435 [SEQ_REPLAY_DUP] ingress=edge-relay-02',
          'pcap',
        );
      }
      return;
    }

    if (lower === 'show interfaces' || lower === 'show int') {
      pushLog(line, 'sys', 'soc@ot-node01:~$');
      pushLog(
        `edge-relay-01: UP (0.4% load) | edge-relay-02: ${
          cyber?.edgeRelayCompromised ? 'COMPROMISED [INGRESS REPLAY 198.51.100.24 -> UDP/47808]' : 'QUARANTINED [ACL ENFORCED]'
        } | edge-relay-03: UP (0.6% load)`,
        cyber?.edgeRelayCompromised ? 'err' : 'ok',
      );
      return;
    }

    if (lower.includes('repeater.conf')) {
      pushLog(line, 'sys', 'soc@ot-node01:~$');
      pushLog(
        cyber?.repeatersSynchronized
          ? 'R1: CHAN=7 CIPHER=AES-256-GCM PSK=INCIDENT-26 [SYNC_LOCKED]\nR2: CHAN=7 CIPHER=AES-256-GCM PSK=INCIDENT-26 [SYNC_LOCKED]'
          : 'R1 (PRIMARY): CHAN=7 CIPHER=AES-256-GCM PSK=INCIDENT-26\nR2 (BACKUP):  CHAN=3 CIPHER=DES-OFB     PSK=DEFAULT_00   [DRIFT/UNENCRYPTED]',
        cyber?.repeatersSynchronized ? 'ok' : 'err',
      );
      return;
    }

    if (lower.startsWith('verify')) {
      pushLog(line, 'sys', 'soc@ot-node01:~$');
      pushLog(
        `RADAR_STAGE=${simulation?.command?.floodStageFt?.toFixed(2) ?? '2.80'}ft | RAW_COND_BENCH=${simulation?.water?.trueRawConductivityUs ?? 8900}uS/cm vs SCADA=${simulation?.water?.reportedRawConductivityUs ?? 435}uS/cm`,
        cyber?.telemetrySpoofActive ? 'err' : 'ok',
      );
      return;
    }

    if (lower.startsWith('iptables')) {
      pushLog(line, 'sys', 'soc@ot-node01:~$');
      const hasIp = line.includes('198.51.100.24');
      const hasUdp = /\budp\b/i.test(line);
      const hasPort = line.includes('47808');
      const hasDrop = /\b(DROP|REJECT)\b/i.test(line);
      if (!hasIp || !hasUdp || !hasPort || !hasDrop) {
        pushLog('iptables: rule rejected — specify -s 198.51.100.24 -p udp --dport 47808 -j DROP', 'err');
        return;
      }
      cmd('FW-OT-01', 'SYNC_SOC_STATE', { ruleStaged: true });
      pushLog('[OK] Netfilter IOC drop rule staged for 198.51.100.24 UDP/47808. Ready to quarantine compromised relay.', 'ok');
      return;
    }

    if (lower.startsWith('quarantine') || lower.startsWith('isolate')) {
      pushLog(line, 'sys', 'soc@ot-node01:~$');
      if (!cyber?.firewallRuleStaged && !cyber?.firewallRuleApplied) {
        pushLog('quarantine: aborted — stage perimeter iptables IOC drop rule before isolating relay interface.', 'err');
        return;
      }
      if (!lower.includes('edge-relay-02')) {
        pushLog('quarantine: target node rejected — inspect "show interfaces" to identify compromised relay.', 'err');
        return;
      }
      cmd('edge-relay-02', 'SYNC_SOC_STATE', { relayIsolated: true });
      pushLog('[OK] ACL pushed to edge-relay-02. Replay injection severed; SCADA telemetry stream authenticated.', 'ok');
      return;
    }

    if (lower.startsWith('radio-ctl')) {
      pushLog(line, 'sys', 'soc@ot-node01:~$');
      if (cyber?.telemetrySpoofActive) {
        pushLog('radio-ctl: blocked — contain active SCADA intrusion before pushing cryptographic keys over control bus.', 'err');
        return;
      }
      const chanOk = /--chan\s+7\b/i.test(line);
      const cipherOk = /--cipher\s+AES-256\b/i.test(line);
      const pskOk = /--psk\s+INCIDENT-26\b/i.test(line);
      if (!chanOk || !cipherOk || !pskOk) {
        pushLog('radio-ctl: key exchange failed — require --chan 7 --cipher AES-256 --psk INCIDENT-26', 'err');
        return;
      }
      cmd('RADIO-NET', 'SYNC_SOC_STATE', { radioConfigured: true });
      pushLog('[OK] Repeaters R1 & R2 synchronized on Channel 7 (AES-256-GCM / INCIDENT-26). Dispatch net online.', 'ok');
      return;
    }

    pushLog(line, 'sys', 'soc@ot-node01:~$');
    pushLog(`sh: ${line.split(' ')[0]}: command not found (type "help")`, 'err');
  };

  if (!cyber) {
    return (
      <section className="ws-card">
        <PanelHead icon={<Terminal size={19} />} name="OT SECURITY OPERATIONS CENTER" sub="HACKER · INITIALIZING SHELL" />
        <p className="ws-note">Awaiting server simulation state snapshot...</p>
      </section>
    );
  }

  return (
    <section className="ws-card ws-hacker">
      <PanelHead
        icon={<Network size={19} />}
        name="OT SOC // UNIX FORENSIC SHELL & LIVE PACKET TAP"
        sub="CYBERSECURITY ANALYST · CLI INTRUSION CONTAINMENT & CRYPTO RE-KEYING"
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

      {crisis?.commsStatus === 'restored' && cyber.repeatersSynchronized && (
        <div className="ws-complete">
          OT NETWORK & DISPATCH CRYPTO SECURED — Replay injection dropped on edge-relay-02; Repeaters R1 & R2 synchronized on Channel 7 (AES-256 / INCIDENT-26).
        </div>
      )}

      {/* LIVE WIRE TAP */}
      <div className="ws-subhead">LIVE PERIMETER PACKET TAP (eth0 · BACnet/IP)</div>
      <div className="ws-pcap-strip">
        {cyber.telemetrySpoofActive ? (
          (cyber.livePacketFeed ?? []).slice(-3).map((pkt: any, idx: number) => (
            <div key={idx} className="ws-pcap-row alert">
              <span>T+{pkt.timestampSec}s</span>
              <span>{pkt.srcIp} → {pkt.targetDevice}:47808</span>
              <span>{pkt.spoofedField}</span>
            </div>
          ))
        ) : (
          <div className="ws-pcap-row clean">
            <span>TAP CLEAN</span>
            <span>0.0.0.0/0</span>
            <span>All RTU frames signed & sequence-verified</span>
          </div>
        )}
      </div>

      {/* INTERACTIVE SHELL */}
      <div className="ws-subhead">ROOT SOC TERMINAL (TYPE COMMANDS OR CLICK TO INSERT TEMPLATE)</div>
      <div className="ws-cli-chips">
        {[
          'help',
          'tcpdump -i eth0 udp',
          'show interfaces',
          'cat /etc/radio/repeater.conf',
          'iptables -A INPUT -s 198.51.100.24 -p udp --dport 47808 -j DROP',
          'quarantine edge-relay-02',
          'radio-ctl --chan 7 --cipher AES-256 --psk INCIDENT-26',
        ].map((snippet) => (
          <button
            key={snippet}
            type="button"
            className="ws-chip-btn"
            disabled={disabled}
            onClick={() => setCliInput(snippet)}
          >
            {snippet.split(' ')[0]}
          </button>
        ))}
      </div>

      <div className="ws-terminal" role="log" aria-live="polite">
        {terminalLog.map((entry, idx) => (
          <div key={idx} className={`ws-term-block tone-${entry.tone}`}>
            {entry.prompt && <div className="ws-term-prompt">{entry.prompt} {entry.text}</div>}
            {!entry.prompt && <pre className="ws-term-out">{entry.text}</pre>}
          </div>
        ))}

        <form
          className="ws-term-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (!disabled) executeShell(cliInput);
          }}
        >
          <span className="ws-term-caret">soc@ot-node01:~$</span>
          <input
            type="text"
            value={cliInput}
            disabled={disabled}
            onChange={(e) => setCliInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowUp' && cmdHistory.length > 0) {
                e.preventDefault();
                const next = Math.min(cmdHistory.length - 1, historyIdx + 1);
                setHistoryIdx(next);
                setCliInput(cmdHistory[next]);
              } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                const next = Math.max(-1, historyIdx - 1);
                setHistoryIdx(next);
                setCliInput(next === -1 ? '' : cmdHistory[next]);
              }
            }}
            placeholder='Type command (e.g. "help", "tcpdump -i eth0 udp") and press Enter...'
          />
        </form>
      </div>
    </section>
  );
}

// ============================================================================
// 2. POWER SYSTEMS ENGINEER — INTERACTIVE ONE-LINE MIMIC & ROTATING SYNCHROSCOPE
// ============================================================================
export function EngineerWorkstation({
  crisis,
  simulation,
  disabled,
  onSimCommand,
}: WorkstationProps) {
  const [dmmArmed, setDmmArmed] = useState(false);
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
  const armedDemand = feeders.reduce((acc, f) => acc + (f.closed ? f.loadMW : 0), 0);

  const freqOk = Math.abs(gen.frequencyHz - 60.0) <= 0.1;
  const voltOk = gen.voltagePu >= 0.97 && gen.voltagePu <= 1.03;
  const phaseOk = Math.abs(gen.phaseAngleDeg) <= 5;
  const syncWindowReady = gen.running && freqOk && voltOk && phaseOk;

  return (
    <section className="ws-card ws-engineer">
      <PanelHead
        icon={<Power size={19} />}
        name="SUBSTATION SCADA // 13.8 kV ONE-LINE MIMIC & SYNCHROSCOPE"
        sub="POWER SYSTEMS ENGINEER · CLICKABLE BREAKER SYMBOLS, LOTO, DMM & PARALLELING"
      />

      <div className="ws-status-strip">
        <Readout
          label="13.8 kV MAIN BUS A"
          value={power.busEnergized ? `${power.busVoltageKV} kV LIVE` : 'DEAD (0.0 kV)'}
          status={power.busEnergized ? 'good' : 'bad'}
        />
        <Readout
          label="FEEDER DEMAND / CAP"
          value={`${armedDemand} MW / 18.0 MW`}
          status={armedDemand === 15 ? 'good' : armedDemand > 15 ? 'bad' : 'warn'}
        />
        <Readout
          label="ISOLATION / GROUND"
          value={power.earthSwitchClosed ? 'EARTHED' : power.lotoApplied ? 'LOTO LOCKED' : 'UNISOLATED'}
          status={power.earthSwitchClosed ? 'good' : power.lotoApplied ? 'warn' : 'bad'}
        />
        <Readout
          label="TURBINE GEN-1"
          value={gen.running ? `${gen.frequencyHz.toFixed(2)}Hz · ${gen.voltagePu.toFixed(2)}pu` : 'OFFLINE'}
          status={syncWindowReady ? 'good' : gen.running ? 'warn' : 'bad'}
        />
      </div>

      {crisis?.hospitalPowered && power.busEnergized && (
        <div className="ws-complete">
          MICROGRID ENERGIZED & SYNCHRONIZED — {power.busVoltageKV} kV @ {power.busFrequencyHz.toFixed(2)} Hz · Load {power.totalLoadMW} MW / Reserve {power.spinningReserveMW} MW.
        </div>
      )}

      {/* INTERACTIVE SVG ONE-LINE DIAGRAM */}
      <div className="ws-subhead">INTERACTIVE SUBSTATION SINGLE-LINE DIAGRAM (CLICK BREAKERS & SWITCHES DIRECTLY)</div>
      <div className="ws-mimic-wrap">
        <svg className="ws-mimic-svg" viewBox="0 0 760 310" role="img" aria-label="13.8 kV Substation Single Line Diagram">
          {/* Utility Incoming Line */}
          <line x1="130" y1="15" x2="130" y2="55" className="wire fault" />
          <text x="145" y="30" className="svg-lbl fault">UTILITY 13.8kV IN (PH-C FAULT)</text>

          {/* 52-EF1 Breaker Symbol */}
          <g
            className="svg-clickable"
            onClick={() => !disabled && cmd('52-EF1', ef1.closed ? 'OPEN_BREAKER' : 'CLOSE_BREAKER')}
          >
            <rect x="95" y="55" width="70" height="36" rx="4" className={`brk-box ${ef1.closed ? 'closed fault' : 'open'}`} />
            <text x="130" y="77" textAnchor="middle" className="svg-brk-txt">52-EF1</text>
          </g>
          <line x1="130" y1="91" x2="130" y2="112" className={`wire ${ef1.closed ? 'fault' : 'dead'}`} />

          {/* DS-EF1 Isolator Symbol */}
          <g
            className="svg-clickable"
            onClick={() => !disabled && cmd('DS-EF1', 'TOGGLE_DISCONNECTOR')}
          >
            <rect x="95" y="112" width="70" height="28" rx="4" className={`brk-box ${power.disconnectorOpen ? 'open' : 'closed'}`} />
            <text x="130" y="130" textAnchor="middle" className="svg-brk-txt">
              {power.disconnectorOpen ? 'DS-EF1 OPEN' : 'DS-EF1 CLSD'}
            </text>
          </g>
          <line x1="130" y1="140" x2="130" y2="175" className="wire dead" />

          {/* Earth Switch ES-EF1 */}
          <g
            className="svg-clickable"
            onClick={() => !disabled && cmd('ES-EF1', 'TOGGLE_EARTH_SWITCH', { apply: !power.earthSwitchClosed })}
          >
            <line x1="130" y1="155" x2="72" y2="155" className={`wire ${power.earthSwitchClosed ? 'earthed' : 'dead'}`} />
            <rect x="14" y="141" width="58" height="28" rx="4" className={`brk-box ${power.earthSwitchClosed ? 'earthed' : 'open'}`} />
            <text x="43" y="159" textAnchor="middle" className="svg-brk-txt">ES-EF1</text>
          </g>

          {/* Bus Tie 52-BT1 */}
          <line x1="340" y1="15" x2="340" y2="55" className={`wire ${bt1.closed ? 'warn' : 'dead'}`} />
          <text x="355" y="30" className="svg-lbl">BUS B TIE</text>
          <g
            className="svg-clickable"
            onClick={() => !disabled && cmd('52-BT1', bt1.closed ? 'OPEN_BREAKER' : 'CLOSE_BREAKER')}
          >
            <rect x="305" y="55" width="70" height="36" rx="4" className={`brk-box ${bt1.closed ? 'closed warn' : 'open'}`} />
            <text x="340" y="77" textAnchor="middle" className="svg-brk-txt">52-BT1</text>
          </g>
          <line x1="340" y1="91" x2="340" y2="175" className={`wire ${bt1.closed ? 'warn' : 'dead'}`} />

          {/* Generator GEN-1 & 52-G1 */}
          <circle cx="590" cy="40" r="22" className={`gen-circle ${gen.running ? 'running' : ''}`} />
          <text x="590" y="45" textAnchor="middle" className="svg-brk-txt">G1</text>
          <text x="622" y="36" className="svg-lbl">18MW TURBINE</text>
          <text x="622" y="50" className="svg-lbl">{gen.running ? `${gen.frequencyHz.toFixed(1)}Hz` : 'OFFLINE'}</text>
          <line x1="590" y1="62" x2="590" y2="85" className={`wire ${gen.running ? 'live' : 'dead'}`} />
          <g
            className="svg-clickable"
            onClick={() => !disabled && cmd('52-G1', g1.closed ? 'OPEN_BREAKER' : 'CLOSE_BREAKER')}
          >
            <rect x="555" y="85" width="70" height="36" rx="4" className={`brk-box ${g1.closed ? 'closed live' : g1.faulted ? 'fault' : 'open'}`} />
            <text x="590" y="107" textAnchor="middle" className="svg-brk-txt">52-G1</text>
          </g>
          <line x1="590" y1="121" x2="590" y2="175" className={`wire ${power.busEnergized ? 'live' : 'dead'}`} />

          {/* MAIN BUS A */}
          <rect x="45" y="175" width="670" height="10" rx="4" className={`main-bus ${power.busEnergized ? 'live' : 'dead'}`} />
          <text x="50" y="169" className="svg-lbl">13.8 kV MAIN BUS A ({power.busEnergized ? 'ENERGIZED' : 'DEAD'})</text>

          {/* 4 Outgoing Load Feeders */}
          {feeders.map((fb, idx) => {
            const x = 115 + idx * 175;
            return (
              <g key={fb.id}>
                <line x1={x} y1="185" x2={x} y2="215" className={`wire ${power.busEnergized && fb.closed ? 'live' : 'dead'}`} />
                <g
                  className="svg-clickable"
                  onClick={() => !disabled && !power.loadSheetLocked && cmd(fb.id, fb.closed ? 'OPEN_BREAKER' : 'CLOSE_BREAKER')}
                >
                  <rect
                    x={x - 42}
                    y="215"
                    width="84"
                    height="36"
                    rx="4"
                    className={`brk-box ${fb.closed ? (power.busEnergized ? 'closed live' : 'closed warn') : 'open'}`}
                  />
                  <text x={x} y="237" textAnchor="middle" className="svg-brk-txt">{fb.id}</text>
                </g>
                <text x={x} y="268" textAnchor="middle" className="svg-lbl">{fb.id.replace('52-', '')} ({fb.loadMW}MW)</text>
                <text x={x} y="282" textAnchor="middle" className="svg-lbl">
                  {fb.closed ? 'ARMED' : 'SHED'}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* TWO-COLUMN BENCH: LEFT = LOTO & FLUKE DMM | RIGHT = ROTATING SYNCHROSCOPE */}
      <div className="ws-map-grid">
        <div className="ws-operation-step">
          <div className="ws-subhead" style={{ border: 'none', padding: 0, margin: 0 }}>LOTO & LIVE-DEAD-LIVE FLUKE DMM</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            <button
              type="button"
              className={`ws-secondary-action ${power.lotoApplied ? 'selected' : ''}`}
              disabled={disabled || ef1.closed || bt1.closed || !power.disconnectorOpen}
              onClick={() => cmd('LOTO-EF1', 'TOGGLE_LOTO')}
            >
              <Lock size={13} /> {power.lotoApplied ? 'LOTO LOCKED' : 'APPLY LOTO'}
            </button>
            <button
              type="button"
              className={`ws-secondary-action ${dmmArmed ? 'selected' : ''}`}
              disabled={disabled || !power.lotoApplied}
              onClick={() => {
                setDmmArmed(true);
                cmd('DMM-04', 'PROVE_METER');
              }}
            >
              <Gauge size={13} /> {power.meterProvedAfter ? 'DMM PROVED' : power.meterProvedBefore ? 'RE-PROVE 120V' : 'PROVE DMM (120V)'}
            </button>
          </div>

          <div style={{ display: 'flex', gap: 6 }}>
            {(['A', 'B', 'C'] as const).map((ph) => {
              const v = power.phaseReadingsVac[ph];
              return (
                <button
                  key={ph}
                  type="button"
                  className={`ws-secondary-action ${v !== undefined && v < 10 ? 'selected' : ''}`}
                  disabled={disabled || !power.meterProvedBefore}
                  onClick={() => cmd('DMM-04', 'MEASURE_PHASE', { phase: ph })}
                >
                  Ø{ph}: {v !== undefined ? `${v.toFixed(1)}V` : 'PROBE'}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            className={`ws-secondary-action ${power.loadSheetLocked ? 'selected' : ''}`}
            disabled={disabled || !power.earthSwitchClosed || power.loadSheetLocked}
            onClick={() => cmd('LOAD-BUS', 'LOCK_LOAD_SHEET')}
          >
            {power.loadSheetLocked ? '15 MW LOAD SHEET LOCKED' : `LOCK FEEDER SCHEDULE (${armedDemand} MW)`}
          </button>
        </div>

        {/* LIVE ROTATING SYNCHROSCOPE */}
        <div className="ws-operation-step">
          <div className="ws-subhead" style={{ border: 'none', padding: 0, margin: 0 }}>TURBINE GEN-1 & SYNCHROSCOPE</div>
          <div className="ws-synchro-row">
            <svg width="86" height="86" viewBox="0 0 100 100" className="ws-synchro-dial">
              <circle cx="50" cy="50" r="44" fill="#050a0e" stroke="#243542" strokeWidth="3" />
              <path d="M 45 7 L 55 7 L 50 16 Z" fill="#34d399" />
              <line
                x1="50"
                y1="50"
                x2="50"
                y2="14"
                stroke={phaseOk ? '#34d399' : '#fbbf24'}
                strokeWidth="3"
                strokeLinecap="round"
                transform={`rotate(${gen.phaseAngleDeg} 50 50)`}
              />
              <circle cx="50" cy="50" r="5" fill="#00cfe8" />
            </svg>

            <div className="ws-synchro-metrics">
              <div>FREQ: <strong style={{ color: freqOk ? '#34d399' : '#fbbf24' }}>{gen.frequencyHz.toFixed(2)} Hz</strong> (59.9–60.1)</div>
              <div>VOLT: <strong style={{ color: voltOk ? '#34d399' : '#fbbf24' }}>{gen.voltagePu.toFixed(2)} pu</strong> (0.97–1.03)</div>
              <div>PHASE: <strong style={{ color: phaseOk ? '#34d399' : '#fbbf24' }}>{gen.phaseAngleDeg.toFixed(1)}°</strong> (±5°)</div>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
            {!gen.running ? (
              <button
                type="button"
                className="ws-primary-action"
                disabled={disabled || !power.loadSheetLocked}
                onClick={() => cmd('GEN-1', 'START_GENERATOR')}
              >
                START & EXCITE GEN-1
              </button>
            ) : (
              <>
                <button type="button" className="ws-chip-btn" disabled={disabled} onClick={() => cmd('GEN-1', 'TUNE_GENERATOR', { frequencyHz: Number((gen.frequencyHz + 0.2).toFixed(2)) })}>+0.2Hz</button>
                <button type="button" className="ws-chip-btn" disabled={disabled} onClick={() => cmd('GEN-1', 'TUNE_GENERATOR', { frequencyHz: Number((gen.frequencyHz - 0.1).toFixed(2)) })}>-0.1Hz</button>
                <button type="button" className="ws-chip-btn" disabled={disabled} onClick={() => cmd('GEN-1', 'TUNE_GENERATOR', { voltagePu: Number((gen.voltagePu + 0.03).toFixed(2)) })}>+0.03pu</button>
                <button type="button" className="ws-chip-btn" disabled={disabled} onClick={() => cmd('GEN-1', 'TUNE_GENERATOR', { voltagePu: Number((gen.voltagePu - 0.02).toFixed(2)) })}>-0.02pu</button>
                <button type="button" className="ws-chip-btn" disabled={disabled} onClick={() => cmd('GEN-1', 'TUNE_GENERATOR', { syncPhase: true })}>SYNC Ø</button>
                <button
                  type="button"
                  className="ws-primary-action"
                  disabled={disabled || g1.closed || g1.lockoutRemainingSec > 0}
                  onClick={() => cmd('52-G1', 'CLOSE_BREAKER')}
                >
                  {g1.lockoutRemainingSec > 0 ? `LOCKOUT ${g1.lockoutRemainingSec}s` : 'CLOSE 52-G1'}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// 3. WATER QUALITY TECHNICIAN — ANIMATED P&ID SCHEMATIC & QA LAB BENCH
// ============================================================================
export function TechnicianWorkstation({
  crisis,
  simulation,
  disabled,
  onSimCommand,
}: WorkstationProps) {
  const [sampleId, setSampleId] = useState('');
  const [sealNumber, setSealNumber] = useState('');
  const [condLow, setCondLow] = useState('');
  const [condHigh, setCondHigh] = useState('');
  const [turbZero, setTurbZero] = useState('');
  const [turbSpan, setTurbSpan] = useState('');
  const [ph4, setPh4] = useState('');
  const [ph7, setPh7] = useState('');
  const [pumpIndex, setPumpIndex] = useState(50);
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

  return (
    <section className="ws-card ws-technician">
      <PanelHead
        icon={<FlaskConical size={19} />}
        name="WATER TREATMENT P&ID // HYDRAULIC MIMIC & QA ANALYTICAL BENCH"
        sub="WATER QUALITY TECHNICIAN · CLICKABLE VALVES, PUMP VFD & LAB CERTIFICATION"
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

      {crisis?.waterStatus === 'safe' && water.releaseAuthorized && xv305?.open && (
        <div className="ws-complete">
          POTABLE WATER CERTIFIED & ONLINE — Clearwell turbidity {water.trueTurbidityNtu} NTU, free Cl2 {water.trueChlorineMgL} mg/L, pH {water.truePh}. Distribution header XV-305 open.
        </div>
      )}

      {/* INTERACTIVE SVG P&ID SCHEMATIC */}
      <div className="ws-subhead">INTERACTIVE PLANT P&ID (CLICK VALVES TO ACTUATE · TUNE PUMP VFD)</div>
      <div className="ws-mimic-wrap">
        <svg className="ws-mimic-svg" viewBox="0 0 760 210" role="img" aria-label="Water Treatment Plant P&ID">
          <text x="16" y="42" className="svg-lbl fault">RAW RIVER INTAKE (CONTAMINATED)</text>
          <line x1="20" y1="56" x2="115" y2="56" className="wire fault" />
          <g className="svg-clickable" onClick={() => !disabled && cmd('XV-101', 'SET_VALVE', { open: !xv101.open })}>
            <rect x="115" y="40" width="76" height="32" rx="4" className={`brk-box ${xv101.open ? 'closed fault' : 'open'}`} />
            <text x="153" y="60" textAnchor="middle" className="svg-brk-txt">XV-101 {xv101.open ? 'OPEN' : 'SHUT'}</text>
          </g>
          <line x1="191" y1="56" x2="275" y2="56" className={`wire ${xv101.open ? 'fault' : 'dead'}`} />

          <text x="16" y="132" className="svg-lbl">CLEAN RESERVOIR BYPASS</text>
          <line x1="20" y1="146" x2="115" y2="146" className="wire live" />
          <g className="svg-clickable" onClick={() => !disabled && cmd('XV-202', 'SET_VALVE', { open: !xv202.open })}>
            <rect x="115" y="130" width="76" height="32" rx="4" className={`brk-box ${xv202.open ? 'closed live' : 'open'}`} />
            <text x="153" y="150" textAnchor="middle" className="svg-brk-txt">XV-202 {xv202.open ? 'OPEN' : 'SHUT'}</text>
          </g>
          <line x1="191" y1="146" x2="275" y2="146" className={`wire ${xv202.open ? 'live' : 'dead'}`} />

          <line x1="275" y1="56" x2="275" y2="146" className={`wire ${xv101.open ? 'fault' : xv202.open ? 'live' : 'dead'}`} />
          <line x1="275" y1="101" x2="325" y2="101" className={`wire ${p204.running ? 'live' : 'dead'}`} />

          <circle cx="352" cy="101" r="24" className={`gen-circle ${p204.running ? 'running' : ''}`} />
          <text x="352" y="105" textAnchor="middle" className="svg-brk-txt">P-204</text>
          <text x="352" y="142" textAnchor="middle" className="svg-lbl">{p204.flowGpm} GPM</text>

          <line x1="376" y1="101" x2="430" y2="101" className={`wire ${p204.running ? 'live' : 'dead'}`} />
          <rect x="430" y="52" width="120" height="96" rx="6" className="basin-box" />
          <text x="490" y="82" textAnchor="middle" className="svg-brk-txt">CLEARWELL</text>
          <text x="490" y="102" textAnchor="middle" className="svg-lbl">LVL {water.basinLevelPct}%</text>
          <text x="490" y="120" textAnchor="middle" className="svg-lbl">{water.trueTurbidityNtu} NTU</text>

          <line x1="550" y1="101" x2="595" y2="101" className={`wire ${xv305.open ? 'live' : 'dead'}`} />
          <g
            className="svg-clickable"
            onClick={() => !disabled && water.releaseAuthorized && cmd('XV-305', 'SET_VALVE', { open: !xv305.open })}
          >
            <rect
              x="595"
              y="85"
              width="86"
              height="32"
              rx="4"
              className={`brk-box ${xv305.open ? 'closed live' : xv305.lockedOut ? 'fault' : 'open'}`}
            />
            <text x="638" y="105" textAnchor="middle" className="svg-brk-txt">XV-305 {xv305.open ? 'OPEN' : 'LOCK'}</text>
          </g>
          <line x1="681" y1="101" x2="740" y2="101" className={`wire ${xv305.open ? 'live' : 'dead'}`} />
          <text x="710" y="82" textAnchor="middle" className="svg-lbl">CITY MAIN</text>
        </svg>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', marginTop: 8 }}>
          <span style={{ fontSize: '0.76rem', color: '#9cb0bc' }}>P-204 VFD SPEED ({pumpIndex}% · Target 68–76):</span>
          <input
            type="range"
            min="0"
            max="100"
            value={pumpIndex}
            disabled={disabled || !water.powered}
            onChange={(e) => setPumpIndex(Number(e.target.value))}
            style={{ flex: 1, minWidth: 140 }}
          />
          <button
            type="button"
            className="ws-secondary-action"
            disabled={disabled || !water.powered}
            onClick={() => cmd('P-204', 'SET_PUMP', { running: pumpIndex > 0, targetFlowIndex: pumpIndex })}
          >
            APPLY VFD
          </button>
          <button
            type="button"
            className="ws-secondary-action"
            disabled={disabled || !p204.running}
            onClick={() => cmd('P-204', 'PROVE_BYPASS_FLOW')}
          >
            PROVE FLOW BAND
          </button>
        </div>
      </div>

      {/* ANALYTICAL LAB & CHEMICAL BATCHING */}
      <div className="ws-map-grid">
        <div className="ws-operation-step">
          <div className="ws-subhead" style={{ border: 'none', padding: 0, margin: 0 }}>QA BENCH CALIBRATION & CUSTODY</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
            <input placeholder="Sample ID (GC-RW-041)" value={sampleId} onChange={(e) => setSampleId(e.target.value)} disabled={disabled} />
            <input placeholder="Seal # (SEAL-8841)" value={sealNumber} onChange={(e) => setSealNumber(e.target.value)} disabled={disabled} />
            <input placeholder="Cond Low (1413)" value={condLow} onChange={(e) => setCondLow(e.target.value)} disabled={disabled} />
            <input placeholder="Cond High (12880)" value={condHigh} onChange={(e) => setCondHigh(e.target.value)} disabled={disabled} />
            <input placeholder="Turb Zero (0.0)" value={turbZero} onChange={(e) => setTurbZero(e.target.value)} disabled={disabled} />
            <input placeholder="Turb Span (20.0)" value={turbSpan} onChange={(e) => setTurbSpan(e.target.value)} disabled={disabled} />
            <input placeholder="pH Buffer 4.00" value={ph4} onChange={(e) => setPh4(e.target.value)} disabled={disabled} />
            <input placeholder="pH Buffer 7.00" value={ph7} onChange={(e) => setPh7(e.target.value)} disabled={disabled} />
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            <button type="button" className={`ws-chip-btn ${water.custodyRecord.logged ? 'active' : ''}`} disabled={disabled || water.custodyRecord.logged} onClick={() => cmd('CUSTODY', 'LOG_SAMPLE_CUSTODY', { sampleId, sealNumber })}>1. LOG CUSTODY</button>
            <button type="button" className={`ws-chip-btn ${water.calibration.allCalibrated ? 'active' : ''}`} disabled={disabled || water.calibration.allCalibrated} onClick={() => cmd('LAB-BENCH', 'CALIBRATE_BENCH', { condLow: Number(condLow), condHigh: Number(condHigh), turbZero: Number(turbZero), turbSpan: Number(turbSpan), ph4: Number(ph4), ph7: Number(ph7) })}>2. CALIBRATE BENCH</button>
            <button type="button" className={`ws-chip-btn ${water.samples.length > 0 ? 'active' : ''}`} disabled={disabled || !water.custodyRecord.logged || !water.calibration.allCalibrated} onClick={() => cmd('GC-RW-041', 'COLLECT_AND_ANALYZE_RAW')}>3. ANALYZE RAW</button>
          </div>
        </div>

        <div className="ws-operation-step">
          <div className="ws-subhead" style={{ border: 'none', padding: 0, margin: 0 }}>DISINFECTION SKID & RELEASE SIGN-OFF</div>
          <small style={{ color: '#9cb0bc' }}>
            Formula: 2.5 MG × 8.34 lb/gal × 12.0 mg/L ÷ 0.12 (12% NaOCl)
          </small>
          <div style={{ display: 'flex', gap: 6 }}>
            <select value={chemical} onChange={(e) => setChemical(e.target.value)} disabled={disabled} style={{ flex: 1 }}>
              <option value="hypochlorite">12% Sodium Hypochlorite</option>
              <option value="alum">Aluminum Sulfate</option>
            </select>
            <input type="number" placeholder="Mass (lb)" value={doseLbs} onChange={(e) => setDoseLbs(e.target.value)} style={{ width: 96 }} disabled={disabled} />
          </div>
          <button
            type="button"
            className="ws-secondary-action"
            disabled={disabled || !doseLbs || water.chemicalDoseLbs > 0}
            onClick={() => cmd('CHEM-SKID-1', 'DOSE_CHEMICAL_BATCH', { chemical, lbs: Number(doseLbs) })}
          >
            <Sliders size={13} /> INJECT CHEMICAL BATCH
          </button>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            <button type="button" className={`ws-chip-btn ${water.postAssays.turbidityRun ? 'active' : ''}`} disabled={disabled || water.chemicalDoseLbs === 0 || water.postAssays.turbidityRun} onClick={() => cmd('QA-LAB', 'RUN_POST_ASSAY', { assay: 'turbidity' })}>TURB ASSAY</button>
            <button type="button" className={`ws-chip-btn ${water.postAssays.conductivityRun ? 'active' : ''}`} disabled={disabled || water.chemicalDoseLbs === 0 || water.postAssays.conductivityRun} onClick={() => cmd('QA-LAB', 'RUN_POST_ASSAY', { assay: 'conductivity' })}>COND ASSAY</button>
            <button type="button" className={`ws-chip-btn ${water.postAssays.residualRun ? 'active' : ''}`} disabled={disabled || water.chemicalDoseLbs === 0 || water.postAssays.residualRun} onClick={() => cmd('QA-LAB', 'RUN_POST_ASSAY', { assay: 'residual' })}>CL2 ASSAY</button>
          </div>
          <button
            type="button"
            className="ws-primary-action"
            disabled={disabled || !water.postAssays.turbidityRun || !water.postAssays.conductivityRun || !water.postAssays.residualRun || water.releaseAuthorized}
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
// 4. INCIDENT COMMANDER (STRATEGIST) — TACTICAL GIS & LIVE MOVING RESCUE UNITS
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

      {crisis?.evacuationStatus === 'complete' && (
        <div className="ws-complete">
          EVACUATION ACCOUNTED FOR — {cmdState.reconciledEvacuees}/49 high-priority evacuees reconciled at North Ridge Shelter over authenticated AES-256 radio.
        </div>
      )}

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
                placeholder="Count"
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
                placeholder="Count"
                disabled={disabled}
              />
            </label>
            <label>
              Total shelter intake log
              <input
                type="number"
                min="0"
                value={shelterCount}
                onChange={(e) => setShelterCount(e.target.value)}
                placeholder="Total"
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
}<text x="50" y="169" className="svg-lbl">13.8 kV MAIN BUS A ({power.busEnergized ? 'ENERGIZED' : 'DEAD'})</text>

          {/* 4 Outgoing Load Feeders */}
          {feeders.map((fb, idx) => {
            const x = 115 + idx * 175;
            return (
              <g key={fb.id}>
                <line x1={x} y1="185" x2={x} y2="215" className={`wire ${power.busEnergized && fb.closed ? 'live' : 'dead'}`} />
                <g
                  className="svg-clickable"
                  onClick={() => !disabled && !power.loadSheetLocked && cmd(fb.id, fb.closed ? 'OPEN_BREAKER' : 'CLOSE_BREAKER')}
                >
                  <rect
                    x={x - 42}
                    y="215"
                    width="84"
                    height="36"
                    rx="4"
                    className={`brk-box ${fb.closed ? (power.busEnergized ? 'closed live' : 'closed warn') : 'open'}`}
                  />
                  <text x={x} y="237" textAnchor="middle" className="svg-brk-txt">{fb.id}</text>
                </g>
                <text x={x} y="268" textAnchor="middle" className="svg-lbl">{fb.id.replace('52-', '')} ({fb.loadMW}MW)</text>
                <text x={x} y="282" textAnchor="middle" className="svg-lbl">
                  {fb.closed ? 'ARMED' : 'SHED'}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* TWO-COLUMN BENCH: LEFT = LOTO & FLUKE DMM | RIGHT = ROTATING SYNCHROSCOPE */}
      <div className="ws-map-grid">
        <div className="ws-operation-step">
          <div className="ws-subhead" style={{ border: 'none', padding: 0, margin: 0 }}>LOTO & LIVE-DEAD-LIVE FLUKE DMM</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            <button
              type="button"
              className={`ws-secondary-action ${power.lotoApplied ? 'selected' : ''}`}
              disabled={disabled || ef1.closed || bt1.closed || !power.disconnectorOpen}
              onClick={() => cmd('LOTO-EF1', 'TOGGLE_LOTO')}
            >
              <Lock size={13} /> {power.lotoApplied ? 'LOTO LOCKED' : 'APPLY LOTO'}
            </button>
            <button
              type="button"
              className={`ws-secondary-action ${dmmArmed ? 'selected' : ''}`}
              disabled={disabled || !power.lotoApplied}
              onClick={() => {
                setDmmArmed(true);
                cmd('DMM-04', 'PROVE_METER');
              }}
            >
              <Gauge size={13} /> {power.meterProvedAfter ? 'DMM PROVED' : power.meterProvedBefore ? 'RE-PROVE 120V' : 'PROVE DMM (120V)'}
            </button>
          </div>

          <div style={{ display: 'flex', gap: 6 }}>
            {(['A', 'B', 'C'] as const).map((ph) => {
              const v = power.phaseReadingsVac[ph];
              return (
                <button
                  key={ph}
                  type="button"
                  className={`ws-secondary-action ${v !== undefined && v < 10 ? 'selected' : ''}`}
                  disabled={disabled || !power.meterProvedBefore}
                  onClick={() => cmd('DMM-04', 'MEASURE_PHASE', { phase: ph })}
                >
                  Ø{ph}: {v !== undefined ? `${v.toFixed(1)}V` : 'PROBE'}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            className={`ws-secondary-action ${power.loadSheetLocked ? 'selected' : ''}`}
            disabled={disabled || !power.earthSwitchClosed || power.loadSheetLocked}
            onClick={() => cmd('LOAD-BUS', 'LOCK_LOAD_SHEET')}
          >
            {power.loadSheetLocked ? '15 MW LOAD SHEET LOCKED' : `LOCK FEEDER SCHEDULE (${armedDemand} MW)`}
          </button>
        </div>

        {/* LIVE ROTATING SYNCHROSCOPE */}
        <div className="ws-operation-step">
          <div className="ws-subhead" style={{ border: 'none', padding: 0, margin: 0 }}>TURBINE GEN-1 & SYNCHROSCOPE</div>
          <div className="ws-synchro-row">
            <svg width="86" height="86" viewBox="0 0 100 100" className="ws-synchro-dial">
              <circle cx="50" cy="50" r="44" fill="#050a0e" stroke="#243542" strokeWidth="3" />
              <path d="M 45 7 L 55 7 L 50 16 Z" fill="#34d399" />
              <line
                x1="50"
                y1="50"
                x2="50"
                y2="14"
                stroke={phaseOk ? '#34d399' : '#fbbf24'}
                strokeWidth="3"
                strokeLinecap="round"
                transform={`rotate(${gen.phaseAngleDeg} 50 50)`}
              />
              <circle cx="50" cy="50" r="5" fill="#00cfe8" />
            </svg>

            <div className="ws-synchro-metrics">
              <div>FREQ: <strong style={{ color: freqOk ? '#34d399' : '#fbbf24' }}>{gen.frequencyHz.toFixed(2)} Hz</strong> (59.9–60.1)</div>
              <div>VOLT: <strong style={{ color: voltOk ? '#34d399' : '#fbbf24' }}>{gen.voltagePu.toFixed(2)} pu</strong> (0.97–1.03)</div>
              <div>PHASE: <strong style={{ color: phaseOk ? '#34d399' : '#fbbf24' }}>{gen.phaseAngleDeg.toFixed(1)}°</strong> (±5°)</div>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
            {!gen.running ? (
              <button
                type="button"
                className="ws-primary-action"
                disabled={disabled || !power.loadSheetLocked}
                onClick={() => cmd('GEN-1', 'START_GENERATOR')}
              >
                START & EXCITE GEN-1
              </button>
            ) : (
              <>
                <button type="button" className="ws-chip-btn" disabled={disabled} onClick={() => cmd('GEN-1', 'TUNE_GENERATOR', { frequencyHz: Number((gen.frequencyHz + 0.2).toFixed(2)) })}>+0.2Hz</button>
                <button type="button" className="ws-chip-btn" disabled={disabled} onClick={() => cmd('GEN-1', 'TUNE_GENERATOR', { frequencyHz: Number((gen.frequencyHz - 0.1).toFixed(2)) })}>-0.1Hz</button>
                <button type="button" className="ws-chip-btn" disabled={disabled} onClick={() => cmd('GEN-1', 'TUNE_GENERATOR', { voltagePu: Number((gen.voltagePu + 0.03).toFixed(2)) })}>+0.03pu</button>
                <button type="button" className="ws-chip-btn" disabled={disabled} onClick={() => cmd('GEN-1', 'TUNE_GENERATOR', { voltagePu: Number((gen.voltagePu - 0.02).toFixed(2)) })}>-0.02pu</button>
                <button type="button" className="ws-chip-btn" disabled={disabled} onClick={() => cmd('GEN-1', 'TUNE_GENERATOR', { syncPhase: true })}>SYNC Ø</button>
                <button
                  type="button"
                  className="ws-primary-action"
                  disabled={disabled || g1.closed || g1.lockoutRemainingSec > 0}
                  onClick={() => cmd('52-G1', 'CLOSE_BREAKER')}
                >
                  {g1.lockoutRemainingSec > 0 ? `LOCKOUT ${g1.lockoutRemainingSec}s` : 'CLOSE 52-G1'}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// 3. WATER QUALITY TECHNICIAN — ANIMATED P&ID SCHEMATIC & QA LAB BENCH
// ============================================================================
export function TechnicianWorkstation({
  crisis,
  simulation,
  disabled,
  onSimCommand,
}: WorkstationProps) {
  const [sampleId, setSampleId] = useState('');
  const [sealNumber, setSealNumber] = useState('');
  const [condLow, setCondLow] = useState('');
  const [condHigh, setCondHigh] = useState('');
  const [turbZero, setTurbZero] = useState('');
  const [turbSpan, setTurbSpan] = useState('');
  const [ph4, setPh4] = useState('');
  const [ph7, setPh7] = useState('');
  const [pumpIndex, setPumpIndex] = useState(50);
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

  return (
    <section className="ws-card ws-technician">
      <PanelHead
        icon={<FlaskConical size={19} />}
        name="WATER TREATMENT P&ID // HYDRAULIC MIMIC & QA ANALYTICAL BENCH"
        sub="WATER QUALITY TECHNICIAN · CLICKABLE VALVES, PUMP VFD & LAB CERTIFICATION"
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

      {crisis?.waterStatus === 'safe' && water.releaseAuthorized && xv305?.open && (
        <div className="ws-complete">
          POTABLE WATER CERTIFIED & ONLINE — Clearwell turbidity {water.trueTurbidityNtu} NTU, free Cl2 {water.trueChlorineMgL} mg/L, pH {water.truePh}. Distribution header XV-305 open.
        </div>
      )}

      {/* INTERACTIVE SVG P&ID SCHEMATIC */}
      <div className="ws-subhead">INTERACTIVE PLANT P&ID (CLICK VALVES TO ACTUATE · TUNE PUMP VFD)</div>
      <div className="ws-mimic-wrap">
        <svg className="ws-mimic-svg" viewBox="0 0 760 210" role="img" aria-label="Water Treatment Plant P&ID">
          <text x="16" y="42" className="svg-lbl fault">RAW RIVER INTAKE (CONTAMINATED)</text>
          <line x1="20" y1="56" x2="115" y2="56" className="wire fault" />
          <g className="svg-clickable" onClick={() => !disabled && cmd('XV-101', 'SET_VALVE', { open: !xv101.open })}>
            <rect x="115" y="40" width="76" height="32" rx="4" className={`brk-box ${xv101.open ? 'closed fault' : 'open'}`} />
            <text x="153" y="60" textAnchor="middle" className="svg-brk-txt">XV-101 {xv101.open ? 'OPEN' : 'SHUT'}</text>
          </g>
          <line x1="191" y1="56" x2="275" y2="56" className={`wire ${xv101.open ? 'fault' : 'dead'}`} />

          <text x="16" y="132" className="svg-lbl">CLEAN RESERVOIR BYPASS</text>
          <line x1="20" y1="146" x2="115" y2="146" className="wire live" />
          <g className="svg-clickable" onClick={() => !disabled && cmd('XV-202', 'SET_VALVE', { open: !xv202.open })}>
            <rect x="115" y="130" width="76" height="32" rx="4" className={`brk-box ${xv202.open ? 'closed live' : 'open'}`} />
            <text x="153" y="150" textAnchor="middle" className="svg-brk-txt">XV-202 {xv202.open ? 'OPEN' : 'SHUT'}</text>
          </g>
          <line x1="191" y1="146" x2="275" y2="146" className={`wire ${xv202.open ? 'live' : 'dead'}`} />

          <line x1="275" y1="56" x2="275" y2="146" className={`wire ${xv101.open ? 'fault' : xv202.open ? 'live' : 'dead'}`} />
          <line x1="275" y1="101" x2="325" y2="101" className={`wire ${p204.running ? 'live' : 'dead'}`} />

          <circle cx="352" cy="101" r="24" className={`gen-circle ${p204.running ? 'running' : ''}`} />
          <text x="352" y="105" textAnchor="middle" className="svg-brk-txt">P-204</text>
          <text x="352" y="142" textAnchor="middle" className="svg-lbl">{p204.flowGpm} GPM</text>

          <line x1="376" y1="101" x2="430" y2="101" className={`wire ${p204.running ? 'live' : 'dead'}`} />
          <rect x="430" y="52" width="120" height="96" rx="6" className="basin-box" />
          <text x="490" y="82" textAnchor="middle" className="svg-brk-txt">CLEARWELL</text>
          <text x="490" y="102" textAnchor="middle" className="svg-lbl">LVL {water.basinLevelPct}%</text>
          <text x="490" y="120" textAnchor="middle" className="svg-lbl">{water.trueTurbidityNtu} NTU</text>

          <line x1="550" y1="101" x2="595" y2="101" className={`wire ${xv305.open ? 'live' : 'dead'}`} />
          <g
            className="svg-clickable"
            onClick={() => !disabled && water.releaseAuthorized && cmd('XV-305', 'SET_VALVE', { open: !xv305.open })}
          >
            <rect
              x="595"
              y="85"
              width="86"
              height="32"
              rx="4"
              className={`brk-box ${xv305.open ? 'closed live' : xv305.lockedOut ? 'fault' : 'open'}`}
            />
            <text x="638" y="105" textAnchor="middle" className="svg-brk-txt">XV-305 {xv305.open ? 'OPEN' : 'LOCK'}</text>
          </g>
          <line x1="681" y1="101" x2="740" y2="101" className={`wire ${xv305.open ? 'live' : 'dead'}`} />
          <text x="710" y="82" textAnchor="middle" className="svg-lbl">CITY MAIN</text>
        </svg>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', marginTop: 8 }}>
          <span style={{ fontSize: '0.76rem', color: '#9cb0bc' }}>P-204 VFD SPEED ({pumpIndex}% · Target 68–76):</span>
          <input
            type="range"
            min="0"
            max="100"
            value={pumpIndex}
            disabled={disabled || !water.powered}
            onChange={(e) => setPumpIndex(Number(e.target.value))}
            style={{ flex: 1, minWidth: 140 }}
          />
          <button
            type="button"
            className="ws-secondary-action"
            disabled={disabled || !water.powered}
            onClick={() => cmd('P-204', 'SET_PUMP', { running: pumpIndex > 0, targetFlowIndex: pumpIndex })}
          >
            APPLY VFD
          </button>
          <button
            type="button"
            className="ws-secondary-action"
            disabled={disabled || !p204.running}
            onClick={() => cmd('P-204', 'PROVE_BYPASS_FLOW')}
          >
            PROVE FLOW BAND
          </button>
        </div>
      </div>

      {/* ANALYTICAL LAB & CHEMICAL BATCHING */}
      <div className="ws-map-grid">
        <div className="ws-operation-step">
          <div className="ws-subhead" style={{ border: 'none', padding: 0, margin: 0 }}>QA BENCH CALIBRATION & CUSTODY</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
            <input placeholder="Sample ID (GC-RW-041)" value={sampleId} onChange={(e) => setSampleId(e.target.value)} disabled={disabled} />
            <input placeholder="Seal # (SEAL-8841)" value={sealNumber} onChange={(e) => setSealNumber(e.target.value)} disabled={disabled} />
            <input placeholder="Cond Low (1413)" value={condLow} onChange={(e) => setCondLow(e.target.value)} disabled={disabled} />
            <input placeholder="Cond High (12880)" value={condHigh} onChange={(e) => setCondHigh(e.target.value)} disabled={disabled} />
            <input placeholder="Turb Zero (0.0)" value={turbZero} onChange={(e) => setTurbZero(e.target.value)} disabled={disabled} />
            <input placeholder="Turb Span (20.0)" value={turbSpan} onChange={(e) => setTurbSpan(e.target.value)} disabled={disabled} />
            <input placeholder="pH Buffer 4.00" value={ph4} onChange={(e) => setPh4(e.target.value)} disabled={disabled} />
            <input placeholder="pH Buffer 7.00" value={ph7} onChange={(e) => setPh7(e.target.value)} disabled={disabled} />
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            <button type="button" className={`ws-chip-btn ${water.custodyRecord.logged ? 'active' : ''}`} disabled={disabled || water.custodyRecord.logged} onClick={() => cmd('CUSTODY', 'LOG_SAMPLE_CUSTODY', { sampleId, sealNumber })}>1. LOG CUSTODY</button>
            <button type="button" className={`ws-chip-btn ${water.calibration.allCalibrated ? 'active' : ''}`} disabled={disabled || water.calibration.allCalibrated} onClick={() => cmd('LAB-BENCH', 'CALIBRATE_BENCH', { condLow: Number(condLow), condHigh: Number(condHigh), turbZero: Number(turbZero), turbSpan: Number(turbSpan), ph4: Number(ph4), ph7: Number(ph7) })}>2. CALIBRATE BENCH</button>
            <button type="button" className={`ws-chip-btn ${water.samples.length > 0 ? 'active' : ''}`} disabled={disabled || !water.custodyRecord.logged || !water.calibration.allCalibrated} onClick={() => cmd('GC-RW-041', 'COLLECT_AND_ANALYZE_RAW')}>3. ANALYZE RAW</button>
          </div>
        </div>

        <div className="ws-operation-step">
          <div className="ws-subhead" style={{ border: 'none', padding: 0, margin: 0 }}>DISINFECTION SKID & RELEASE SIGN-OFF</div>
          <small style={{ color: '#9cb0bc' }}>
            Formula: 2.5 MG × 8.34 lb/gal × 12.0 mg/L ÷ 0.12 (12% NaOCl)
          </small>
          <div style={{ display: 'flex', gap: 6 }}>
            <select value={chemical} onChange={(e) => setChemical(e.target.value)} disabled={disabled} style={{ flex: 1 }}>
              <option value="hypochlorite">12% Sodium Hypochlorite</option>
              <option value="alum">Aluminum Sulfate</option>
            </select>
            <input type="number" placeholder="Mass (lb)" value={doseLbs} onChange={(e) => setDoseLbs(e.target.value)} style={{ width: 96 }} disabled={disabled} />
          </div>
          <button
            type="button"
            className="ws-secondary-action"
            disabled={disabled || !doseLbs || water.chemicalDoseLbs > 0}
            onClick={() => cmd('CHEM-SKID-1', 'DOSE_CHEMICAL_BATCH', { chemical, lbs: Number(doseLbs) })}
          >
            <Sliders size={13} /> INJECT CHEMICAL BATCH
          </button>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            <button type="button" className={`ws-chip-btn ${water.postAssays.turbidityRun ? 'active' : ''}`} disabled={disabled || water.chemicalDoseLbs === 0 || water.postAssays.turbidityRun} onClick={() => cmd('QA-LAB', 'RUN_POST_ASSAY', { assay: 'turbidity' })}>TURB ASSAY</button>
            <button type="button" className={`ws-chip-btn ${water.postAssays.conductivityRun ? 'active' : ''}`} disabled={disabled || water.chemicalDoseLbs === 0 || water.postAssays.conductivityRun} onClick={() => cmd('QA-LAB', 'RUN_POST_ASSAY', { assay: 'conductivity' })}>COND ASSAY</button>
            <button type="button" className={`ws-chip-btn ${water.postAssays.residualRun ? 'active' : ''}`} disabled={disabled || water.chemicalDoseLbs === 0 || water.postAssays.residualRun} onClick={() => cmd('QA-LAB', 'RUN_POST_ASSAY', { assay: 'residual' })}>CL2 ASSAY</button>
          </div>
          <button
            type="button"
            className="ws-primary-action"
            disabled={disabled || !water.postAssays.turbidityRun || !water.postAssays.conductivityRun || !water.postAssays.residualRun || water.releaseAuthorized}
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
// 4. INCIDENT COMMANDER (STRATEGIST) — TACTICAL GIS & LIVE MOVING RESCUE UNITS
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

      {crisis?.evacuationStatus === 'complete' && (
        <div className="ws-complete">
          EVACUATION ACCOUNTED FOR — {cmdState.reconciledEvacuees}/49 high-priority evacuees reconciled at North Ridge Shelter over authenticated AES-256 radio.
        </div>
      )}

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
                placeholder="Count"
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
                placeholder="Count"
                disabled={disabled}
              />
            </label>
            <label>
              Total shelter intake log
              <input
                type="number"
                min="0"
                value={shelterCount}
                onChange={(e) => setShelterCount(e.target.value)}
                placeholder="Total"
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
}<text x="50" y="169" className="svg-lbl">13.8 kV MAIN BUS A ({power.busEnergized ? 'ENERGIZED' : 'DEAD'})</text>

          {/* 4 Outgoing Load Feeders */}
          {feeders.map((fb, idx) => {
            const x = 115 + idx * 175;
            return (
              <g key={fb.id}>
                <line x1={x} y1="185" x2={x} y2="215" className={`wire ${power.busEnergized && fb.closed ? 'live' : 'dead'}`} />
                <g
                  className="svg-clickable"
                  onClick={() => !disabled && !power.loadSheetLocked && cmd(fb.id, fb.closed ? 'OPEN_BREAKER' : 'CLOSE_BREAKER')}
                >
                  <rect
                    x={x - 42}
                    y="215"
                    width="84"
                    height="36"
                    rx="4"
                    className={`brk-box ${fb.closed ? (power.busEnergized ? 'closed live' : 'closed warn') : 'open'}`}
                  />
                  <text x={x} y="237" textAnchor="middle" className="svg-brk-txt">{fb.id}</text>
                </g>
                <text x={x} y="268" textAnchor="middle" className="svg-lbl">{fb.id.replace('52-', '')} ({fb.loadMW}MW)</text>
                <text x={x} y="282" textAnchor="middle" className="svg-lbl">
                  {fb.closed ? 'ARMED' : 'SHED'}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* TWO-COLUMN BENCH: LEFT = LOTO & FLUKE DMM | RIGHT = ROTATING SYNCHROSCOPE */}
      <div className="ws-map-grid">
        <div className="ws-operation-step">
          <div className="ws-subhead" style={{ border: 'none', padding: 0, margin: 0 }}>LOTO & LIVE-DEAD-LIVE FLUKE DMM</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            <button
              type="button"
              className={`ws-secondary-action ${power.lotoApplied ? 'selected' : ''}`}
              disabled={disabled || ef1.closed || bt1.closed || !power.disconnectorOpen}
              onClick={() => cmd('LOTO-EF1', 'TOGGLE_LOTO')}
            >
              <Lock size={13} /> {power.lotoApplied ? 'LOTO LOCKED' : 'APPLY LOTO'}
            </button>
            <button
              type="button"
              className={`ws-secondary-action ${dmmArmed ? 'selected' : ''}`}
              disabled={disabled || !power.lotoApplied}
              onClick={() => {
                setDmmArmed(true);
                cmd('DMM-04', 'PROVE_METER');
              }}
            >
              <Gauge size={13} /> {power.meterProvedAfter ? 'DMM PROVED' : power.meterProvedBefore ? 'RE-PROVE 120V' : 'PROVE DMM (120V)'}
            </button>
          </div>

          <div style={{ display: 'flex', gap: 6 }}>
            {(['A', 'B', 'C'] as const).map((ph) => {
              const v = power.phaseReadingsVac[ph];
              return (
                <button
                  key={ph}
                  type="button"
                  className={`ws-secondary-action ${v !== undefined && v < 10 ? 'selected' : ''}`}
                  disabled={disabled || !power.meterProvedBefore}
                  onClick={() => cmd('DMM-04', 'MEASURE_PHASE', { phase: ph })}
                >
                  Ø{ph}: {v !== undefined ? `${v.toFixed(1)}V` : 'PROBE'}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            className={`ws-secondary-action ${power.loadSheetLocked ? 'selected' : ''}`}
            disabled={disabled || !power.earthSwitchClosed || power.loadSheetLocked}
            onClick={() => cmd('LOAD-BUS', 'LOCK_LOAD_SHEET')}
          >
            {power.loadSheetLocked ? '15 MW LOAD SHEET LOCKED' : `LOCK FEEDER SCHEDULE (${armedDemand} MW)`}
          </button>
        </div>

        {/* LIVE ROTATING SYNCHROSCOPE */}
        <div className="ws-operation-step">
          <div className="ws-subhead" style={{ border: 'none', padding: 0, margin: 0 }}>TURBINE GEN-1 & SYNCHROSCOPE</div>
          <div className="ws-synchro-row">
            <svg width="86" height="86" viewBox="0 0 100 100" className="ws-synchro-dial">
              <circle cx="50" cy="50" r="44" fill="#050a0e" stroke="#243542" strokeWidth="3" />
              <path d="M 45 7 L 55 7 L 50 16 Z" fill="#34d399" />
              <line
                x1="50"
                y1="50"
                x2="50"
                y2="14"
                stroke={phaseOk ? '#34d399' : '#fbbf24'}
                strokeWidth="3"
                strokeLinecap="round"
                transform={`rotate(${gen.phaseAngleDeg} 50 50)`}
              />
              <circle cx="50" cy="50" r="5" fill="#00cfe8" />
            </svg>

            <div className="ws-synchro-metrics">
              <div>FREQ: <strong style={{ color: freqOk ? '#34d399' : '#fbbf24' }}>{gen.frequencyHz.toFixed(2)} Hz</strong> (59.9–60.1)</div>
              <div>VOLT: <strong style={{ color: voltOk ? '#34d399' : '#fbbf24' }}>{gen.voltagePu.toFixed(2)} pu</strong> (0.97–1.03)</div>
              <div>PHASE: <strong style={{ color: phaseOk ? '#34d399' : '#fbbf24' }}>{gen.phaseAngleDeg.toFixed(1)}°</strong> (±5°)</div>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
            {!gen.running ? (
              <button
                type="button"
                className="ws-primary-action"
                disabled={disabled || !power.loadSheetLocked}
                onClick={() => cmd('GEN-1', 'START_GENERATOR')}
              >
                START & EXCITE GEN-1
              </button>
            ) : (
              <>
                <button type="button" className="ws-chip-btn" disabled={disabled} onClick={() => cmd('GEN-1', 'TUNE_GENERATOR', { frequencyHz: Number((gen.frequencyHz + 0.2).toFixed(2)) })}>+0.2Hz</button>
                <button type="button" className="ws-chip-btn" disabled={disabled} onClick={() => cmd('GEN-1', 'TUNE_GENERATOR', { frequencyHz: Number((gen.frequencyHz - 0.1).toFixed(2)) })}>-0.1Hz</button>
                <button type="button" className="ws-chip-btn" disabled={disabled} onClick={() => cmd('GEN-1', 'TUNE_GENERATOR', { voltagePu: Number((gen.voltagePu + 0.03).toFixed(2)) })}>+0.03pu</button>
                <button type="button" className="ws-chip-btn" disabled={disabled} onClick={() => cmd('GEN-1', 'TUNE_GENERATOR', { voltagePu: Number((gen.voltagePu - 0.02).toFixed(2)) })}>-0.02pu</button>
                <button type="button" className="ws-chip-btn" disabled={disabled} onClick={() => cmd('GEN-1', 'TUNE_GENERATOR', { syncPhase: true })}>SYNC Ø</button>
                <button
                  type="button"
                  className="ws-primary-action"
                  disabled={disabled || g1.closed || g1.lockoutRemainingSec > 0}
                  onClick={() => cmd('52-G1', 'CLOSE_BREAKER')}
                >
                  {g1.lockoutRemainingSec > 0 ? `LOCKOUT ${g1.lockoutRemainingSec}s` : 'CLOSE 52-G1'}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// 3. WATER QUALITY TECHNICIAN — ANIMATED P&ID SCHEMATIC & QA LAB BENCH
// ============================================================================
export function TechnicianWorkstation({
  crisis,
  simulation,
  disabled,
  onSimCommand,
}: WorkstationProps) {
  const [sampleId, setSampleId] = useState('');
  const [sealNumber, setSealNumber] = useState('');
  const [condLow, setCondLow] = useState('');
  const [condHigh, setCondHigh] = useState('');
  const [turbZero, setTurbZero] = useState('');
  const [turbSpan, setTurbSpan] = useState('');
  const [ph4, setPh4] = useState('');
  const [ph7, setPh7] = useState('');
  const [pumpIndex, setPumpIndex] = useState(50);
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

  return (
    <section className="ws-card ws-technician">
      <PanelHead
        icon={<FlaskConical size={19} />}
        name="WATER TREATMENT P&ID // HYDRAULIC MIMIC & QA ANALYTICAL BENCH"
        sub="WATER QUALITY TECHNICIAN · CLICKABLE VALVES, PUMP VFD & LAB CERTIFICATION"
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

      {crisis?.waterStatus === 'safe' && water.releaseAuthorized && xv305?.open && (
        <div className="ws-complete">
          POTABLE WATER CERTIFIED & ONLINE — Clearwell turbidity {water.trueTurbidityNtu} NTU, free Cl2 {water.trueChlorineMgL} mg/L, pH {water.truePh}. Distribution header XV-305 open.
        </div>
      )}

      {/* INTERACTIVE SVG P&ID SCHEMATIC */}
      <div className="ws-subhead">INTERACTIVE PLANT P&ID (CLICK VALVES TO ACTUATE · TUNE PUMP VFD)</div>
      <div className="ws-mimic-wrap">
        <svg className="ws-mimic-svg" viewBox="0 0 760 210" role="img" aria-label="Water Treatment Plant P&ID">
          <text x="16" y="42" className="svg-lbl fault">RAW RIVER INTAKE (CONTAMINATED)</text>
          <line x1="20" y1="56" x2="115" y2="56" className="wire fault" />
          <g className="svg-clickable" onClick={() => !disabled && cmd('XV-101', 'SET_VALVE', { open: !xv101.open })}>
            <rect x="115" y="40" width="76" height="32" rx="4" className={`brk-box ${xv101.open ? 'closed fault' : 'open'}`} />
            <text x="153" y="60" textAnchor="middle" className="svg-brk-txt">XV-101 {xv101.open ? 'OPEN' : 'SHUT'}</text>
          </g>
          <line x1="191" y1="56" x2="275" y2="56" className={`wire ${xv101.open ? 'fault' : 'dead'}`} />

          <text x="16" y="132" className="svg-lbl">CLEAN RESERVOIR BYPASS</text>
          <line x1="20" y1="146" x2="115" y2="146" className="wire live" />
          <g className="svg-clickable" onClick={() => !disabled && cmd('XV-202', 'SET_VALVE', { open: !xv202.open })}>
            <rect x="115" y="130" width="76" height="32" rx="4" className={`brk-box ${xv202.open ? 'closed live' : 'open'}`} />
            <text x="153" y="150" textAnchor="middle" className="svg-brk-txt">XV-202 {xv202.open ? 'OPEN' : 'SHUT'}</text>
          </g>
          <line x1="191" y1="146" x2="275" y2="146" className={`wire ${xv202.open ? 'live' : 'dead'}`} />

          <line x1="275" y1="56" x2="275" y2="146" className={`wire ${xv101.open ? 'fault' : xv202.open ? 'live' : 'dead'}`} />
          <line x1="275" y1="101" x2="325" y2="101" className={`wire ${p204.running ? 'live' : 'dead'}`} />

          <circle cx="352" cy="101" r="24" className={`gen-circle ${p204.running ? 'running' : ''}`} />
          <text x="352" y="105" textAnchor="middle" className="svg-brk-txt">P-204</text>
          <text x="352" y="142" textAnchor="middle" className="svg-lbl">{p204.flowGpm} GPM</text>

          <line x1="376" y1="101" x2="430" y2="101" className={`wire ${p204.running ? 'live' : 'dead'}`} />
          <rect x="430" y="52" width="120" height="96" rx="6" className="basin-box" />
          <text x="490" y="82" textAnchor="middle" className="svg-brk-txt">CLEARWELL</text>
          <text x="490" y="102" textAnchor="middle" className="svg-lbl">LVL {water.basinLevelPct}%</text>
          <text x="490" y="120" textAnchor="middle" className="svg-lbl">{water.trueTurbidityNtu} NTU</text>

          <line x1="550" y1="101" x2="595" y2="101" className={`wire ${xv305.open ? 'live' : 'dead'}`} />
          <g
            className="svg-clickable"
            onClick={() => !disabled && water.releaseAuthorized && cmd('XV-305', 'SET_VALVE', { open: !xv305.open })}
          >
            <rect
              x="595"
              y="85"
              width="86"
              height="32"
              rx="4"
              className={`brk-box ${xv305.open ? 'closed live' : xv305.lockedOut ? 'fault' : 'open'}`}
            />
            <text x="638" y="105" textAnchor="middle" className="svg-brk-txt">XV-305 {xv305.open ? 'OPEN' : 'LOCK'}</text>
          </g>
          <line x1="681" y1="101" x2="740" y2="101" className={`wire ${xv305.open ? 'live' : 'dead'}`} />
          <text x="710" y="82" textAnchor="middle" className="svg-lbl">CITY MAIN</text>
        </svg>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', marginTop: 8 }}>
          <span style={{ fontSize: '0.76rem', color: '#9cb0bc' }}>P-204 VFD SPEED ({pumpIndex}% · Target 68–76):</span>
          <input
            type="range"
            min="0"
            max="100"
            value={pumpIndex}
            disabled={disabled || !water.powered}
            onChange={(e) => setPumpIndex(Number(e.target.value))}
            style={{ flex: 1, minWidth: 140 }}
          />
          <button
            type="button"
            className="ws-secondary-action"
            disabled={disabled || !water.powered}
            onClick={() => cmd('P-204', 'SET_PUMP', { running: pumpIndex > 0, targetFlowIndex: pumpIndex })}
          >
            APPLY VFD
          </button>
          <button
            type="button"
            className="ws-secondary-action"
            disabled={disabled || !p204.running}
            onClick={() => cmd('P-204', 'PROVE_BYPASS_FLOW')}
          >
            PROVE FLOW BAND
          </button>
        </div>
      </div>

      {/* ANALYTICAL LAB & CHEMICAL BATCHING */}
      <div className="ws-map-grid">
        <div className="ws-operation-step">
          <div className="ws-subhead" style={{ border: 'none', padding: 0, margin: 0 }}>QA BENCH CALIBRATION & CUSTODY</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
            <input placeholder="Sample ID (GC-RW-041)" value={sampleId} onChange={(e) => setSampleId(e.target.value)} disabled={disabled} />
            <input placeholder="Seal # (SEAL-8841)" value={sealNumber} onChange={(e) => setSealNumber(e.target.value)} disabled={disabled} />
            <input placeholder="Cond Low (1413)" value={condLow} onChange={(e) => setCondLow(e.target.value)} disabled={disabled} />
            <input placeholder="Cond High (12880)" value={condHigh} onChange={(e) => setCondHigh(e.target.value)} disabled={disabled} />
            <input placeholder="Turb Zero (0.0)" value={turbZero} onChange={(e) => setTurbZero(e.target.value)} disabled={disabled} />
            <input placeholder="Turb Span (20.0)" value={turbSpan} onChange={(e) => setTurbSpan(e.target.value)} disabled={disabled} />
            <input placeholder="pH Buffer 4.00" value={ph4} onChange={(e) => setPh4(e.target.value)} disabled={disabled} />
            <input placeholder="pH Buffer 7.00" value={ph7} onChange={(e) => setPh7(e.target.value)} disabled={disabled} />
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            <button type="button" className={`ws-chip-btn ${water.custodyRecord.logged ? 'active' : ''}`} disabled={disabled || water.custodyRecord.logged} onClick={() => cmd('CUSTODY', 'LOG_SAMPLE_CUSTODY', { sampleId, sealNumber })}>1. LOG CUSTODY</button>
            <button type="button" className={`ws-chip-btn ${water.calibration.allCalibrated ? 'active' : ''}`} disabled={disabled || water.calibration.allCalibrated} onClick={() => cmd('LAB-BENCH', 'CALIBRATE_BENCH', { condLow: Number(condLow), condHigh: Number(condHigh), turbZero: Number(turbZero), turbSpan: Number(turbSpan), ph4: Number(ph4), ph7: Number(ph7) })}>2. CALIBRATE BENCH</button>
            <button type="button" className={`ws-chip-btn ${water.samples.length > 0 ? 'active' : ''}`} disabled={disabled || !water.custodyRecord.logged || !water.calibration.allCalibrated} onClick={() => cmd('GC-RW-041', 'COLLECT_AND_ANALYZE_RAW')}>3. ANALYZE RAW</button>
          </div>
        </div>

        <div className="ws-operation-step">
          <div className="ws-subhead" style={{ border: 'none', padding: 0, margin: 0 }}>DISINFECTION SKID & RELEASE SIGN-OFF</div>
          <small style={{ color: '#9cb0bc' }}>
            Formula: 2.5 MG × 8.34 lb/gal × 12.0 mg/L ÷ 0.12 (12% NaOCl)
          </small>
          <div style={{ display: 'flex', gap: 6 }}>
            <select value={chemical} onChange={(e) => setChemical(e.target.value)} disabled={disabled} style={{ flex: 1 }}>
              <option value="hypochlorite">12% Sodium Hypochlorite</option>
              <option value="alum">Aluminum Sulfate</option>
            </select>
            <input type="number" placeholder="Mass (lb)" value={doseLbs} onChange={(e) => setDoseLbs(e.target.value)} style={{ width: 96 }} disabled={disabled} />
          </div>
          <button
            type="button"
            className="ws-secondary-action"
            disabled={disabled || !doseLbs || water.chemicalDoseLbs > 0}
            onClick={() => cmd('CHEM-SKID-1', 'DOSE_CHEMICAL_BATCH', { chemical, lbs: Number(doseLbs) })}
          >
            <Sliders size={13} /> INJECT CHEMICAL BATCH
          </button>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            <button type="button" className={`ws-chip-btn ${water.postAssays.turbidityRun ? 'active' : ''}`} disabled={disabled || water.chemicalDoseLbs === 0 || water.postAssays.turbidityRun} onClick={() => cmd('QA-LAB', 'RUN_POST_ASSAY', { assay: 'turbidity' })}>TURB ASSAY</button>
            <button type="button" className={`ws-chip-btn ${water.postAssays.conductivityRun ? 'active' : ''}`} disabled={disabled || water.chemicalDoseLbs === 0 || water.postAssays.conductivityRun} onClick={() => cmd('QA-LAB', 'RUN_POST_ASSAY', { assay: 'conductivity' })}>COND ASSAY</button>
            <button type="button" className={`ws-chip-btn ${water.postAssays.residualRun ? 'active' : ''}`} disabled={disabled || water.chemicalDoseLbs === 0 || water.postAssays.residualRun} onClick={() => cmd('QA-LAB', 'RUN_POST_ASSAY', { assay: 'residual' })}>CL2 ASSAY</button>
          </div>
          <button
            type="button"
            className="ws-primary-action"
            disabled={disabled || !water.postAssays.turbidityRun || !water.postAssays.conductivityRun || !water.postAssays.residualRun || water.releaseAuthorized}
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
// 4. INCIDENT COMMANDER (STRATEGIST) — TACTICAL GIS & LIVE MOVING RESCUE UNITS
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

      {crisis?.evacuationStatus === 'complete' && (
        <div className="ws-complete">
          EVACUATION ACCOUNTED FOR — {cmdState.reconciledEvacuees}/49 high-priority evacuees reconciled at North Ridge Shelter over authenticated AES-256 radio.
        </div>
      )}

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
                placeholder="Count"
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
                placeholder="Count"
                disabled={disabled}
              />
            </label>
            <label>
              Total shelter intake log
              <input
                type="number"
                min="0"
                value={shelterCount}
                onChange={(e) => setShelterCount(e.target.value)}
                placeholder="Total"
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
