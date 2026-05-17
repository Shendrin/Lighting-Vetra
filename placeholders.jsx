// Subtle striped image placeholders. Hebrew labels describe what should go here.
// No hand-drawn product SVGs — these intentionally read as "drop a photo here".

const Stripes = ({ tone = 'light', angle = 135, opacity = 0.06 }) => {
  const stripeColor = tone === 'light' ? '#1A1815' : '#F5F1EA';
  return {
    backgroundImage: `repeating-linear-gradient(${angle}deg, ${stripeColor}00 0 14px, ${stripeColor}${Math.round(opacity*255).toString(16).padStart(2,'0')} 14px 15px)`,
  };
};

function Placeholder({ label, sub, ratio = '1 / 1', tone = 'cream', style }) {
  const tones = {
    cream:   { bg: '#EDE7DC', ink: 'rgba(26,24,21,0.42)' },
    bone:    { bg: '#E5DFD2', ink: 'rgba(26,24,21,0.50)' },
    sand:    { bg: '#D8CFBE', ink: 'rgba(26,24,21,0.55)' },
    ink:     { bg: '#1A1815', ink: 'rgba(245,241,234,0.55)' },
    brand:   { bg: '#E84A1F', ink: 'rgba(245,241,234,0.75)' },
  };
  const t = tones[tone] || tones.cream;
  return (
    <div
      style={{
        aspectRatio: ratio,
        background: t.bg,
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'space-between',
        padding: '14px 16px',
        ...Stripes({ tone: tone === 'ink' || tone === 'brand' ? 'dark' : 'light' }),
        ...style,
      }}
      dir="ltr"
    >
      <span style={{
        fontFamily: 'JetBrains Mono, ui-monospace, monospace',
        fontSize: 10, letterSpacing: '0.04em',
        color: t.ink, textTransform: 'uppercase',
      }}>
        {label}
      </span>
      {sub && (
        <span style={{
          fontFamily: 'JetBrains Mono, ui-monospace, monospace',
          fontSize: 10, letterSpacing: '0.04em',
          color: t.ink,
        }}>
          {sub}
        </span>
      )}
      {/* corner brackets — quietly suggest "image slot" */}
      <svg style={{position:'absolute', top:8, left:8, width:10, height:10}} viewBox="0 0 10 10" fill="none">
        <path d="M0 0 H6 M0 0 V6" stroke={t.ink} strokeWidth="1"/>
      </svg>
      <svg style={{position:'absolute', top:8, right:8, width:10, height:10}} viewBox="0 0 10 10" fill="none">
        <path d="M10 0 H4 M10 0 V6" stroke={t.ink} strokeWidth="1"/>
      </svg>
      <svg style={{position:'absolute', bottom:8, left:8, width:10, height:10}} viewBox="0 0 10 10" fill="none">
        <path d="M0 10 H6 M0 10 V4" stroke={t.ink} strokeWidth="1"/>
      </svg>
      <svg style={{position:'absolute', bottom:8, right:8, width:10, height:10}} viewBox="0 0 10 10" fill="none">
        <path d="M10 10 H4 M10 10 V4" stroke={t.ink} strokeWidth="1"/>
      </svg>
    </div>
  );
}

Object.assign(window, { Placeholder });
