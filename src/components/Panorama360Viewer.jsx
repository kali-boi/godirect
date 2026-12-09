import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Play,
  Pause,
  Move,
  Loader2,
  ArrowRight,
  ArrowUp,
  X,
  Compass,
  MousePointerClick
} from 'lucide-react';

/*
 * 360° walkthrough viewer (Zillow-style).
 *
 * Scene shape:
 *   {
 *     id, name, imageUrl,
 *     initialYaw?: number,                // degrees — direction you face on arrival
 *     hotspots?: [{ id, yaw, pitch, targetId }]  // doorways linking to other rooms
 *   }
 *
 * yaw = horizontal angle (degrees), pitch = vertical angle (degrees, negative = floor).
 * With `editable`, clicking the panorama places a doorway; changes go to onScenesChange.
 */

const SPHERE_RADIUS = 500;
const DEFAULT_FOV = 75;

const toVector = (yaw, pitch, out = new THREE.Vector3()) => {
  const phi = THREE.MathUtils.degToRad(90 - pitch);
  const theta = THREE.MathUtils.degToRad(yaw);
  return out.set(
    SPHERE_RADIUS * Math.sin(phi) * Math.cos(theta),
    SPHERE_RADIUS * Math.cos(phi),
    SPHERE_RADIUS * Math.sin(phi) * Math.sin(theta)
  );
};

const shortestYawDelta = (from, to) => ((((to - from) % 360) + 540) % 360) - 180;

const normalizeScenes = (scenes) =>
  (Array.isArray(scenes) ? scenes : [])
    .filter((s) => s?.imageUrl)
    .map((s, i) => ({
      ...s,
      id: s.id || `room-${i + 1}`,
      name: s.name || `Room ${i + 1}`,
      hotspots: Array.isArray(s.hotspots) ? s.hotspots : []
    }));

export default function Panorama360Viewer({
  scenes = [],
  editable = false,
  onScenesChange,
  initialSceneId
}) {
  const containerRef = useRef(null);
  const hotspotLayerRef = useRef(null);
  const hotspotEls = useRef(new Map());
  const draftEl = useRef(null);

  const safeScenes = useMemo(() => normalizeScenes(scenes), [scenes]);
  const [activeId, setActiveId] = useState(
    () => initialSceneId || safeScenes[0]?.id || null
  );
  const currentScene = safeScenes.find((s) => s.id === activeId) || safeScenes[0];

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [autoRotate, setAutoRotate] = useState(!editable);
  const [fade, setFade] = useState(false);
  const [draft, setDraft] = useState(null); // { yaw, pitch } while choosing a target room
  const [selectedHotspotId, setSelectedHotspotId] = useState(null);

  const st = useRef({
    lon: 0,
    lat: 0,
    targetLon: 0,
    targetLat: 0,
    fov: DEFAULT_FOV,
    targetFov: DEFAULT_FOV,
    isDragging: false,
    moved: false,
    downX: 0,
    downY: 0,
    downLon: 0,
    downLat: 0,
    autoRotate: !editable,
    busy: false,
    mesh: null,
    camera: null,
    renderer: null,
    loader: null,
    textures: new Map(),
    hotspots: [],
    draft: null,
    onClickPanorama: null
  });

  useEffect(() => {
    st.current.autoRotate = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    st.current.hotspots = currentScene?.hotspots || [];
  }, [currentScene]);

  useEffect(() => {
    st.current.draft = draft;
  }, [draft]);

  // ── Texture loading with cache ──
  const loadTexture = useCallback((url) => {
    const cache = st.current.textures;
    if (cache.has(url)) return cache.get(url);
    const promise = new Promise((resolve, reject) => {
      st.current.loader.load(
        url,
        (tex) => {
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.minFilter = THREE.LinearFilter;
          resolve(tex);
        },
        undefined,
        (err) => {
          cache.delete(url);
          reject(err);
        }
      );
    });
    cache.set(url, promise);
    return promise;
  }, []);

  // ── Three.js setup (once) ──
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 460;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(DEFAULT_FOV, width / height, 1, 1100);
    camera.position.set(0, 0, 0.1);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const geometry = new THREE.SphereGeometry(SPHERE_RADIUS, 60, 40);
    geometry.scale(-1, 1, 1);
    const material = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin('anonymous');

    Object.assign(st.current, { mesh, camera, renderer, loader });

    const dom = renderer.domElement;

    const onPointerDown = (e) => {
      dom.setPointerCapture?.(e.pointerId);
      const s = st.current;
      s.isDragging = true;
      s.moved = false;
      s.autoRotate = false;
      setAutoRotate(false);
      s.downX = e.clientX;
      s.downY = e.clientY;
      s.downLon = s.targetLon;
      s.downLat = s.targetLat;
      dom.style.cursor = 'grabbing';
    };

    const onPointerMove = (e) => {
      const s = st.current;
      if (!s.isDragging) return;
      const dx = s.downX - e.clientX;
      const dy = e.clientY - s.downY;
      if (Math.abs(dx) + Math.abs(dy) > 6) s.moved = true;
      const speed = 0.18 * (s.fov / DEFAULT_FOV);
      s.targetLon = s.downLon + dx * speed;
      s.targetLat = Math.max(-80, Math.min(80, s.downLat + dy * speed));
    };

    const onPointerUp = (e) => {
      const s = st.current;
      if (!s.isDragging) return;
      dom.releasePointerCapture?.(e.pointerId);
      s.isDragging = false;
      dom.style.cursor = editable ? 'crosshair' : 'grab';
      if (!s.moved && s.onClickPanorama) {
        const rect = dom.getBoundingClientRect();
        const ndc = new THREE.Vector3(
          ((e.clientX - rect.left) / rect.width) * 2 - 1,
          -((e.clientY - rect.top) / rect.height) * 2 + 1,
          0.5
        );
        const dir = ndc.unproject(camera).sub(camera.position).normalize();
        const pitch = 90 - THREE.MathUtils.radToDeg(Math.acos(dir.y));
        const yaw = THREE.MathUtils.radToDeg(Math.atan2(dir.z, dir.x));
        s.onClickPanorama({ yaw, pitch });
      }
    };

    const onWheel = (e) => {
      e.preventDefault();
      const s = st.current;
      s.targetFov = Math.max(40, Math.min(95, s.targetFov + e.deltaY * 0.04));
    };

    dom.style.cursor = editable ? 'crosshair' : 'grab';
    dom.addEventListener('pointerdown', onPointerDown);
    dom.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('pointercancel', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: false });

    const resizeObserver = new ResizeObserver(() => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    const lookTarget = new THREE.Vector3();
    const camDir = new THREE.Vector3();
    const tmp = new THREE.Vector3();

    // Place a DOM element over a yaw/pitch point; hide it when behind the camera.
    const placeEl = (el, yaw, pitch, w, h) => {
      toVector(yaw, pitch, tmp);
      const inFront = tmp.clone().normalize().dot(camDir) > 0.1;
      tmp.project(camera);
      const x = ((tmp.x + 1) / 2) * w;
      const y = ((1 - tmp.y) / 2) * h;
      const visible = inFront && x > -60 && x < w + 60 && y > -60 && y < h + 60;
      el.style.transform = `translate(${x}px, ${y}px)`;
      el.style.opacity = visible ? '1' : '0';
      el.style.pointerEvents = visible ? 'auto' : 'none';
    };

    let frameId;
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const s = st.current;

      if (s.autoRotate && !s.isDragging && !s.busy) s.targetLon += 0.05;

      s.lon += (s.targetLon - s.lon) * 0.1;
      s.lat += (s.targetLat - s.lat) * 0.1;
      s.fov += (s.targetFov - s.fov) * 0.12;

      if (Math.abs(camera.fov - s.fov) > 0.05) {
        camera.fov = s.fov;
        camera.updateProjectionMatrix();
      }

      toVector(s.lon, s.lat, lookTarget);
      camera.lookAt(lookTarget);
      camera.getWorldDirection(camDir);
      renderer.render(scene, camera);

      const w = container.clientWidth;
      const h = container.clientHeight;
      s.hotspots.forEach((hs) => {
        const el = hotspotEls.current.get(hs.id);
        if (el) placeEl(el, hs.yaw, hs.pitch, w, h);
      });
      if (s.draft && draftEl.current) placeEl(draftEl.current, s.draft.yaw, s.draft.pitch, w, h);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      dom.removeEventListener('pointerdown', onPointerDown);
      dom.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('pointercancel', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
      st.current.textures.forEach((p) => p.then((t) => t.dispose()).catch(() => {}));
      st.current.textures.clear();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (container.contains(dom)) container.removeChild(dom);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Show the current room's panorama ──
  useEffect(() => {
    const s = st.current;
    if (!s.mesh || !currentScene?.imageUrl) return undefined;
    let cancelled = false;

    setIsLoading(true);
    setLoadError('');
    loadTexture(currentScene.imageUrl)
      .then((tex) => {
        if (cancelled) return;
        s.mesh.material.map = tex;
        s.mesh.material.needsUpdate = true;
        setIsLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setIsLoading(false);
        setLoadError('Could not load this 360° room. Check the image link or its sharing permissions.');
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentScene?.imageUrl, loadTexture]);

  // Warm up rooms reachable from here so walking feels instant.
  useEffect(() => {
    if (isLoading) return;
    (currentScene?.hotspots || []).forEach((hs) => {
      const target = safeScenes.find((x) => x.id === hs.targetId);
      if (target) loadTexture(target.imageUrl).catch(() => {});
    });
  }, [isLoading, currentScene?.hotspots, safeScenes, loadTexture]);

  // ── Walking between rooms ──
  const walkTo = useCallback(
    async (targetId, viaHotspot) => {
      const s = st.current;
      const target = safeScenes.find((x) => x.id === targetId);
      if (!target || target.id === currentScene?.id || s.busy) return;

      s.busy = true;
      s.autoRotate = false;
      setAutoRotate(false);
      setDraft(null);
      setSelectedHotspotId(null);

      // 1. Turn toward the doorway and step forward (zoom in).
      if (viaHotspot) {
        s.targetLon = s.lon + shortestYawDelta(s.lon, viaHotspot.yaw);
        s.targetLat = Math.max(-25, Math.min(10, viaHotspot.pitch * 0.5));
      }
      s.targetFov = 38;

      const texturePromise = loadTexture(target.imageUrl).catch(() => null);
      await new Promise((r) => setTimeout(r, viaHotspot ? 420 : 200));

      // 2. Fade out, swap the room, arrive facing the same way (or the room's start view).
      setFade(true);
      await Promise.all([texturePromise, new Promise((r) => setTimeout(r, 180))]);

      const arriveYaw =
        typeof target.initialYaw === 'number' ? target.initialYaw : viaHotspot ? viaHotspot.yaw : s.lon;
      s.lon = arriveYaw;
      s.targetLon = arriveYaw;
      s.lat = 0;
      s.targetLat = 0;
      s.fov = 60;
      s.targetFov = DEFAULT_FOV;
      setActiveId(target.id);

      // 3. Fade back in.
      await new Promise((r) => setTimeout(r, 60));
      setFade(false);
      s.busy = false;
    },
    [safeScenes, currentScene?.id, loadTexture]
  );

  // Face the room's starting direction when a room is first opened.
  useEffect(() => {
    const s = st.current;
    if (typeof currentScene?.initialYaw === 'number' && !s.busy) {
      s.lon = currentScene.initialYaw;
      s.targetLon = currentScene.initialYaw;
    }
    // Only on first mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Editing helpers ──
  const updateScene = useCallback(
    (sceneId, patch) => {
      if (!onScenesChange) return;
      onScenesChange(
        safeScenes.map((s) => (s.id === sceneId ? { ...s, ...(typeof patch === 'function' ? patch(s) : patch) } : s))
      );
    },
    [safeScenes, onScenesChange]
  );

  useEffect(() => {
    st.current.onClickPanorama = editable
      ? (pos) => {
          setSelectedHotspotId(null);
          setDraft(pos);
        }
      : null;
  }, [editable]);

  const addHotspot = (targetId) => {
    if (!draft || !currentScene) return;
    updateScene(currentScene.id, (s) => ({
      hotspots: [
        ...(s.hotspots || []),
        {
          id: `hs-${Date.now()}`,
          yaw: Math.round(draft.yaw * 10) / 10,
          pitch: Math.round(draft.pitch * 10) / 10,
          targetId
        }
      ]
    }));
    setDraft(null);
  };

  const removeHotspot = (hotspotId) => {
    updateScene(currentScene.id, (s) => ({
      hotspots: (s.hotspots || []).filter((h) => h.id !== hotspotId)
    }));
    setSelectedHotspotId(null);
  };

  const setStartView = () => {
    updateScene(currentScene.id, { initialYaw: Math.round((((st.current.lon % 360) + 360) % 360) * 10) / 10 });
  };

  const adjustZoom = (delta) => {
    st.current.targetFov = Math.max(40, Math.min(95, st.current.targetFov + delta));
  };

  const resetView = () => {
    const s = st.current;
    s.targetFov = DEFAULT_FOV;
    s.targetLat = 0;
    if (typeof currentScene?.initialYaw === 'number') {
      s.targetLon = s.lon + shortestYawDelta(s.lon, currentScene.initialYaw);
    }
  };

  if (safeScenes.length === 0) return null;

  const hotspots = currentScene?.hotspots || [];
  const roomName = (id) => safeScenes.find((s) => s.id === id)?.name || 'Room';
  const otherRooms = safeScenes.filter((s) => s.id !== currentScene?.id);

  // Old tours without doorways: keep the simple "next room" button.
  const currentIdx = safeScenes.findIndex((s) => s.id === currentScene?.id);
  const fallbackNext =
    !editable && hotspots.length === 0 && safeScenes.length > 1
      ? safeScenes[(currentIdx + 1) % safeScenes.length]
      : null;

  return (
    <div className="relative w-full h-full bg-[#122525] overflow-hidden touch-none select-none">
      {/* WebGL sphere */}
      <div ref={containerRef} className="absolute inset-0" />

      {/* Fade between rooms */}
      <div
        className={`absolute inset-0 z-10 bg-[#0c1a1a] pointer-events-none transition-opacity duration-200 ${
          fade ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Doorway hotspots (positioned every frame) */}
      <div ref={hotspotLayerRef} className="absolute inset-0 z-[15] pointer-events-none">
        {!isLoading &&
          hotspots.map((hs) => {
            const selected = selectedHotspotId === hs.id;
            return (
              <div
                key={hs.id}
                ref={(el) => {
                  if (el) hotspotEls.current.set(hs.id, el);
                  else hotspotEls.current.delete(hs.id);
                }}
                className="absolute left-0 top-0 transition-opacity duration-150"
                style={{ opacity: 0 }}
              >
                <button
                  type="button"
                  onClick={() => (editable ? setSelectedHotspotId(selected ? null : hs.id) : walkTo(hs.targetId, hs))}
                  className="group absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2"
                  aria-label={`Walk to ${roomName(hs.targetId)}`}
                >
                  <span
                    className={`absolute left-1/2 -translate-x-1/2 bottom-full mb-1.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-white text-[11px] font-semibold shadow-md whitespace-nowrap transition-colors ${
                      selected ? 'bg-[#018F8B]' : 'bg-black/65 group-hover:bg-[#018F8B]'
                    }`}
                  >
                    {roomName(hs.targetId)}
                    <ArrowRight className="w-3 h-3" />
                  </span>
                  <span className="relative flex items-center justify-center w-12 h-12">
                    <span className="absolute inset-0 rounded-full border-2 border-white/90 bg-white/20 backdrop-blur-[2px] shadow-lg group-hover:scale-110 transition-transform" />
                    <span className="absolute inset-0 rounded-full border-2 border-white/60 animate-ping [animation-duration:2.2s]" />
                    <ArrowUp className="relative w-5 h-5 text-white drop-shadow" />
                  </span>
                </button>

                {editable && selected && (
                  <div className="absolute left-0 top-7 -translate-x-1/2 bg-white rounded-lg shadow-lg border border-neutral-200 p-1 flex gap-1">
                    <select
                      value={hs.targetId}
                      onChange={(e) =>
                        updateScene(currentScene.id, (s) => ({
                          hotspots: s.hotspots.map((h) => (h.id === hs.id ? { ...h, targetId: e.target.value } : h))
                        }))
                      }
                      className="text-xs border border-neutral-200 rounded-md px-1.5 py-1 outline-none"
                    >
                      {otherRooms.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => removeHotspot(hs.id)}
                      className="px-2 py-1 rounded-md text-xs font-semibold text-red-600 hover:bg-red-50"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>
            );
          })}

        {/* Editor: marker for a new doorway */}
        {editable && draft && (
          <div ref={draftEl} className="absolute left-0 top-0" style={{ opacity: 0 }}>
            <span className="absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full border-2 border-dashed border-white bg-[#018F8B]/40" />
          </div>
        )}
      </div>

      {/* Loading / error */}
      {isLoading && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2.5 bg-[#122525]/85 text-white pointer-events-none">
          <Loader2 className="w-6 h-6 text-[#018F8B] animate-spin" />
          <span className="text-xs font-medium text-white/85">Loading {currentScene?.name || '360° room'}…</span>
        </div>
      )}
      {loadError && (
        <div className="absolute inset-0 z-20 flex items-center justify-center p-6 bg-[#122525]/95 text-center">
          <p className="text-xs text-white/80 max-w-xs">{loadError}</p>
        </div>
      )}

      {/* Room switcher + hint */}
      <div className="absolute top-14 sm:top-3.5 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1.5 max-w-[90%]">
        <div className="flex items-center gap-1 bg-white/95 backdrop-blur-sm p-1 rounded-full shadow-md border border-black/5 overflow-x-auto max-w-full [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {safeScenes.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => (editable ? setActiveId(s.id) : walkTo(s.id))}
              className={`px-3 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap transition-colors ${
                s.id === currentScene?.id ? 'bg-[#122525] text-white' : 'text-neutral-700 hover:bg-neutral-100'
              }`}
            >
              {s.name}
              {editable && (s.hotspots?.length || 0) > 0 && (
                <span className="ml-1 opacity-70">· {s.hotspots.length}</span>
              )}
            </button>
          ))}
        </div>
        <div className="px-2.5 py-0.5 rounded-full bg-black/55 backdrop-blur-xs text-white text-[11px] font-medium flex items-center gap-1.5 pointer-events-none">
          {editable ? (
            <>
              <MousePointerClick className="w-3 h-3 text-[#CC9955]" />
              <span>Tap a doorway to link it to another room</span>
            </>
          ) : (
            <>
              <Move className="w-3 h-3 text-[#CC9955]" />
              <span>
                Drag to look around
                {hotspots.length > 0 ? ' · Tap the circles to walk' : ''}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Fallback for tours without doorways */}
      {fallbackNext && !isLoading && (
        <button
          type="button"
          onClick={() => walkTo(fallbackNext.id)}
          className="group absolute bottom-[26%] left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1.5"
        >
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-black/70 group-hover:bg-[#018F8B] text-white text-xs font-semibold shadow-md transition-colors whitespace-nowrap">
            <span>Walk to {fallbackNext.name}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </button>
      )}

      {/* Editor: choose which room the new doorway leads to (docked so it never goes off-screen) */}
      {editable && draft && (
        <div className="absolute bottom-16 left-1/2 -translate-x-1/2 z-30 w-[min(92%,22rem)] bg-white rounded-xl shadow-xl border border-neutral-200 p-2">
          <p className="px-1 pb-1.5 text-[11px] font-semibold text-neutral-500">This doorway leads to…</p>
          {otherRooms.length === 0 ? (
            <p className="px-1 pb-1 text-xs text-neutral-500">Add another room first.</p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {otherRooms.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => addHotspot(r.id)}
                  className="px-3 py-1.5 rounded-lg bg-[#018F8B]/10 hover:bg-[#018F8B]/20 text-xs font-semibold text-[#122525]"
                >
                  {r.name}
                </button>
              ))}
            </div>
          )}
          <button
            type="button"
            onClick={() => setDraft(null)}
            className="mt-1.5 w-full px-2 py-1.5 rounded-md text-xs text-neutral-500 hover:bg-neutral-100"
          >
            Cancel
          </button>
        </div>
      )}

      {/* Editor toolbar */}
      {editable && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1 bg-white rounded-full shadow-lg border border-neutral-200 p-1">
          <button
            type="button"
            onClick={setStartView}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold text-[#122525] hover:bg-neutral-100"
            title="Visitors will face this direction when they enter the room"
          >
            <Compass className="w-3.5 h-3.5 text-[#018F8B]" />
            {typeof currentScene?.initialYaw === 'number' ? 'Update start view' : 'Set start view'}
          </button>
          {hotspots.length > 0 && (
            <button
              type="button"
              onClick={() => updateScene(currentScene.id, { hotspots: [] })}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-semibold text-red-600 hover:bg-red-50"
            >
              <X className="w-3.5 h-3.5" />
              Clear doorways
            </button>
          )}
        </div>
      )}

      {/* Camera controls */}
      <div className="absolute right-3 top-1/2 -translate-y-1/2 z-20 flex flex-col gap-1 bg-black/55 backdrop-blur-sm p-1.5 rounded-xl border border-white/15">
        {!editable && (
          <button
            type="button"
            onClick={() => setAutoRotate((a) => !a)}
            className="w-8 h-8 rounded-lg hover:bg-white/15 text-white flex items-center justify-center"
            aria-label={autoRotate ? 'Pause auto-pan' : 'Auto-pan room'}
          >
            {autoRotate ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>
        )}
        <button
          type="button"
          onClick={() => adjustZoom(-10)}
          className="w-8 h-8 rounded-lg hover:bg-white/15 text-white flex items-center justify-center"
          aria-label="Zoom in"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => adjustZoom(10)}
          className="w-8 h-8 rounded-lg hover:bg-white/15 text-white flex items-center justify-center"
          aria-label="Zoom out"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={resetView}
          className="w-8 h-8 rounded-lg hover:bg-white/15 text-white flex items-center justify-center"
          aria-label="Reset view"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
