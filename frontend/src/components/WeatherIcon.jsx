import {
  Sun,
  Moon,
  Cloud,
  CloudSun,
  CloudMoon,
  CloudRain,
  CloudDrizzle,
  CloudLightning,
  Snowflake,
  CloudFog,
  Wind,
} from 'lucide-react';

export function WeatherIcon({ conditionId = 800, iconCode = '01d', size = 28, className = '' }) {
  const isNight = typeof iconCode === 'string' && iconCode.endsWith('n');

  // Thunderstorm (200-232)
  if (conditionId >= 200 && conditionId < 300) {
    return <CloudLightning size={size} className={`weather-icon storm ${className}`} />;
  }

  // Drizzle (300-321)
  if (conditionId >= 300 && conditionId < 400) {
    return <CloudDrizzle size={size} className={`weather-icon rain ${className}`} />;
  }

  // Rain (500-531)
  if (conditionId >= 500 && conditionId < 600) {
    return <CloudRain size={size} className={`weather-icon rain ${className}`} />;
  }

  // Snow (600-622)
  if (conditionId >= 600 && conditionId < 700) {
    return <Snowflake size={size} className={`weather-icon snow ${className}`} />;
  }

  // Atmosphere: Mist, Haze, Fog, Squall (701-781)
  if (conditionId >= 700 && conditionId < 800) {
    if (conditionId === 771 || conditionId === 781) {
      return <Wind size={size} className={`weather-icon wind ${className}`} />;
    }
    return <CloudFog size={size} className={`weather-icon mist ${className}`} />;
  }

  // Clear (800)
  if (conditionId === 800) {
    return isNight ? (
      <Moon size={size} className={`weather-icon moon ${className}`} />
    ) : (
      <Sun size={size} className={`weather-icon sun ${className}`} />
    );
  }

  // Few / Scattered Clouds (801-802)
  if (conditionId === 801 || conditionId === 802) {
    return isNight ? (
      <CloudMoon size={size} className={`weather-icon cloud-night ${className}`} />
    ) : (
      <CloudSun size={size} className={`weather-icon cloud-sun ${className}`} />
    );
  }

  // Broken / Overcast Clouds (803-804)
  return <Cloud size={size} className={`weather-icon cloud ${className}`} />;
}
