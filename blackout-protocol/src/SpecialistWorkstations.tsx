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
          <text x="50" y="169" className="svg-lbl">13.8 kV MAIN BUS A ({power.busEnergized ? 'ENERGIZED' : 'DEAD'})
