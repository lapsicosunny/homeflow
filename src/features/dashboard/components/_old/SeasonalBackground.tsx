import React from 'react';
import { Season } from '../../../LandDashboard/utils/timeAndSeason';

// Importar fondos estacionales
import paisajePrimavera from '../../../../assets/paisajes/primavera/paisaje primavera.png';
import paisajeVerano from '../../../../assets/paisajes/verano/paisaje verano.png';
import paisajeOtono from '../../../../assets/paisajes/otoño/paisaje otoño.png';
import paisajeInvierno from '../../../../assets/paisajes/invierno/paisaje invierno.png';

interface SeasonalBackgroundProps {
  season: Season;
}

// Mapeo de estaciones a imágenes de fondo
const SEASONAL_BACKGROUNDS: Record<Season, string> = {
  spring: paisajePrimavera,
  summer: paisajeVerano,
  autumn: paisajeOtono,
  winter: paisajeInvierno,
  christmas: paisajeInvierno, // Navidad usa el paisaje de invierno
  default: paisajePrimavera // Por defecto primavera
};

export const SeasonalBackground: React.FC<SeasonalBackgroundProps> = ({ season }) => {
  const backgroundImage = SEASONAL_BACKGROUNDS[season];

  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden">
      <div
        style={{
          width: '100%',
          height: '100%',
          position: 'relative'
        }}
      >
        <img
          src={backgroundImage}
          alt={`Paisaje ${season}`}
          style={{
            width: '120%',
            height: '120%',
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            objectFit: 'cover',
            objectPosition: 'center center',
            imageRendering: 'auto',
            transition: 'opacity 1s ease-in-out'
          }}
        />
      </div>
    </div>
  );
};
