import type { CSSProperties } from 'react';
import type { MissionSnapshot } from './mission-types';
import { Activity, ArrowLeft, Check, LockKeyhole, Radio, RotateCw, ShieldAlert, Zap } from 'lucide-react';
import './mission-screen.css';

type MissionScreenProps = {
  mission: MissionSnapshot;
  roomCode: string;
  playerName: string;
  connected: boolean;
  actionPending: boolean;
  onRotate: (cellIndex: number) => void;
  onLeave: () => void;
};

type MissionCell = MissionSnapshot['cells'][number];

function CellGlyph({ cell }: { cell: MissionCell }) {
  if (cell.kind === 'source') {
    return <span className="mission-source-core"><Zap size={20} strokeWidth={2.2} /></span>;
  }
  if (cell.kind === 'line') {
    return <span className="mission-conduit mission-conduit-line" style={{ transform: `rotate(${cell.rotation * 90}deg)` }} aria-hidden="true" />;
  }
  if (cell.kind === 'endpoint') {
    return <span className="mission-conduit mission-conduit-endpoint" style={{ transform: `rotate(${cell.rotation * 90}deg)` }} aria-hidden="true" />;
  }
  return <span className="mission-empty-mark" aria-hidden="true" />;
}

export default function MissionScreen({
  mission,
  roomCode,
  playerName,
  connected,
  actionPending,
  onRotate,
  onLeave,
}: MissionScreenProps) {
  const targetsPowered = mission.targets.filter((target) => target.energized).length;
  const rotationDisabled = !connected || actionPending || mission.phase === 'complete';
  const unavailableReason = !connected
    ? 'Connection lost — rotations are unavailable'
    : actionPending
      ? 'Rotation request in progress'
      : mission.phase === 'complete'
        ? 'Operation complete — controls locked'
        : '';
  const cells = Array.from({ length: mission.gridSize * mission.gridSize }, (_, index) => mission.cells.find((cell) => cell.index === index));
  const targetsByCell = new Map(mission.targets.map((target) => [target.cellIndex, target]));

  return (
    <main className="command-shell mission-shell">
      <div className="gridwash" aria-hidden="true" />
      <div className="shell-inner mission-inner">
        <header className="mission-masthead">
          <div className="brand" aria-label="Blackout Protocol">
            <div className="brand-mark"><Zap size={16} strokeWidth={2.2} /></div>
            <div>
              <div className="brand-name">BLACKOUT PROTOCOL</div>
              <div className="brand-sub">CIVIL RESPONSE NETWORK</div>
            </div>
          </div>
          <div className="mission-link-status" data-testid="status-mission-connection" data-connected={connected}>
            <i aria-hidden="true" />
            {connected ? 'FIELD LINK STABLE' : 'FIELD LINK LOST'}
          </div>
          <button type="button" className="secondary-button mission-leave-button" data-testid="button-leave-mission" onClick={onLeave}>
            <ArrowLeft size={13} />Leave operation
          </button>
        </header>

        <section className="mission-heading">
          <div className="mission-heading-copy">
            <div className="eyebrow">Active operation / District response</div>
            <h1 data-testid="text-mission-title">{mission.title}</h1>
            <p className="mission-briefing" data-testid="text-mission-briefing">{mission.briefing}</p>
          </div>
          <div className={`mission-phase-stamp ${mission.phase === 'complete' ? 'is-complete' : ''}`} data-testid="status-mission-phase">
            {mission.phase === 'complete' ? <Check size={15} /> : <Activity size={15} />}
            <span>{mission.phase === 'complete' ? 'Operation complete' : 'Grid restoration active'}</span>
          </div>
        </section>

        <div className="mission-identity-strip">
          <div className="mission-identity-item">
            <span className="mission-micro-label">Command channel</span>
            <strong data-testid="text-mission-room-code">{roomCode}</strong>
          </div>
          <div className="mission-identity-item">
            <span className="mission-micro-label">Operator</span>
            <strong data-testid="text-mission-player-name">{playerName}</strong>
          </div>
          <div className="mission-identity-item mission-live-item">
            <span className="mission-micro-label">Telemetry</span>
            <strong><Radio size={13} /> {connected ? 'Receiving' : 'Interrupted'}</strong>
          </div>
        </div>

        <div className="mission-workspace">
          <section className="mission-board-panel" aria-labelledby="grid-title">
            <div className="mission-panel-heading">
              <div>
                <div className="eyebrow">Infrastructure map / Live state</div>
                <h2 id="grid-title">Restore the grid</h2>
              </div>
              <div className="mission-grid-index" data-testid="text-mission-grid-size">
                {mission.gridSize} <span>×</span> {mission.gridSize}
              </div>
            </div>

            <div className="mission-board-wrap" style={{ '--mission-grid-size': mission.gridSize } as CSSProperties}>
              <div className="mission-axis mission-axis-top" aria-hidden="true">
                {Array.from({ length: mission.gridSize }, (_, index) => <span key={index}>{String(index + 1).padStart(2, '0')}</span>)}
              </div>
              <div
                className="mission-board"
                role="group"
                aria-label="Grid restoration board. Select a line or endpoint tile to rotate it."
              >
                {cells.slice(0, mission.gridSize * mission.gridSize).map((cell, index) => {
                  const currentCell: MissionCell = cell ?? {
                    index,
                    kind: 'empty',
                    rotation: 0,
                    powered: false,
                  };
                  const target = targetsByCell.get(index);
                  const canRotate = (currentCell.kind === 'line' || currentCell.kind === 'endpoint') && !rotationDisabled;
                  const accessibleLabel = currentCell.label
                    || target?.label
                    || (currentCell.kind === 'source' ? 'Power source' : currentCell.kind === 'empty' ? 'Unoccupied grid cell' : `${currentCell.kind} tile`);
                  const cellClass = [
                    'mission-cell',
                    `kind-${currentCell.kind}`,
                    currentCell.powered ? 'is-powered' : '',
                    target ? 'has-target' : '',
                  ].filter(Boolean).join(' ');

                  if (currentCell.kind === 'line' || currentCell.kind === 'endpoint') {
                    return (
                      <button
                        key={index}
                        type="button"
                        className={cellClass}
                        data-testid={`button-rotate-cell-${currentCell.index}`}
                        data-cell-kind={currentCell.kind}
                        data-powered={currentCell.powered}
                        data-rotation={currentCell.rotation}
                        aria-label={`${accessibleLabel}, ${currentCell.powered ? 'powered' : 'not powered'}, orientation ${currentCell.rotation} degrees${rotationDisabled ? `, ${unavailableReason}` : ', rotate clockwise'}`}
                        aria-disabled={!canRotate}
                        disabled={!canRotate}
                        onClick={() => onRotate(currentCell.index)}
                      >
                        <span className="mission-cell-number">{String(index + 1).padStart(2, '0')}</span>
                        <CellGlyph cell={currentCell} />
                        <span className="mission-tile-label">{currentCell.label || (currentCell.kind === 'line' ? 'LINE' : 'END')}</span>
                        {currentCell.powered && <span className="mission-powered-indicator" aria-label="Powered" />}
                        <span className="mission-rotate-cue" aria-hidden="true"><RotateCw size={12} /></span>
                      </button>
                    );
                  }

                  return (
                    <div
                      key={index}
                      className={cellClass}
                      data-testid={`cell-grid-${currentCell.index}`}
                      data-cell-kind={currentCell.kind}
                      data-powered={currentCell.powered}
                      role="img"
                      aria-label={`${accessibleLabel}${currentCell.powered ? ', powered' : ''}${target ? `, target ${target.energized ? 'energized' : 'not energized'}` : ''}`}
                    >
                      <span className="mission-cell-number">{String(index + 1).padStart(2, '0')}</span>
                      <CellGlyph cell={currentCell} />
                      {target && <span className="mission-tile-label">{target.label}</span>}
                      {currentCell.powered && <span className="mission-powered-indicator" aria-label="Powered" />}
                    </div>
                  );
                })}
              </div>
              <div className="mission-axis mission-axis-bottom" aria-hidden="true">
                {Array.from({ length: mission.gridSize }, (_, index) => <span key={index}>{String.fromCharCode(65 + index)}</span>)}
              </div>
            </div>

            <div className={`mission-action-note ${unavailableReason ? 'is-muted' : ''}`} data-testid="status-rotation-guidance" aria-live="polite">
              {unavailableReason
                ? <><LockKeyhole size={14} />{unavailableReason}</>
                : <><RotateCw size={14} />Select a line or endpoint to request a clockwise rotation.</>}
            </div>
          </section>

          <aside className="mission-intel-column" aria-label="Operation telemetry">
            <section className="mission-telemetry-panel">
              <div className="mission-panel-kicker"><Activity size={14} /> Operation telemetry</div>
              <div className="mission-metric-row">
                <span>Rotations logged</span>
                <strong data-testid="text-mission-moves">{mission.moves}</strong>
              </div>
              <div className="mission-metric-row">
                <span>Critical targets</span>
                <strong data-testid="text-mission-target-count">{targetsPowered}<small> / {mission.targets.length}</small></strong>
              </div>
              <div className="mission-target-list" data-testid="list-mission-targets">
                {mission.targets.map((target, index) => (
                  <div className={`mission-target-row ${target.energized ? 'is-energized' : ''}`} key={target.id} data-testid={`status-target-${target.id}`} data-energized={target.energized}>
                    <span className="mission-target-index">{String(index + 1).padStart(2, '0')}</span>
                    <span className="mission-target-name">{target.label}</span>
                    <span className="mission-target-state">
                      {target.energized ? <><Check size={12} /> ONLINE</> : 'OFFLINE'}
                    </span>
                  </div>
                ))}
                {mission.targets.length === 0 && <div className="mission-no-targets" data-testid="status-no-mission-targets">No critical targets reported.</div>}
              </div>
            </section>

            <section className="mission-legend-panel">
              <div className="mission-panel-kicker"><ShieldAlert size={14} /> Grid key</div>
              <div className="mission-legend-item"><i className="legend-source" /> Power source</div>
              <div className="mission-legend-item"><i className="legend-line" /> Conduit tile</div>
              <div className="mission-legend-item"><i className="legend-powered" /> Energized route</div>
              {actionPending && <div className="mission-pending" data-testid="status-action-pending"><span />Submitting rotation request</div>}
            </section>
          </aside>
        </div>

        <footer className="mission-footer">
          <span>BLACKOUT PROTOCOL <i /> FIELD COMMAND / {roomCode}</span>
          <span>Orientation and power state synchronized from command server</span>
        </footer>
      </div>
    </main>
  );
}
