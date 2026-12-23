import { useId } from 'react';
import { US_MAP } from '../../data/usOutline.generated';
import { getSeason, Season } from '../../utils/season';
import './MapWeather.css';

// Pixel art: "a" and "b" are the season's two colours, "." is empty.
const SPRITES: Record<Season, string[]> = {
    winter: ['.a.', 'aba', '.a.'],
    spring: ['.aa', 'aab', 'ab.'],
    summer: ['.a.', 'aba', '.a.'],
    fall: ['..a', 'aab', 'ab.', 'b..'],
};

const PIXEL = 3;

// Fixed spots, spread by hand so pieces don't bunch up: [x, y when standing still, size, seconds per loop].
const PIECES = [
    [46, 62, 1, 13], [70, 118, 0.8, 16], [92, 34, 0.8, 15], [112, 92, 1, 12],
    [134, 140, 0.8, 17], [152, 52, 1, 14], [174, 108, 0.8, 16], [196, 74, 1, 13],
    [216, 138, 0.8, 15], [236, 96, 1, 12], [258, 150, 0.8, 16], [286, 58, 0.8, 14],
];

/** Seasonal weather, clipped to the land. Must be placed inside the map's svg. */
export const MapWeather = () => {
    const clipId = useId();
    const season = getSeason();

    return (
        <g className={`map-weather map-weather--${season}`} clipPath={`url(#${clipId})`}>
            <clipPath id={clipId}>
                <path d={US_MAP.outline} />
            </clipPath>
            {PIECES.map(([x, y, size, seconds], index) => (
                <g key={x} transform={`translate(${x} ${season === 'summer' ? y : 0}) scale(${size})`}>
                    <g
                        className="map-weather-piece"
                        style={{
                            '--rest': `${y / size}px`,
                            animationDuration: `${seconds}s`,
                            // Negative, so pieces are already spread down the map when the page opens.
                            // Stepping by the golden ratio keeps neighbours at different heights.
                            animationDelay: `${-((index * 0.618) % 1) * seconds}s`,
                        } as React.CSSProperties}
                    >
                        {SPRITES[season].flatMap((row, rowIndex) => [...row].map((cell, column) => cell !== '.' && (
                            <rect
                                key={`${rowIndex}-${column}`}
                                className={`map-weather-${cell}`}
                                x={column * PIXEL}
                                y={rowIndex * PIXEL}
                                width={PIXEL}
                                height={PIXEL}
                            />
                        )))}
                    </g>
                </g>
            ))}
        </g>
    );
};
