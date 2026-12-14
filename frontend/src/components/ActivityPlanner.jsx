import { useState } from 'react';
import {
  Sparkles,
  Info,
  Trees,
  Coffee,
  Palette,
  Dumbbell,
  Film,
  Waves,
  BookOpen,
  Utensils,
  Footprints,
  Camera,
  Bike,
  Compass,
  Clock,
} from 'lucide-react';
import { generateActivityPlan } from '../utils/activityPlanner';

const ACTIVITY_ICONS = {
  trees: Trees,
  coffee: Coffee,
  palette: Palette,
  dumbbell: Dumbbell,
  film: Film,
  waves: Waves,
  book: BookOpen,
  utensils: Utensils,
  footprints: Footprints,
  camera: Camera,
  bike: Bike,
  compass: Compass,
};

export function ActivityPlanner({ weather }) {
  const [filter, setFilter] = useState('all');

  if (!weather) return null;

  const plan = generateActivityPlan(weather);
  const filteredActivities =
    filter === 'all'
      ? plan.activities
      : plan.activities.filter((item) => item.type === filter);

  return (
    <section className="glass-card fade-in-up" aria-label="Smart activity planner">
      <div className="section-header wrap-header">
        <div>
          <div className="title-with-pill">
            <h3 className="section-title">Smart Activity Planner</h3>
            <span className="planner-tag">
              <Sparkles size={13} />
              {plan.categoryLabel}
            </span>
          </div>
          <p className="section-subtitle">{plan.summary}</p>
        </div>

        <div className="filter-pills" role="group" aria-label="Filter activities">
          {['all', 'outdoor', 'indoor'].map((tab) => (
            <button
              key={tab}
              type="button"
              className={`filter-pill ${filter === tab ? 'active' : ''}`}
              onClick={() => setFilter(tab)}
            >
              {tab === 'all' ? 'All' : tab === 'outdoor' ? 'Outdoor' : 'Indoor'}
            </button>
          ))}
        </div>
      </div>

      <div className="disclaimer-banner" role="note">
        <Info size={16} className="disclaimer-icon" />
        <span>
          <strong>General Suggestions Only:</strong> These lifestyle ideas are tailored to current weather conditions and are <strong>not</strong> official weather warnings or safety alerts.
        </span>
      </div>

      {filteredActivities.length === 0 ? (
        <p className="empty-inline-text">
          No {filter} activities match the current filter. Select <strong>All</strong> to view every recommendation.
        </p>
      ) : (
        <div className="activities-grid">
          {filteredActivities.map((activity) => {
            const Icon = ACTIVITY_ICONS[activity.iconKey] || Compass;
            return (
              <article key={activity.id} className="activity-card">
                <div className="activity-top">
                  <div className={`activity-icon-wrap ${activity.type}`}>
                    <Icon size={20} />
                  </div>
                  <span className={`activity-type-badge ${activity.type}`}>
                    {activity.type === 'outdoor' ? 'Outdoor' : 'Indoor'}
                  </span>
                </div>

                <h4 className="activity-title">{activity.title}</h4>
                <p className="activity-reason">{activity.reason}</p>

                <div className="activity-footer">
                  <span className="activity-duration">
                    <Clock size={13} />
                    {activity.duration}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
