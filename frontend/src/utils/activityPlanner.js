/**
 * Generates general lifestyle & activity suggestions based on live weather conditions.
 * Note: These are general lifestyle suggestions, NOT official safety alerts.
 */
export function generateActivityPlan(currentWeather) {
  if (!currentWeather) {
    return {
      categoryLabel: '',
      summary: '',
      activities: [],
    };
  }

  const mainCondition = (currentWeather.condition?.main || '').toLowerCase();
  const temp = currentWeather.temperature;
  const units = currentWeather.units || 'metric';
  const tempCelsius = units === 'imperial' ? ((temp - 32) * 5) / 9 : temp;
  const windSpeedKmh =
    units === 'imperial'
      ? (currentWeather.wind?.speed || 0) * 1.60934
      : currentWeather.wind?.speed || 0;
  const humidity = currentWeather.humidity ?? 50;

  // Rainy / Stormy / Drizzle / Snow conditions -> Indoor-focused suggestions
  if (
    ['rain', 'drizzle', 'thunderstorm', 'snow', 'squall'].includes(mainCondition)
  ) {
    const isSnow = mainCondition === 'snow';
    return {
      categoryLabel: isSnow ? 'Snowy & Chilly Conditions' : 'Wet Weather Conditions',
      summary: isSnow
        ? 'Snowy conditions are ideal for cozy indoor plans or brief bundled-up sightseeing nearby.'
        : 'With precipitation in the area, indoor activities offer a comfortable, dry way to spend your day.',
      activities: [
        {
          id: 'museum-gallery',
          title: 'Visit a Local Museum or Art Gallery',
          type: 'indoor',
          duration: '1.5 – 3 hrs',
          iconKey: 'palette',
          reason: 'Stay dry while exploring exhibitions and cultural spaces.',
        },
        {
          id: 'cozy-cafe',
          title: 'Cafe Reading & Journaling Session',
          type: 'indoor',
          duration: '1 – 2 hrs',
          iconKey: 'coffee',
          reason: 'Relaxed indoor atmosphere suited for rainy or snowy skies.',
        },
        {
          id: 'home-fitness',
          title: 'Indoor Yoga, Stretching, or Gym Session',
          type: 'indoor',
          duration: '45 – 60 min',
          iconKey: 'dumbbell',
          reason: 'Keep up your daily movement routine regardless of weather.',
        },
        {
          id: 'cooking-cinema',
          title: 'Home Cooking Project or Cinema Screening',
          type: 'indoor',
          duration: '2 hrs',
          iconKey: 'film',
          reason: 'Great evening option when outdoor visibility and comfort drop.',
        },
      ],
    };
  }

  // Clear / Sunny conditions -> Outdoor-focused suggestions (adapted for heat/cold)
  if (mainCondition === 'clear') {
    if (tempCelsius >= 32) {
      return {
        categoryLabel: 'Clear & Warm Conditions',
        summary:
          'Skies are clear and temperatures are quite warm. Favor shaded, early-morning, or indoor midday plans.',
        activities: [
          {
            id: 'early-park-walk',
            title: 'Shaded Morning or Sunset Park Walk',
            type: 'outdoor',
            duration: '30 – 45 min',
            iconKey: 'trees',
            reason: 'Enjoy clear skies during cooler parts of the day.',
          },
          {
            id: 'aquatic-center',
            title: 'Swimming Pool or Waterside Lounge',
            type: 'outdoor',
            duration: '1 – 2 hrs',
            iconKey: 'waves',
            reason: 'Refreshing way to enjoy warm, sunny conditions.',
          },
          {
            id: 'botanical-indoor',
            title: 'Air-Conditioned Library or Science Center',
            type: 'indoor',
            duration: '1.5 – 2 hrs',
            iconKey: 'book',
            reason: 'Comfortable midday break away from peak afternoon warmth.',
          },
          {
            id: 'evening-patio',
            title: 'Evening Rooftop or Patio Dinner',
            type: 'outdoor',
            duration: '1.5 hrs',
            iconKey: 'utensils',
            reason: 'Clear evening skies provide pleasant post-sunset views.',
          },
        ],
      };
    }

    if (tempCelsius <= 8) {
      return {
        categoryLabel: 'Crisp & Clear Conditions',
        summary:
          'Bright skies with brisk temperatures—great for layered outdoor sightseeing paired with warm indoor stops.',
        activities: [
          {
            id: 'crisp-walk',
            title: 'Layered Brisk City or Park Walk',
            type: 'outdoor',
            duration: '40 – 60 min',
            iconKey: 'footprints',
            reason: 'Clear visibility and sunshine make for an energizing walk.',
          },
          {
            id: 'photo-stroll',
            title: 'Architecture & Street Photography Walk',
            type: 'outdoor',
            duration: '1 hr',
            iconKey: 'camera',
            reason: 'Crisp clear light enhances outdoor photography.',
          },
          {
            id: 'warm-bakery',
            title: 'Stop by a Local Bakery or Tea House',
            type: 'indoor',
            duration: '45 min',
            iconKey: 'coffee',
            reason: 'Warm up comfortably after your outdoor stroll.',
          },
          {
            id: 'indoor-climbing',
            title: 'Indoor Bouldering or Bowling',
            type: 'indoor',
            duration: '1.5 hrs',
            iconKey: 'dumbbell',
            reason: 'Active indoor fun when air temperatures are chilly.',
          },
        ],
      };
    }

    return {
      categoryLabel: 'Clear & Pleasant Conditions',
      summary:
        windSpeedKmh > 30
          ? 'Clear skies with noticeable breeze—great for open-air walks and photography.'
          : 'Clear skies and comfortable temperatures create great conditions for outdoor recreation.',
      activities: [
        {
          id: 'park-picnic',
          title: 'Outdoor Picnic or Botanical Garden Visit',
          type: 'outdoor',
          duration: '1.5 – 2.5 hrs',
          iconKey: 'trees',
          reason: `Clear skies and ${humidity}% humidity make open-air lounging comfortable.`,
        },
        {
          id: 'cycling-jog',
          title: 'Scenic Cycling or Morning Jog',
          type: 'outdoor',
          duration: '45 – 75 min',
          iconKey: 'bike',
          reason: 'Great visibility and pleasant temperature for outdoor cardio.',
        },
        {
          id: 'trail-hike',
          title: 'Nature Trail Hike or Waterfront Stroll',
          type: 'outdoor',
          duration: '1 – 2 hrs',
          iconKey: 'compass',
          reason: 'Sunny weather brings out crisp landscape views.',
        },
        {
          id: 'outdoor-market',
          title: 'Explore an Open-Air Market or Plaza',
          type: 'outdoor',
          duration: '1 hr',
          iconKey: 'camera',
          reason: 'Ideal weather for browsing local outdoor stalls.',
        },
      ],
    };
  }

  // Cloudy / Mist / Haze / Fog -> Walking & balanced suggestions
  return {
    categoryLabel: 'Cloudy & Mild Conditions',
    summary:
      'Overcast or diffused light reduces glare and makes walking and moderate outdoor errands especially comfortable.',
    activities: [
      {
        id: 'neighborhood-walk',
        title: 'Brisk Park Loop or Neighborhood Walk',
        type: 'outdoor',
        duration: '30 – 60 min',
        iconKey: 'footprints',
        reason: 'Soft cloud cover keeps direct sun glare low for comfortable walking.',
      },
      {
        id: 'coffee-stroll',
        title: 'Coffee Walk & Bookstore Browsing',
        type: 'outdoor',
        duration: '1 – 1.5 hrs',
        iconKey: 'coffee',
        reason: 'Easygoing mix of fresh air and indoor browsing.',
      },
      {
        id: 'heritage-walk',
        title: 'Self-Guided Heritage Walking Tour',
        type: 'outdoor',
        duration: '1.5 hrs',
        iconKey: 'compass',
        reason: 'Even lighting under clouds works well for sightseeing on foot.',
      },
      {
        id: 'indoor-workshop',
        title: 'Coworking, Hobby Workshop, or Cafe Catch-up',
        type: 'indoor',
        duration: '1.5 – 2 hrs',
        iconKey: 'book',
        reason: 'Reliable backup if cloud cover turns misty later in the day.',
      },
    ],
  };
}
