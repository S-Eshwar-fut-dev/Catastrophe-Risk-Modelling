export default function TimeSlider({ value, onChange, max = 72 }) {
  const ticks = [0, 12, 24, 36, 48, 60, 72].filter((t) => t <= max);

  return (
    <div className="time-slider-container">
      <div className="time-slider-label">
        <span>Hazard Evolution Timeline</span>
        <strong>+{value}h from now</strong>
      </div>
      <input
        type="range"
        className="time-slider"
        min={0}
        max={max}
        step={1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      <div className="time-slider-ticks">
        {ticks.map((t) => (
          <span key={t}>{t === 0 ? 'Now' : `+${t}h`}</span>
        ))}
      </div>
    </div>
  );
}
