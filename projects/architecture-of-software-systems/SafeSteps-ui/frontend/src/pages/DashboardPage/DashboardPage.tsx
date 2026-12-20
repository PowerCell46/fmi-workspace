import { useEffect, useState } from 'react';
import { isOperatorOrAdmin } from '../../api/roles';
import { useAuth } from '../../contexts/AuthContext';
import { useNow } from '../../hooks/useNow';
import './DashboardPage.css';
import FloatingPanel from './FloatingPanel/FloatingPanel';
import LayerToggle from './LayerToggle/LayerToggle';
import MapFilterBar from './MapFilterBar/MapFilterBar';
import MapLegend from './MapLegend/MapLegend';
import MapStats from './MapStats/MapStats';
import SafetyMap from './SafetyMap/SafetyMap';
import { DEFAULT_MAP_FILTERS, matchesFilters, type MapFilters } from './mapFilters';
import { countSensorsByLevel } from './sensorLevel';
import { useMapData } from './useMapData';

const NOW_REFRESH_MS = 5000;

function DashboardPage() {
    const { user } = useAuth();
    const { sensors, openIncidents, status } = useMapData();
    const now = useNow(NOW_REFRESH_MS);
    const [areSensorsVisible, setAreSensorsVisible] = useState(true);
    const [areIncidentsVisible, setAreIncidentsVisible] = useState(true);
    const [filters, setFilters] = useState<MapFilters>(DEFAULT_MAP_FILTERS);
    const shownIncidents = openIncidents.filter((incident) => matchesFilters(incident, filters));

    useEffect(() => {
        document.title = 'SafeSteps – Map';
    }, []);

    return (
        <section className="dashboard-page">
            {status === 'loading' && <p className="dashboard-page-notice">Loading the map…</p>}
            {status === 'error' && <p className="dashboard-page-notice">The map could not be loaded.</p>}
            {status === 'ready' && (
                <>
                    <SafetyMap
                        sensors={sensors}
                        incidents={shownIncidents}
                        now={now}
                        areSensorsVisible={areSensorsVisible}
                        areIncidentsVisible={areIncidentsVisible}
                        hasOperatorAccess={user ? isOperatorOrAdmin(user.role) : false}
                    />
                    <div className="dashboard-page-overlay dashboard-page-overlay-top">
                        <FloatingPanel label="Layers and filters">
                            <h1 className="dashboard-page-title">Live safety map</h1>
                            <div className="dashboard-page-layers">
                                <LayerToggle
                                    label="Sensors"
                                    isChecked={areSensorsVisible}
                                    onChange={setAreSensorsVisible}
                                />
                                <LayerToggle
                                    label="Problems"
                                    isChecked={areIncidentsVisible}
                                    onChange={setAreIncidentsVisible}
                                />
                            </div>
                            <MapFilterBar
                                filters={filters}
                                shownCount={shownIncidents.length}
                                totalCount={openIncidents.length}
                                onChange={setFilters}
                                onReset={() => setFilters(DEFAULT_MAP_FILTERS)}
                            />
                        </FloatingPanel>
                        <MapStats
                            sensorCounts={countSensorsByLevel(sensors, now)}
                            openIncidentCount={shownIncidents.length}
                        />
                    </div>
                    <div className="dashboard-page-overlay dashboard-page-overlay-bottom">
                        <MapLegend />
                    </div>
                </>
            )}
        </section>
    );
}

export default DashboardPage;
