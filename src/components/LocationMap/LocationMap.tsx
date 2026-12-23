import { geoAlbersUsa } from 'd3-geo';
import { Link } from 'react-router-dom';
import { US_MAP } from '../../data/usOutline.generated';
import { Job } from '../../types/content';
import { MapWeather } from './MapWeather';
import './LocationMap.css';

const projection = geoAlbersUsa().scale(US_MAP.scale).translate(US_MAP.translate);

interface LocationMapProps {
    jobs: Job[];
}

/** Small map of every place in the work history. Opens the full map. */
export const LocationMap = ({ jobs }: LocationMapProps) => {
    const places = new Map<string, [number, number]>();
    for (const { location } of jobs) {
        const point = location && projection(location.coordinates);
        if (point) places.set(`${location.city}, ${location.state}`, point);
    }

    return (
        <Link className="location-map" to="/history">
            <svg viewBox={US_MAP.viewBox} aria-hidden="true">
                <path d={US_MAP.outline} />
                <MapWeather />
                {[...places].map(([name, [x, y]]) => <circle key={name} cx={x} cy={y} r="5" />)}
            </svg>
            <span>Explore my work history</span>
        </Link>
    );
};
