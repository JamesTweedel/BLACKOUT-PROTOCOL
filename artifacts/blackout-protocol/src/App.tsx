import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { QueryClient, QueryClientProvider, useQueryClient } from '@tanstack/react-query';
import { getGetOperationConfigQueryKey, getHealthCheckQueryKey, useGetOperationConfig, useHealthCheck } from '@workspace/api-client-react';
import type { OperationConfig, OperationRole } from '@workspace/api-client-react';
import { io, type Socket } from 'socket.io-client';
import { useLocation, useParams, Route, Switch, Router as WouterRouter } from 'wouter';
import {
  Activity, ArrowLeft, Bolt, Check, ChevronRight,
  Copy, DoorOpen, Info, LockKeyhole, Radio, Settings2, ShieldAlert, ShieldCheck,
  Signal, Users, X, Zap,
} from 'lucide-react';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import MissionScreen from './MissionScreen';
import type { MissionSnapshot, ScenarioId } from './mission-types';

type Player = { id: string; name: string; roleId: string | null; connected: boolean; isHost: boolean };
type RoomState = {
  roomCode: string;
  capacity: number;
  mode: 'multiplayer' | 'solo';
  phase: 'lobby' | 'active';
  hostPlayerId: string;
  players: Player[];
  mission: MissionSnapshot | null;
};
type SetupAck = { ok: true; room: RoomState; playerId: string; reconnectToken: string } | { ok: false; error: string };
type RoomAck = { ok: true; room: RoomState } | { ok: false; error: string };
type StoredSession = { roomCode: string; playerId: string; reconnectToken: string; playerName: string };
type RoomEventName =
  | 'select_role'
  | 'start_operation'
  | 'rotate_tile'
  | 'repair_component'
  | 'configure_switch'
  | 'scan_node'
  | 'neutralize_threat'
  | 'set_priority'
  | 'deploy_emergency_power'
  | 'crisis_action'
  | 'sim_command'
  | 'leave_room';

type HealthResponse = { status: string; lanIp?: string; lanUrl?: string };

type GameContextValue = {
  socket: Socket | null;
  connected: boolean;
  room: RoomState | null;
  playerId: string;
  serverUrl: string;
  setServerUrl: (url: string) => void;
  config?: OperationConfig;
  configLoading: boolean;
  configError: boolean;
  health?: HealthResponse;
  healthLoading: boolean;
  healthError: boolean;
  restoringSession: boolean;
  error: string;
  setError: (message: string) => void;
  setupRoom: (event: 'create_room' | 'join_room' | 'join_solo', payload: Record<string, unknown>) => Promise<RoomState>;
  emitRoomAction: (event: RoomEventName, payload: Record<string, unknown>) => Promise<RoomState | null>;
  clearSession: () => void;
};

const queryClient = new QueryClient();
const SESSION_KEY = 'blackout-protocol-session';
const SERVER_URL_KEY = 'blackout-server-url';
const GameContext = createContext<GameContextValue | null>(null);

function useGame() {
  const value = useContext(GameContext);
  if (!value) throw new Error('Game context unavailable');
  return value;
}

function readSession(): StoredSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) as StoredSession : null;
  } catch {
    return null;
  }
}

function normalizeServerUrl(raw: string): string {
  const trimmed = raw.trim().replace(/\/+$/, '');
  if (!trimmed) return window.location.origin;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `http://${trimmed}`;
}

function GameProvider({ children }: { children: ReactNode }) {
  const [serverUrl, setServerUrlState] = useState<string>(
    () => localStorage.getItem(SERVER_URL_KEY) || window.location.origin
  );
  const { data: config, isLoading: configLoading, isError: configError } = useGetOperationConfig();
  const { data: health, isLoading: healthLoading, isError: healthError } = useHealthCheck();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const [room, setRoom] = useState<RoomState | null>(null);
  const [playerId, setPlayerId] = useState('');
  const [error, setError] = useState('');
  const [restoringSession, setRestoringSession] = useState(() => !!readSession());
  const [location, setLocation] = useLocation();
  const activeRoomRef = useRef<RoomState | null>(null);
  const connectedRef = useRef(false);
  const locationRef = useRef(location);
  activeRoomRef.current = room;
  connectedRef.current = connected;
  locationRef.current = location;

  const setServerUrl = useCallback((nextUrl: string) => {
    const normalized = normalizeServerUrl(nextUrl);
    if (normalized === window.location.origin) {
      localStorage.removeItem(SERVER_URL_KEY);
    } else {
      localStorage.setItem(SERVER_URL_KEY, normalized);
    }
    setServerUrlState(normalized);
  }, []);

  const applySession = useCallback((ack: Extract<SetupAck, { ok: true }>) => {
    const prior = readSession();
    const session = {
      roomCode: ack.room.roomCode,
      playerId: ack.playerId,
      reconnectToken: ack.reconnectToken,
      playerName: prior?.playerName ?? ack.room.players.find((p) => p.id === ack.playerId)?.name ?? 'Responder',
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    setPlayerId(ack.playerId);
    setRoom(ack.room);
    setError('');
    setRestoringSession(false);
    if (locationRef.current !== `/lobby/${ack.room.roomCode}`) setLocation(`/lobby/${ack.room.roomCode}`);
  }, [setLocation]);

  useEffect(() => {
    const client = io(serverUrl, {
      path: '/socket.io',
      reconnection: true,
    });

    setSocket(client);

    const onConnect = () => {
      setConnected(true);
      setError('');

      const session = readSession();

      if (!session) {
        setRestoringSession(false);
        return;
      }

      setRestoringSession(true);

      client.emit(
        'reconnect_player',
        {
          roomCode: session.roomCode,
          playerId: session.playerId,
          reconnectToken: session.reconnectToken,
        },
        (ack: SetupAck) => {
          if (ack?.ok) {
            applySession(ack);
          } else {
            setError(
              ack?.error ||
              'Reconnection failed. Your saved mission credentials have been preserved.'
            );
            setRoom(null);
            setPlayerId('');
          }

          setRestoringSession(false);
        }
      );
    };

    const onDisconnect = () => {
      setConnected(false);
    };

    const onRoomUpdate = (incoming: RoomState) => {
      if (!incoming || typeof incoming.roomCode !== 'string') return;

      const active = activeRoomRef.current;
      const session = readSession();

      if (
        incoming.roomCode !== active?.roomCode &&
        incoming.roomCode !== session?.roomCode
      ) {
        return;
      }

      const currentRev = active?.mission?.revision ?? -1;
      const incomingRev = incoming.mission?.revision ?? 0;
      if (active?.phase === 'active' && incoming.phase === 'active' && incomingRev < currentRev) {
        return;
      }

      setRoom(incoming);
    };

    client.on('connect', onConnect);
    client.on('disconnect', onDisconnect);
    client.on('room_update', onRoomUpdate);

    return () => {
      client.off('connect', onConnect);
      client.off('disconnect', onDisconnect);
      client.off('room_update', onRoomUpdate);
      client.disconnect();
    };
  }, [applySession, serverUrl]);

  const setupRoom = useCallback((event: 'create_room' | 'join_room' | 'join_solo', payload: Record<string, unknown>) => {
    return new Promise<RoomState>((resolve, reject) => {
      if (!socket || !connectedRef.current) {
        reject(new Error('Connection unavailable. Reconnect to command before continuing.'));
        return;
      }

      const saved = readSession();
      if (event === 'join_solo' && saved) {
        reject(new Error(
          'A saved operation exists. Recover that operation before creating another one.'
        ));
        return;
      }

      const isSavedRoomJoin = event === 'join_room'
        && typeof payload.roomCode === 'string'
        && saved?.roomCode === payload.roomCode.trim().toUpperCase();

      socket.emit(event, {
        ...payload,
        ...(isSavedRoomJoin && saved?.playerId ? { playerId: saved.playerId } : {}),
        ...(isSavedRoomJoin && saved?.reconnectToken ? { reconnectToken: saved.reconnectToken } : {}),
      }, (ack: SetupAck) => {
        if (!ack?.ok) {
          reject(new Error(ack?.error || 'The server rejected this operation.'));
          return;
        }

        const name = typeof payload.playerName === 'string' ? payload.playerName : 'Responder';
        localStorage.setItem(SESSION_KEY, JSON.stringify({
          roomCode: ack.room.roomCode,
          playerId: ack.playerId,
          reconnectToken: ack.reconnectToken,
          playerName: name,
        } satisfies StoredSession));
        setPlayerId(ack.playerId);
        setRoom(ack.room);
        setError('');
        resolve(ack.room);
        setLocation(`/lobby/${ack.room.roomCode}`);
      });
    });
  }, [socket, setLocation]);

  const emitRoomAction = useCallback((event: RoomEventName, payload: Record<string, unknown>) => {
    return new Promise<RoomState | null>((resolve, reject) => {
      if (!socket || !connectedRef.current) {
        reject(new Error('Connection lost. Your selection will be available when reconnected.'));
        return;
      }
      socket.emit(event, payload, (ack: RoomAck) => {
        if (!ack?.ok) {
          reject(new Error(ack?.error || 'The server rejected this operation.'));
          return;
        }
        if (event === 'leave_room') {
          setRoom(null);
          setPlayerId('');
          localStorage.removeItem(SESSION_KEY);
          setLocation('/');
          resolve(null);
          return;
        }
        setRoom(ack.room);
        setError('');
        resolve(ack.room);
      });
    });
  }, [socket, setLocation]);

  const clearSession = useCallback(() => {
    localStorage.removeItem(SESSION_KEY);
    setRoom(null);
    setPlayerId('');
  }, []);

  const value = useMemo<GameContextValue>(() => {
    return ({
      socket,
      connected,
      room,
      playerId,
      serverUrl,
      setServerUrl,
      config,
      configLoading,
      configError,
      health: health as HealthResponse | undefined,
      healthLoading,
      healthError,
      restoringSession,
      error,
      setError,
      setupRoom,
      emitRoomAction,
      clearSession,
    });
  }, [
    socket,
    connected,
    room,
    playerId,
    serverUrl,
    setServerUrl,
    config,
    configLoading,
    configError,
    health,
    healthLoading,
    healthError,
    restoringSession,
    error,
    setupRoom,
    emitRoomAction,
    clearSession,
  ]);

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

function Wordmark() {
  return <div className="brand" aria-label="Blackout Protocol">
    <div className="brand-mark"><Bolt size={16} strokeWidth={2.2} /></div>
    <div><div className="brand-name">BLACKOUT PROTOCOL</div><div className="brand-sub">CIVIL RESPONSE NETWORK</div></div>
  </div>;
}

function TopBar() {
  const game = useGame();
  const queryClient = useQueryClient();
  return <header className="topbar">
    <Wordmark />
    <div className="topbar-right">
      <span><i className={`health-dot ${game.healthError ? 'off' : ''}`} />{game.healthLoading ? 'CHECKING UPLINK' : game.healthError ? 'UPLINK DEGRADED' : `UPLINK ${game.health?.status?.toUpperCase() ?? 'ONLINE'}`}</span>
      {game.healthError && <button className="text-button" data-testid="button-retry-health" onClick={() => void queryClient.invalidateQueries({ queryKey: getHealthCheckQueryKey() })}>Retry</button>}
      <span className="build-label">FIELD SYSTEM / 01.08</span>
    </div>
  </header>;
}

type DialogName = 'create' | 'join' | 'solo' | 'help' | 'settings' | null;
function MainMenu() {
  const game = useGame();
  const queryClient = useQueryClient();
  const [dialog, setDialog] = useState<DialogName>(null);
  const [playerName, setPlayerName] = useState(() => localStorage.getItem('blackout-player-name') ?? '');
  const [roomCode, setRoomCode] = useState('');
  const [capacity, setCapacity] = useState(4);
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const openDialog = (name: DialogName) => {
    setFormError('');
    setDialog(name);
  };
  const normalizedName = playerName.trim();
  const submitSetup = async (event: 'create_room' | 'join_room' | 'join_solo') => {
    if (!normalizedName) {
      setFormError('Enter a callsign before connecting.');
      return;
    }
    setBusy(true);
    setFormError('');
    localStorage.setItem('blackout-player-name', normalizedName);
    try {
      if (event === 'create_room') await game.setupRoom(event, { playerName: normalizedName, maxPlayers: capacity as 2 | 3 | 4 });
      else if (event === 'join_room') await game.setupRoom(event, { roomCode: roomCode.trim().toUpperCase(), playerName: normalizedName });
      else await game.setupRoom(event, { playerName: normalizedName });
      setDialog(null);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to establish operation.');
    } finally {
      setBusy(false);
    }
  };
  const configReady = !game.configLoading && !game.configError && !!game.config;

  return <main className="command-shell">
    <div className="gridwash" />
    <div className="shell-inner">
      <TopBar />
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow">Emergency response / Metro district 07</div>
          <h1>Restore<span>the grid.</span></h1>
          <p className="hero-desc">A city-wide power failure has severed critical infrastructure. Assemble a response unit, assign your specialists, and bring the system back online.</p>
          <div className="hero-note"><ShieldAlert size={16} /> Incident level <strong style={{ color: '#d95760', fontWeight: 600 }}>critical</strong><span>—</span> coordination required</div>
        </div>
        <div className="city-panel" aria-label="Schematic of a city infrastructure network">
          <div className="city-map"><div className="map-route" /><i className="map-node n1" /><i className="map-node n2" /><i className="map-node n3" /></div>
          <span className="map-label l1">GRID SCHEMATIC // LIVE</span><span className="map-coords">40°42'51.2"N / 74°00'21.8"W</span>
          <div className="map-caption"><i /> NORTH GRID / POWER LOSS <span style={{ color: '#71838b' }}>— 63% OFFLINE</span></div>
          <span className="map-label l2">SIGNAL UNSTABLE</span>
        </div>
      </section>

      {game.configLoading && <div className="status-banner" data-testid="status-config-loading"><div className="skeleton" />Loading operation parameters</div>}
      {game.configError && <div className="status-banner error" data-testid="status-config-error"><ShieldAlert size={15} />Operation parameters unavailable.<button className="text-button" data-testid="button-retry-config" onClick={() => void queryClient.invalidateQueries({ queryKey: getGetOperationConfigQueryKey() })}>Retry</button></div>}
      <section className="action-area" aria-label="Operation setup">
        <div className="action-card">
          <Radio className="card-icon" size={19} />
          <div className="eyebrow">Command / 01</div><h2>Create a response room</h2><p>Establish a private channel and invite your team.</p>
          <button className="card-trigger" aria-label="Create a response room" data-testid="button-open-create" onClick={() => openDialog('create')} disabled={!configReady} />
        </div>
        <div className="action-card">
          <DoorOpen className="card-icon" size={19} />
          <div className="eyebrow">Join / 02</div><h2>Join an operation</h2><p>Enter an active room code to deploy with a crew.</p>
          <button className="card-trigger" aria-label="Join an operation" data-testid="button-open-join" onClick={() => openDialog('join')} disabled={!configReady} />
        </div>
        <div className="action-card">
          <Activity className="card-icon" size={19} />
          <div className="eyebrow">Solo / 03</div><h2>Run solo response</h2><p>Open a single-operator briefing and choose your specialty.</p>
          <button className="card-trigger" aria-label="Run solo response" data-testid="button-start-solo" onClick={() => openDialog('solo')} disabled={!configReady || busy} />
        </div>
      </section>
      <footer className="footer-line">
        <span>Coordination makes the difference.</span>
        <div className="footer-links">
          <button className="text-button" data-testid="button-open-help" onClick={() => openDialog('help')}>Field guide</button>
          <button className="text-button" data-testid="button-open-settings" onClick={() => openDialog('settings')}>System settings</button>
          <span>Protocol v. 4.2.1</span>
        </div>
      </footer>
    </div>

    {dialog && <div className="modal-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setDialog(null); }}>
      <section className="dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title">
        <div className="dialog-head">
          <div><div className="eyebrow">{dialog === 'create' ? 'New channel' : dialog === 'join' ? 'Channel access' : dialog === 'solo' ? 'Single operator' : dialog === 'help' ? 'Field reference' : 'System controls'}</div>
            <h2 id="dialog-title">{dialog === 'create' ? 'Establish response' : dialog === 'join' ? 'Join operation' : dialog === 'solo' ? 'Solo response' : dialog === 'help' ? 'Field guide' : 'Settings'}</h2></div>
          <button className="close-button" data-testid="button-close-dialog" aria-label="Close dialog" onClick={() => setDialog(null)}><X size={17} /></button>
        </div>
        {dialog === 'create' && <>
          <label className="field-label" htmlFor="callsign-create">Responder callsign</label>
          <input id="callsign-create" className="field" data-testid="input-callsign-create" maxLength={24} placeholder="e.g. Northstar" value={playerName} onChange={(e) => setPlayerName(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') void submitSetup('create_room'); }} />
          <div className="field-label">Unit capacity</div>
          <div className="segmented" role="group" aria-label="Unit capacity">
            {[2, 3, 4].map((n) => <button key={n} type="button" className={`segment ${capacity === n ? 'active' : ''}`} data-testid={`button-capacity-${n}`} onClick={() => setCapacity(n)} disabled={!!game.config && (n > game.config.maximumPlayers || n < game.config.minimumPlayers)}>{n} OPERATORS</button>)}
          </div>
          {game.config && <div className="room-meta">Operations support {game.config.minimumPlayers}–{game.config.maximumPlayers} responders · {game.config.roomCodeLength}-character access code</div>}
          {formError && <div className="form-error" data-testid="text-setup-error">{formError}</div>}
          <button className="primary-button full-button" data-testid="button-create-room" onClick={() => void submitSetup('create_room')} disabled={busy || !game.connected}><Radio size={15} />{busy ? 'Establishing channel…' : 'Create multiplayer room'}<ChevronRight size={15} /></button>
          <button className="secondary-button full-button" style={{ marginTop: 9 }} data-testid="button-create-solo" onClick={() => void submitSetup('join_solo')} disabled={busy || !game.connected}><Activity size={15} />{busy ? 'Connecting…' : 'Create solo lobby'}</button>
        </>}
        {dialog === 'solo' && <>
          <p className="help-copy">Open a private single-operator channel. You can choose a specialty in the synchronized lobby before authorizing the operation.</p>
          <label className="field-label" htmlFor="callsign-solo">Responder callsign</label>
          <input id="callsign-solo" className="field" data-testid="input-callsign-solo" maxLength={24} placeholder="e.g. Northstar" value={playerName} onChange={(e) => setPlayerName(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') void submitSetup('join_solo'); }} />
          {formError && <div className="form-error" data-testid="text-setup-error">{formError}</div>}
          <button className="primary-button full-button" data-testid="button-confirm-solo" onClick={() => void submitSetup('join_solo')} disabled={busy || !game.connected}><Activity size={15} />{busy ? 'Connecting…' : 'Create solo lobby'}<ChevronRight size={15} /></button>
        </>}
        {dialog === 'join' && <>
          <label className="field-label" htmlFor="callsign-join">Responder callsign</label>
          <input id="callsign-join" className="field" data-testid="input-callsign-join" maxLength={24} placeholder="e.g. Northstar" value={playerName} onChange={(e) => setPlayerName(e.target.value)} />
          <label className="field-label" htmlFor="room-code">Operation room code</label>
          <input id="room-code" className="field" data-testid="input-room-code" maxLength={game.config?.roomCodeLength ?? 8} placeholder="ENTER ACCESS CODE" value={roomCode} onChange={(e) => setRoomCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))} onKeyDown={(e) => { if (e.key === 'Enter') void submitSetup('join_room'); }} />
          {game.config && <div className="room-meta">Code must contain {game.config.roomCodeLength} characters.</div>}
          {formError && <div className="form-error" data-testid="text-setup-error">{formError}</div>}
          <button className="primary-button full-button" data-testid="button-join-room" onClick={() => void submitSetup('join_room')} disabled={busy || !game.connected || !roomCode.trim()}><DoorOpen size={15} />{busy ? 'Requesting access…' : 'Connect to room'}<ChevronRight size={15} /></button>
        </>}
        {dialog === 'help' && <div className="help-copy">
          <p>BLACKOUT PROTOCOL is a cooperative coordination exercise. Your crew works as emergency responders during a city power crisis.</p>
          <div className="help-step"><span className="step-number">01</span><div><strong>Assemble a unit</strong><span>Create a room and share the access code, or join a crew already on the channel.</span></div></div>
          <div className="help-step"><span className="step-number">02</span><div><strong>Assign specialists</strong><span>Each responder selects one available role. A role can only be held by one person at a time.</span></div></div>
          <div className="help-step"><span className="step-number">03</span><div><strong>Confirm readiness</strong><span>The host can begin once the minimum connected crew is present. A solo channel can begin with its operator.</span></div></div>
          <div className="status-banner"><Info size={15} />After deployment, coordinate rotations to reconnect four critical city systems.</div>
        </div>}
        {dialog === 'settings' && <SettingsPanel />}
      </section>
    </div>}
  </main>;
}

function SettingsPanel() {
  const game = useGame();
  const [reduceMotion, setReduceMotion] = useState(() => localStorage.getItem('blackout-motion') === 'reduced');
  const [draftUrl, setDraftUrl] = useState(() => game.serverUrl);
  const [savedBanner, setSavedBanner] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.motion = reduceMotion ? 'reduced' : 'full';
  }, [reduceMotion]);

  const toggleMotion = () => {
    const next = !reduceMotion;
    setReduceMotion(next);
    localStorage.setItem('blackout-motion', next ? 'reduced' : 'full');
  };

  const applyServerUrl = () => {
    game.setServerUrl(draftUrl);
    setSavedBanner(true);
    window.setTimeout(() => setSavedBanner(false), 2000);
  };

  const resetLocalServer = () => {
    setDraftUrl(window.location.origin);
    game.setServerUrl(window.location.origin);
    setSavedBanner(true);
    window.setTimeout(() => setSavedBanner(false), 2000);
  };

  return <div>
    <p className="help-copy">Local interface preferences and multiplayer host uplink for this command station.</p>
    <div className="help-step"><Settings2 size={16} color="#00cfe8" /><div style={{ flex: 1 }}><strong>Reduced motion</strong><span>Use a quieter transition profile on this device.</span></div><button className={`segment ${reduceMotion ? 'active' : ''}`} aria-pressed={reduceMotion} data-testid="toggle-motion" onClick={toggleMotion}>{reduceMotion ? 'ON' : 'OFF'}</button></div>
    <div style={{ marginTop: 14, marginBottom: 14 }}>
      <label className="field-label" htmlFor="command-server-url">Command server URL (for joining another host on LAN/internet)</label>
      <div style={{ display: 'flex', gap: 8 }}>
        <input
          id="command-server-url"
          className="field"
          placeholder="http://192.168.1.42:4173"
          value={draftUrl}
          onChange={(e) => setDraftUrl(e.target.value)}
        />
        <button type="button" className="secondary-button" onClick={applyServerUrl}>Connect</button>
        <button type="button" className="secondary-button" onClick={resetLocalServer}>Local</button>
      </div>
      {game.health?.lanUrl && (
        <div className="room-meta" style={{ marginTop: 6 }}>
          This station&apos;s LAN host address: <strong>{game.health.lanUrl}</strong>
        </div>
      )}
      {savedBanner && <div className="room-meta" style={{ color: '#00cfe8', marginTop: 4 }}>Command uplink updated.</div>}
    </div>
    <div className="status-banner"><LockKeyhole size={14} />Preferences are stored on this device only.</div>
  </div>;
}

function LobbyPage() {
  const { roomCode: routeCode } = useParams<{ roomCode: string }>();
  const game = useGame();
  const [copied, setCopied] = useState(false);
  const [scenarioId, setScenarioId] = useState<ScenarioId>('gulf_coast_cascade');
  const [, setLocation] = useLocation();
  const [actionError, setActionError] = useState('');
  const [busyAction, setBusyAction] = useState('');
  const copyTimer = useRef<number | undefined>(undefined);
  const room = game.room;
  const self = room?.players.find((player) => player.id === game.playerId);
  const isHost = self?.isHost || room?.hostPlayerId === game.playerId;
  const connectedPlayers = room?.players.filter((player) => player.connected).length ?? 0;
  const minimum = game.config?.minimumPlayers ?? 2;
  const canStart = !!room && room.phase === 'lobby' && !!self?.connected && !!isHost && (room.mode === 'solo' ? connectedPlayers >= 1 : connectedPlayers >= minimum);
  const roles = game.config?.roles ?? [];
  const takenRoleIds = new Set(room?.players.filter((p) => p.id !== game.playerId && p.roleId).map((p) => p.roleId) ?? []);
  const currentRole = roles.find((role) => role.id === self?.roleId);
  const wrongRoom = room && room.roomCode !== routeCode;

  useEffect(() => () => window.clearTimeout(copyTimer.current), []);

  const runAction = async (event: RoomEventName, extra: Record<string, unknown> = {}) => {
    if (!room) return;
    setActionError('');
    setBusyAction(event);
    try {
      await game.emitRoomAction(event, { roomCode: room.roomCode, playerId: game.playerId, ...extra });
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to complete request.');
    } finally {
      setBusyAction('');
    }
  };
  const copyCode = async () => {
    if (!room) return;
    try {
      await navigator.clipboard.writeText(room.roomCode);
      setCopied(true);
      window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setActionError('Clipboard access is unavailable. Select the room code to copy it manually.');
    }
  };

  if (game.configLoading || (!room && (!game.connected || game.restoringSession))) return <main className="command-shell lobby-shell"><div className="gridwash" /><div className="shell-inner"><TopBar /><div className="loading-block" data-testid="status-lobby-loading"><div className="skeleton" />Re-establishing secure channel</div></div></main>;
  if (game.configError) return <main className="command-shell lobby-shell"><div className="shell-inner"><TopBar /><div className="status-banner error" data-testid="status-lobby-error"><ShieldAlert size={16} />Operation configuration failed to load.</div><button className="secondary-button" onClick={() => setLocation('/')} data-testid="button-return-home">Return to command</button></div></main>;
  if (!room || wrongRoom || !self) return <NoRoomPage />;
  if (room.phase === 'active') {
    if (!room.mission) return <main className="command-shell lobby-shell"><div className="gridwash" /><div className="shell-inner"><TopBar /><div className="status-banner error" data-testid="status-mission-unavailable"><ShieldAlert size={15} />Mission state is unavailable. Reconnect or return to command.</div><button className="secondary-button" style={{ marginTop: 18 }} data-testid="button-return-command" onClick={() => void runAction('leave_room')} disabled={!!busyAction}><ArrowLeft size={14} />Leave channel</button></div></main>;
    return <MissionScreen
      mission={room.mission}
      roomCode={room.roomCode}
      playerName={self.name}
      connected={game.connected && self.connected}
      actionPending={!!busyAction}
      roleId={self.roleId ?? 'hacker'}
      mode={room.mode}
      unassignedRoles={(['hacker', 'engineer', 'strategist', 'technician'] as const).filter((role) => !room.players.some((player) => player.roleId === role))}
      onRotate={(cellIndex) => void runAction('rotate_tile', { cellIndex })}
      onRepair={(cellIndex) => void runAction('repair_component', { cellIndex })}
      onConfigureSwitch={(cellIndex) => void runAction('configure_switch', { cellIndex })}
      onScan={(cellIndex) => void runAction('scan_node', { cellIndex })}
      onNeutralize={(cellIndex) => void runAction('neutralize_threat', { cellIndex })}
      onSetPriority={(targetId, priority) => void runAction('set_priority', { targetId, priority })}
      onDeployPower={() => void runAction('deploy_emergency_power')}
      onCrisisAction={(actionId, choiceId) => void runAction('crisis_action', { actionId, choiceId })}
      onSimCommand={(workstation, targetId, operation, params) => void runAction('sim_command', { workstation, targetId, operation, params })}
      onLeave={() => {
        if (game.connected && self.connected) void runAction('leave_room');
        else {
          game.clearSession();
          setLocation('/');
        }
      }}
    />;
  }

  return <main className="command-shell lobby-shell">
    <div className="gridwash" />
    <div className="shell-inner">
      <TopBar />
      <div className="lobby-main">
        <div className="lobby-top">
          <div><div className="eyebrow">Emergency coordination channel / {room.mode === 'solo' ? 'single operator' : 'multi-unit response'}</div><h1>Response <span>lobby</span></h1></div>
          <div className={`connection-pill ${game.connected ? '' : 'offline'}`} data-testid="status-connection">
            <Signal size={13} />{game.connected ? 'Command link stable' : 'Reconnecting to command'}
          </div>
        </div>
        {(game.error || actionError) && <div className="status-banner error lobby-error" data-testid="text-lobby-error"><ShieldAlert size={15} />{actionError || game.error}</div>}
        <div className="lobby-grid">
          <section className="panel">
            <div className="panel-head"><div className="panel-title"><Users size={15} />Assigned response unit</div><span className="capacity" data-testid="text-player-count">{connectedPlayers} ONLINE / {room.capacity} MAX</span></div>
            <div className="room-code-row">
              <div>
                <div className="room-code" data-testid="text-room-code">{room.roomCode}</div>
                <div className="room-meta">
                  {room.mode === 'solo'
                    ? 'Solo command channel'
                    : game.health?.lanUrl
                      ? `Share code ${room.roomCode} · Host URL: ${game.health.lanUrl}`
                      : 'Share this code with your response crew'}
                </div>
              </div>
              <button className="secondary-button" data-testid="button-copy-code" onClick={() => void copyCode()}><Copy size={14} />{copied ? 'Copied' : 'Copy code'}{copied && <Check size={13} />}</button>
            </div>
            <div className="panel-body">
              {room.players.map((player) => {
                const role = roles.find((r) => r.id === player.roleId);
                const isSelf = player.id === game.playerId;
                return <div key={player.id} className="player-row" data-testid={`row-player-${player.id}`}>
                  <div className="player-avatar">{player.name.trim().slice(0, 2).toUpperCase() || 'OP'}</div>
                  <div className="player-info">
                    <div className="player-name">{player.name}{(player.isHost || player.id === room.hostPlayerId) && <span className="host-tag">Unit lead</span>}{isSelf && <span className="host-tag">You</span>}</div>
                    <div className="player-role" data-testid={`text-player-role-${player.id}`}>{role ? role.name : 'Role unassigned'}</div>
                  </div>
                  <span className={`player-status ${player.connected ? '' : 'disconnected'}`} data-testid={`status-player-${player.id}`}>{player.connected ? 'Connected' : 'Reconnecting'}</span>
                </div>;
              })}
              {Array.from({ length: Math.max(0, room.capacity - room.players.length) }, (_, index) => <div className="open-slot" key={`slot-${index}`} data-testid={`slot-open-${index + 1}`}><span className="slot-marker"><Users size={13} /></span><span>Open operator position</span></div>)}
            </div>
          </section>
          <section className="panel">
            <div className="panel-head"><div className="panel-title"><Zap size={15} />Select your specialty</div><span className="capacity">{currentRole ? 'ASSIGNED' : 'REQUIRED'}</span></div>
            <div className="panel-body">
              {game.configLoading ? <div className="loading-block"><div className="skeleton" />Loading role data</div> : roles.length ? <div className="role-list">
                {roles.map((role: OperationRole) => {
                  const selected = self.roleId === role.id;
                  const taken = takenRoleIds.has(role.id);
                  return <button className={`role-option ${selected ? 'selected' : ''} ${taken ? 'taken' : ''}`} key={role.id} data-testid={`button-select-role-${role.id}`} disabled={!game.connected || !self.connected || taken || busyAction === 'select_role'} onClick={() => void runAction('select_role', { roleId: role.id })}>
                    <div className="role-name">{role.name}<span className="role-state">{selected ? 'SELECTED' : taken ? 'ASSIGNED' : 'AVAILABLE'}</span></div>
                    <div className="role-specialty">{role.specialty}</div><div className="role-capability">{role.capability}</div>
                  </button>;
                })}
              </div> : <div className="empty-role" data-testid="status-no-roles">No response specialties are available.</div>}

              {isHost && (
                <div className="readiness" style={{ marginBottom: 12 }}>
                  <div className="readiness-line"><span>Incident scenario</span></div>
                  <select
                    className="field"
                    value={scenarioId}
                    onChange={(e) => setScenarioId(e.target.value as ScenarioId)}
                    disabled={!game.connected || !!busyAction}
                  >
                    <option value="gulf_coast_cascade">Gulf Coast // Hurricane Cascade</option>
                    <option value="substation_intrusion">Metro Grid // Coordinated OT Intrusion</option>
                    <option value="chemical_spill_blackout">Riverbend // Rail Derailment & Chemical Spill</option>
                  </select>
                </div>
              )}

              <div className="readiness">
                <div className="readiness-line"><span>Unit readiness</span><span className={`ready-state ${canStart ? 'good' : ''}`} data-testid="status-readiness">{canStart ? 'Ready to deploy' : room.mode === 'multiplayer' && connectedPlayers < minimum ? `Awaiting ${minimum - connectedPlayers} responder${minimum === connectedPlayers + 1 ? '' : 's'}` : 'Awaiting unit lead'}</span></div>
                <div className="readiness-bar" aria-label={`${connectedPlayers} of ${room.capacity} positions connected`}>{Array.from({ length: room.capacity }, (_, i) => <i key={i} className={i < connectedPlayers ? 'filled' : ''} />)}</div>
              </div>
              <div className="lobby-actions">
                <button className="danger-button" data-testid="button-leave-room" onClick={() => void runAction('leave_room')} disabled={!!busyAction}><ArrowLeft size={14} />Leave channel</button>
                {isHost && <button className="primary-button" data-testid="button-start-operation" onClick={() => void runAction('start_operation', { scenarioId })} disabled={!canStart || !!busyAction || !game.connected}><ShieldCheck size={15} />{busyAction === 'start_operation' ? 'Requesting start…' : 'Begin operation'}<ChevronRight size={15} /></button>}
              </div>
            </div>
          </section>
        </div>
        <footer className="lobby-footer"><span>Awaiting host authorization to begin</span><span>Channel {room.roomCode} / {room.mode.toUpperCase()}</span></footer>
      </div>
    </div>
  </main>;
}

function NoRoomPage() {
  const [, setLocation] = useLocation();
  const game = useGame();
  return <main className="command-shell lobby-shell"><div className="gridwash" /><div className="shell-inner"><TopBar />
    <div className="loading-block" style={{ paddingTop: 100 }}><ShieldAlert size={24} color="#df525b" style={{ margin: '0 auto 18px' }} />
      <div data-testid="status-room-missing">{game.connected ? 'This response channel is unavailable.' : 'Waiting for command link to reconnect…'}</div>
      {game.connected && <button className="secondary-button" style={{ marginTop: 22 }} data-testid="button-return-menu" onClick={() => { game.clearSession(); setLocation('/'); }}><ArrowLeft size={14} />Return to command</button>}
      {!game.connected && <button className="secondary-button" style={{ marginTop: 22 }} data-testid="button-return-menu" onClick={() => { game.clearSession(); setLocation('/'); }}>Return to command</button>}
    </div></div></main>;
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function Router() {
  return <RoutedErrorBoundary><Switch>
    <Route path="/" component={MainMenu} />
    <Route path="/lobby/:roomCode" component={LobbyPage} />
    <Route component={NotFound} />
  </Switch></RoutedErrorBoundary>;
}

function App() {
  return <QueryClientProvider client={queryClient}>
    <TooltipProvider><GameProvider><WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}><Router /></WouterRouter></GameProvider><Toaster /></TooltipProvider>
  </QueryClientProvider>;
}

export default App;
