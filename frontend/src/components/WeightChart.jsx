export function WeightChart({ logs, target }) {
  const width = 680;
  const height = 280;
  const pad = { l: 42, r: 16, t: 20, b: 36 };
  const weights = logs.map((item) => item.weight);
  const min = Math.min(...weights, target) - 1.2;
  const max = Math.max(...weights, target) + 1.2;
  const span = max - min || 1;
  const innerW = width - pad.l - pad.r;
  const innerH = height - pad.t - pad.b;

  const x = (index) =>
    logs.length === 1 ? pad.l + innerW / 2 : pad.l + (index / (logs.length - 1)) * innerW;
  const y = (weight) => pad.t + (1 - (weight - min) / span) * innerH;
  const line = logs.map((item, index) => `${index === 0 ? "M" : "L"} ${x(index)} ${y(item.weight)}`).join(" ");
  const area = `${line} L ${x(logs.length - 1)} ${pad.t + innerH} L ${x(0)} ${pad.t + innerH} Z`;
  const ticks = [min + span * 0.15, (min + max) / 2, max - span * 0.1];

  return (
    <svg className="weight-chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Weight history">
      <defs>
        <linearGradient id="weightFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d6ff3c" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#d6ff3c" stopOpacity="0" />
        </linearGradient>
      </defs>
      {ticks.map((tick) => (
        <g key={tick}>
          <line className="chart-grid" x1={pad.l} x2={width - pad.r} y1={y(tick)} y2={y(tick)} />
          <text className="chart-label" x={pad.l - 8} y={y(tick) + 4} textAnchor="end">
            {tick.toFixed(0)}
          </text>
        </g>
      ))}
      <line
        className="chart-target"
        x1={pad.l}
        x2={width - pad.r}
        y1={y(target)}
        y2={y(target)}
      />
      <text className="chart-target-label" x={width - pad.r} y={y(target) - 8} textAnchor="end">
        Target {target} kg
      </text>
      <path d={area} fill="url(#weightFill)" />
      <path className="chart-line" d={line} />
      {logs.map((item, index) => (
        <g key={`${item.date}-${index}`}>
          <circle className="chart-dot" cx={x(index)} cy={y(item.weight)} r="4.5" />
          <text className="chart-label" x={x(index)} y={height - 10} textAnchor="middle">
            {item.date.slice(5)}
          </text>
        </g>
      ))}
    </svg>
  );
}
