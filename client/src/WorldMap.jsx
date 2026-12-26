import { useLayoutEffect, useRef, useState } from 'react';
import { Maximize, Minimize, Minus, Plus, RotateCcw } from 'lucide-react';
import world from './worldPaths.json';
import './WorldMap.css';

const { width, height, countries } = world;
const initialView = { x: width / 2, y: height / 2, zoom: 1 };
const maxZoom = 32;
const clamp = (n, min, max) => Math.max(min, Math.min(n, max));

// Keep the map point beneath the gesture's starting midpoint under its new midpoint.
function transform(view, from, to, scale, size) {
  const zoom = clamp(view.zoom * scale, 1, maxZoom);
  const dx = Math.min(width, size.w / zoom) / 2;
  const dy = Math.min(height, size.h / zoom) / 2;
  return {
    zoom,
    x: clamp(view.x + from.x / view.zoom - to.x / zoom, dx, width - dx),
    y: clamp(view.y + from.y / view.zoom - to.y / zoom, dy, height - dy),
  };
}

function measure(pointers) {
  const [a, b = a] = pointers.values();
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, distance: Math.hypot(a.x - b.x, a.y - b.y) };
}

export default function WorldMap({ supportedCodes, selectedCode, onSelect }) {
  const [view, setView] = useState(() => window.innerWidth <= 760 ? { x: 535, y: 210, zoom: 2 } : initialView);
  const container = useRef(null);
  const svg = useRef(null);
  const [expanded, setExpanded] = useState(false);
  const [size, setSize] = useState({ w: width, h: height });
  const pointers = useRef(new Map());
  const tap = useRef(null);
  const origin = { x: 0, y: 0 };

  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const { width: w, height: h } = entry.contentRect;
      if (!w || !h) return;
      const unit = Math.max(width / w, height / h);
      const next = { w: w * unit, h: h * unit };
      setSize(next);
      setView(current => transform(current, origin, origin, 1, next));
      pointers.current.clear();
      tap.current = null;
    });
    observer.observe(svg.current);
    const sync = () => setExpanded(document.fullscreenElement === container.current);
    const escape = event => { if (event.key === 'Escape') setExpanded(false); };
    document.addEventListener('fullscreenchange', sync);
    document.addEventListener('keydown', escape);
    return () => {
      observer.disconnect();
      document.removeEventListener('fullscreenchange', sync);
      document.removeEventListener('keydown', escape);
    };
  }, []);

  async function toggleFullscreen() {
    if (expanded) {
      if (document.fullscreenElement === container.current) await document.exitFullscreen();
      setExpanded(false);
    } else {
      setExpanded(true);
      // Keep the full-window layout when native fullscreen is unavailable.
      try { await container.current.requestFullscreen?.(); } catch {}
    }
  }

  function choose(code) {
    if (expanded) toggleFullscreen();
    onSelect(code === selectedCode ? '' : code);
  }

  function zoomBy(factor) {
    setView(current => transform(current, origin, origin, factor, size));
  }

  function point(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    return { x: ((event.clientX - rect.left) / rect.width - .5) * size.w,
      y: ((event.clientY - rect.top) / rect.height - .5) * size.h };
  }

  function start(event) {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const active = pointers.current;
    active.set(event.pointerId, point(event));
    tap.current = active.size === 1 ? {
      code: event.target.closest('[data-code]')?.dataset.code,
      x: event.clientX, y: event.clientY,
    } : null;
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function move(event) {
    const active = pointers.current;
    if (!active.has(event.pointerId)) return;
    const start = tap.current;
    if (start && Math.hypot(event.clientX - start.x, event.clientY - start.y) < 6) return;
    tap.current = null;
    const before = measure(active);
    active.set(event.pointerId, point(event));
    const after = measure(active);
    const scale = before.distance && after.distance ? after.distance / before.distance : 1;
    setView(current => transform(current, before, after, scale, size));
  }

  function finish(event) {
    if (!pointers.current.delete(event.pointerId)) return;
    const target = tap.current;
    tap.current = null;
    if (event.type === 'pointerup' && supportedCodes.has(target?.code)) choose(target.code);
  }

  const w = size.w / view.zoom, h = size.h / view.zoom;
  const selected = countries.find(country => country.code === selectedCode);
  return <div ref={container} className={expanded ? 'world-map is-expanded' : 'world-map'}>
    <svg ref={svg} aria-label="Choose a country" role="group"
      viewBox={`${view.x - w / 2} ${view.y - h / 2} ${w} ${h}`}
      onPointerDown={start} onPointerMove={move} onPointerUp={finish}
      onPointerCancel={finish} onLostPointerCapture={finish}>
      {countries.map(({ code, name, d, cx, cy }) => {
        const available = supportedCodes.has(code);
        return <g key={code} data-code={code}
          role={available ? 'button' : undefined} tabIndex={available ? 0 : undefined}
          aria-label={name} aria-pressed={available ? selectedCode === code : undefined}
          onClick={event => {
            // Assistive technology can issue a click without pointer events.
            if (available && event.detail === 0) choose(code);
          }}
          onFocus={event => {
            if (!available || !event.target.matches(':focus-visible')) return;
            setView(current => transform({ ...current, x: cx, y: cy }, origin, origin, 1, size));
          }}
          onKeyDown={event => {
            if (available && ['Enter', ' '].includes(event.key)) {
              event.preventDefault();
              choose(code);
            }
          }}>
          <title>{name}</title>
          <path d={d} fillRule="evenodd" vectorEffect="non-scaling-stroke" />
          {available && <circle cx={cx} cy={cy} r={3 / view.zoom} />}
        </g>;
      })}
      {/* Paint selection last without changing keyboard order or pointer targets. */}
      {selected && <path className="country-highlight" d={selected.d} fillRule="evenodd"
        vectorEffect="non-scaling-stroke" pointerEvents="none" aria-hidden="true" />}
    </svg>
    <div className="world-map-toolbar">
      <div className="world-map-key"><span>Available</span><span>Unavailable</span></div>
      <div className="world-map-actions">
        <button type="button" aria-label="Zoom out" disabled={view.zoom <= 1} onClick={() => zoomBy(.5)}><Minus size={18} /></button>
        <button type="button" aria-label="Zoom in" disabled={view.zoom >= maxZoom} onClick={() => zoomBy(2)}><Plus size={18} /></button>
        <button type="button" aria-label="Reset map" onClick={() => setView(initialView)}><RotateCcw size={16} /></button>
        <button type="button" aria-label={expanded ? 'Exit fullscreen' : 'Enter fullscreen'} onClick={toggleFullscreen}>
          {expanded ? <Minimize size={18} /> : <Maximize size={18} />}
        </button>
      </div>
    </div>
  </div>;
}
