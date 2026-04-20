import { Link, useLocation } from 'react-router-dom';

export default function TopNav() {
  const location = useLocation();

  const navLinks = [
    { path: '/', label: 'Command Center' },
    { path: '/map', label: 'Hazard Map' },
    { path: '/risk-engine', label: 'Risk Engine' },
    { path: '/data', label: 'Data Management' },
  ];

  const now = new Date();
  const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="topnav">
      {/* LEFT: Wordmark */}
      <div className="topnav-left">
        <div style={{ display: 'flex', flexDirection: 'column', whiteSpace: 'nowrap' }}>
          <span className="topnav-wordmark">CatRisk AI</span>
          <span style={{ color: 'rgba(255,255,255,0.45)', fontSize: '9px', letterSpacing: '0.08em', textTransform: 'uppercase', lineHeight: 1 }}>Catastrophe Risk</span>
        </div>
        <div className="topnav-divider" />
      </div>

      {/* CENTER: Nav Links */}
      <div className="topnav-center">
        {navLinks.map((link) => {
          const isActive = link.path === '/'
            ? location.pathname === '/'
            : location.pathname.startsWith(link.path);
          return (
            <Link
              key={link.path}
              to={link.path}
              className={`topnav-link${isActive ? ' active' : ''}`}
            >
              {link.label}
            </Link>
          );
        })}
      </div>

      {/* RIGHT: Status + Time */}
      <div className="topnav-right">
        <div className="status-pill">
          <div className="dot" />
          <span>Pipeline Healthy</span>
        </div>
        <div className="topnav-divider" />
        <div className="topnav-meta-group">
          <span>GIS: {timeStr}</span>
          <span>Weather: {timeStr}</span>
        </div>
      </div>
    </div>
  );
}
