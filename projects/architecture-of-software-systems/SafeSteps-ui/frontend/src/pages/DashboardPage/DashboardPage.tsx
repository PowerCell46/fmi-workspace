import { useEffect, useState } from 'react';
import { isOperatorOrAdmin } from '../../api/roles';
import { useAuth } from '../../contexts/AuthContext';
import { useNow } from '../../hooks/useNow';
import './DashboardPage.css';
import FloatingPanel from './FloatingPanel/FloatingPanel';
import LayerToggle from './LayerToggle/LayerToggle';
import MapLegend from './MapLegend/MapLegend';
import MapStats from './MapStats/MapStats';
import SafetyMap from './SafetyMap/SafetyMap';
import { countSensorsByLevel } from './sensorLevel';
import { useMapData } from './useMapData';

const NOW_REFRESH_MS = 5000;

function DashboardPage() {
    const { user } = useAuth();
    const { sensors, openIncidents, status } = useMapData();
    const now = useNow(NOW_REFRESH_MS);
    const [areSensorsVisible, setAreSensorsVisible] = useState(true);
    const [areIncidentsVisible, setAreIncidentsVisible] = useState(true);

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
                        incidents={openIncidents}
                        now={now}
                        areSensorsVisible={areSensorsVisible}
                        areIncidentsVisible={areIncidentsVisible}
                        hasOperatorAccess={user ? isOperatorOrAdmin(user.role) : false}
                    />
                    <div className="dashboard-page-overlay dashboard-page-overlay-top">
                        <FloatingPanel label="Layers">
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
                        </FloatingPanel>
                        <MapStats
                            sensorCounts={countSensorsByLevel(sensors, now)}
                            openIncidentCount={openIncidents.length}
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
