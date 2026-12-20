import './Terrain.css';

interface TerrainProps {
    isShifted: boolean;
}

const SENSOR_PINS = [
    { left: '62%', top: '34%' },
    { left: '30%', top: '72%' },
    { left: '78%', top: '76%' },
];

function Terrain({ isShifted }: TerrainProps) {
    return (
        <div className="terrain" aria-hidden="true">
            <div className={isShifted ? 'terrain-map terrain-map-shifted' : 'terrain-map'}>
                {SENSOR_PINS.map((position) => (
                    <span
                        key={`${position.left}-${position.top}`}
                        className="terrain-pin"
                        style={position}
                    />
                ))}
            </div>
        </div>
    );
}

export default Terrain;
