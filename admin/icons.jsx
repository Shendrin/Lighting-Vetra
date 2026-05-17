// AURALUX admin — icon set. Simple 24×24 stroked SVGs.
// All accept className/style/size; default 18px, currentColor.

function Icon({ d, size = 18, style, className, viewBox = '0 0 24 24', fill = 'none', stroke = 'currentColor', sw = 1.6 }) {
  return (
    <svg width={size} height={size} viewBox={viewBox} fill={fill} stroke={stroke}
      strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round"
      style={{ flexShrink: 0, display: 'inline-block', verticalAlign: 'middle', ...style }}
      className={className}
    >
      {typeof d === 'string' ? <path d={d} /> : d}
    </svg>
  );
}

const I = {
  dashboard:    (p) => <Icon {...p} d={<><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></>} />,
  box:          (p) => <Icon {...p} d={<><path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/></>} />,
  layers:       (p) => <Icon {...p} d={<><path d="M12 2l9 5-9 5-9-5 9-5z"/><path d="M3 12l9 5 9-5"/><path d="M3 17l9 5 9-5"/></>} />,
  cart:         (p) => <Icon {...p} d={<><path d="M3 4h2l2 12h12l2-8H6"/><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/></>} />,
  users:        (p) => <Icon {...p} d={<><circle cx="9" cy="8" r="3.5"/><path d="M2.5 21a6.5 6.5 0 0113 0"/><path d="M16 11a3.5 3.5 0 100-7"/><path d="M22 21a6 6 0 00-6-6"/></>} />,
  tag:          (p) => <Icon {...p} d={<><path d="M20.6 13.4L13 21l-9-9V4h8l8.6 8.6a1 1 0 010 1.4z"/><circle cx="8" cy="8" r="1.5"/></>} />,
  cartX:        (p) => <Icon {...p} d={<><path d="M3 4h2l2 12h12"/><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M14 7l5 5m0-5l-5 5"/></>} />,
  mail:         (p) => <Icon {...p} d={<><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></>} />,
  file:         (p) => <Icon {...p} d={<><path d="M14 3H6a2 2 0 00-2 2v14a2 2 0 002 2h12a2 2 0 002-2V9z"/><path d="M14 3v6h6"/></>} />,
  menu:         (p) => <Icon {...p} d={<><path d="M3 7h18M3 12h18M3 17h18"/></>} />,
  bar:          (p) => <Icon {...p} d={<><path d="M3 21h18"/><rect x="5" y="11" width="3" height="7"/><rect x="11" y="6" width="3" height="12"/><rect x="17" y="14" width="3" height="4"/></>} />,
  image:        (p) => <Icon {...p} d={<><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 17l-5-5-7 8"/></>} />,
  shield:       (p) => <Icon {...p} d={<><path d="M12 2l8 4v6c0 5-3.5 9-8 10-4.5-1-8-5-8-10V6l8-4z"/></>} />,
  settings:     (p) => <Icon {...p} d={<><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 01-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 010-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 014 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9c.3.7 1 1.1 1.5 1.1H21a2 2 0 010 4h-.1a1.7 1.7 0 00-1.5 1z"/></>} />,
  bell:         (p) => <Icon {...p} d={<><path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 01-3.4 0"/></>} />,
  search:       (p) => <Icon {...p} d={<><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></>} />,
  plus:         (p) => <Icon {...p} d="M12 5v14M5 12h14" />,
  x:            (p) => <Icon {...p} d="M6 6l12 12M18 6L6 18" />,
  check:        (p) => <Icon {...p} d="M5 12l5 5L20 7" />,
  chevDown:     (p) => <Icon {...p} d="M6 9l6 6 6-6" />,
  chevLeft:     (p) => <Icon {...p} d="M15 6l-6 6 6 6" />,
  chevRight:    (p) => <Icon {...p} d="M9 6l6 6-6 6" />,
  arrowLeft:    (p) => <Icon {...p} d="M19 12H5M12 19l-7-7 7-7" />,
  arrowRight:   (p) => <Icon {...p} d="M5 12h14M12 5l7 7-7 7" />,
  arrowUpRight: (p) => <Icon {...p} d="M7 17L17 7M9 7h8v8" />,
  trash:        (p) => <Icon {...p} d={<><path d="M3 6h18"/><path d="M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2"/><path d="M5 6l1 14a2 2 0 002 2h8a2 2 0 002-2l1-14"/></>} />,
  copy:         (p) => <Icon {...p} d={<><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 00-2-2H5a2 2 0 00-2 2v9a2 2 0 002 2h3"/></>} />,
  edit:         (p) => <Icon {...p} d={<><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 113 3L7 19l-4 1 1-4 12.5-12.5z"/></>} />,
  more:         (p) => <Icon {...p} d={<><circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/></>} fill="currentColor" sw="0" />,
  drag:         (p) => <Icon {...p} d={<><circle cx="9" cy="6" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="9" cy="18" r="1"/><circle cx="15" cy="6" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="18" r="1"/></>} fill="currentColor" sw="0" />,
  filter:       (p) => <Icon {...p} d="M3 5h18l-7 9v6l-4-2v-4L3 5z" />,
  sort:         (p) => <Icon {...p} d="M7 3v18M7 21l-3-3M7 21l3-3M17 21V3M17 3l-3 3M17 3l3 3" />,
  eye:          (p) => <Icon {...p} d={<><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></>} />,
  download:     (p) => <Icon {...p} d="M12 4v12m0 0l-4-4m4 4l4-4M4 20h16" />,
  upload:       (p) => <Icon {...p} d="M12 20V8m0 0l-4 4m4-4l4 4M4 4h16" />,
  external:     (p) => <Icon {...p} d="M14 3h7v7M21 3l-9 9M19 14v5a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h5" />,
  print:        (p) => <Icon {...p} d={<><path d="M6 9V2h12v7"/><rect x="3" y="9" width="18" height="9" rx="2"/><path d="M6 14h12v8H6z"/></>} />,
  store:        (p) => <Icon {...p} d={<><path d="M3 9l1.5-5h15L21 9"/><path d="M3 9v11a1 1 0 001 1h16a1 1 0 001-1V9"/><path d="M3 9c0 2 1.5 3 3 3s3-1 3-3M9 9c0 2 1.5 3 3 3s3-1 3-3M15 9c0 2 1.5 3 3 3s3-1 3-3"/></>} />,
  logout:       (p) => <Icon {...p} d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" />,
  alert:        (p) => <Icon {...p} d={<><path d="M10.3 3.9L1.8 18a2 2 0 001.7 3h17a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z"/><path d="M12 9v4M12 17.5v.1"/></>} />,
  star:         (p) => <Icon {...p} d="M12 2l3 6.7 7.3.8-5.4 5 1.5 7.2L12 18l-6.4 3.7L7.1 14.5 1.7 9.5l7.3-.8L12 2z" />,
  truck:        (p) => <Icon {...p} d={<><path d="M1 3h13v13H1z"/><path d="M14 8h4l3 3v5h-7"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="16.5" cy="18.5" r="2.5"/></>} />,
  credit:       (p) => <Icon {...p} d={<><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></>} />,
  refresh:      (p) => <Icon {...p} d={<><path d="M3 12a9 9 0 0114-7l3 3"/><path d="M20 4v5h-5"/><path d="M21 12a9 9 0 01-14 7l-3-3"/><path d="M4 20v-5h5"/></>} />,
  grip:         (p) => <Icon {...p} d={<><circle cx="9" cy="5" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="19" r="1"/></>} fill="currentColor" sw="0" />,
  calendar:     (p) => <Icon {...p} d={<><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M3 10h18M8 2v4M16 2v4"/></>} />,
  trend:        (p) => <Icon {...p} d="M3 17l6-6 4 4 8-8M14 7h7v7" />,
  trendDown:    (p) => <Icon {...p} d="M3 7l6 6 4-4 8 8M14 17h7v-7" />,
  globe:        (p) => <Icon {...p} d={<><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18"/></>} />,
  link:         (p) => <Icon {...p} d="M10 14a5 5 0 007 0l3-3a5 5 0 00-7-7l-2 2M14 10a5 5 0 00-7 0l-3 3a5 5 0 007 7l2-2" />,
  send:         (p) => <Icon {...p} d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />,
};

Object.assign(window, { Icon, I });
