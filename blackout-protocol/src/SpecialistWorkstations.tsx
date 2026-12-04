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
    if (onSimCommand) {
      onSimCommand('strategist', targetId, operation, params);
    }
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

  if (crisis.evacuationStatus === 'complete') {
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

      {/* TACTICAL GIS SECTOR MAP */}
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

      {/* CORRIDOR & UNIT SELECTOR */}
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
              <p>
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

      {/* MANIFEST RECONCILIATION */}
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
                placeholder="Dialysis arrivals"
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
                placeholder="Care home arrivals"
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
                placeholder="Total received"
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
