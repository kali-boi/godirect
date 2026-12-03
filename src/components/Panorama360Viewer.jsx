import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Play,
  Pause,
  Move,
  Loader2,
  ArrowRight
} from 'lucide-react';

export default function Panorama360Viewer({ scenes = [] }) {
  const containerRef = useRef(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [autoRotate, setAutoRotate] = useState(true);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const stateRef = useRef({
    lon: 0,
    lat: 0,
    targetLon: 0,
    targetLat: 0,
    fov: 75,
    targetFov: 75,
    isDragging: false,
    pointerDownX: 0,
    pointerDownY: 0,
    pointerDownLon: 0,
    pointerDownLat: 0,
    autoRotate: true,
    mesh: null,
    loader: null
  });

  useEffect(() => {
    stateRef.current.autoRotate = autoRotate;
  }, [autoRotate]);

  const safeScenes = Array.isArray(scenes) ? scenes.filter((s) => s?.imageUrl) : [];
  const currentScene = safeScenes[activeIdx] || safeScenes[0];
  const nextIdx = safeScenes.length > 1 ? (activeIdx + 1) % safeScenes.length : 0;
  const nextScene = safeScenes.length > 1 ? safeScenes[nextIdx] : null;

  // Initialize Three.js WebGL sphere once
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 460;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, width / height, 1, 1100);
    camera.position.set(0, 0, 0.1);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const geometry = new THREE.SphereGeometry(500, 60, 40);
    geometry.scale(-1, 1, 1);

    const material = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin('anonymous');

    stateRef.current.mesh = mesh;
    stateRef.current.loader = loader;

    // Pointer drag controls
    const dom = renderer.domElement;

    const onPointerDown = (e) => {
      dom.setPointerCapture?.(e.pointerId);
      stateRef.current.isDragging = true;
      stateRef.current.autoRotate = false;
      setAutoRotate(false);
      stateRef.current.pointerDownX = e.clientX;
      stateRef.current.pointerDownY = e.clientY;
      stateRef.current.pointerDownLon = stateRef.current.targetLon;
      stateRef.current.pointerDownLat = stateRef.current.targetLat;
      dom.style.cursor = 'grabbing';
    };

    const onPointerMove = (e) => {
      if (!stateRef.current.isDragging) return;
      const dx = stateRef.current.pointerDownX - e.clientX;
      const dy = e.clientY - stateRef.current.pointerDownY;
      stateRef.current.targetLon = stateRef.current.pointerDownLon + dx * 0.18;
      stateRef.current.targetLat = Math.max(
        -75,
        Math.min(75, stateRef.current.pointerDownLat + dy * 0.18)
      );
    };

    const onPointerUp = (e) => {
      if (!stateRef.current.isDragging) return;
      dom.releasePointerCapture?.(e.pointerId);
      stateRef.current.isDragging = false;
      dom.style.cursor = 'grab';
    };

    const onWheel = (e) => {
      e.preventDefault();
      stateRef.current.targetFov = Math.max(
        42,
        Math.min(95, stateRef.current.targetFov + e.deltaY * 0.04)
      );
    };

    dom.style.cursor = 'grab';
    dom.addEventListener('pointerdown', onPointerDown);
    dom.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('pointercancel', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: false });

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    let frameId;
    const lookTarget = new THREE.Vector3();

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const st = stateRef.current;

      if (st.autoRotate && !st.isDragging) {
        st.targetLon += 0.06;
      }

      st.lon += (st.targetLon - st.lon) * 0.1;
      st.lat += (st.targetLat - st.lat) * 0.1;
      st.fov += (st.targetFov - st.fov) * 0.12;

      if (Math.abs(camera.fov - st.fov) > 0.05) {
        camera.fov = st.fov;
        camera.updateProjectionMatrix();
      }

      const phi = THREE.MathUtils.degToRad(90 - st.lat);
      const theta = THREE.MathUtils.degToRad(st.lon);

      lookTarget.set(
        500 * Math.sin(phi) * Math.cos(theta),
        500 * Math.cos(phi),
        500 * Math.sin(phi) * Math.sin(theta)
      );
      camera.lookAt(lookTarget);
      renderer.render(scene, camera);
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
      geometry.dispose();
      if (material.map) material.map.dispose();
      material.dispose();
      renderer.dispose();
      if (container.contains(dom)) {
        container.removeChild(dom);
      }
    };
  }, []);

  // Load texture whenever active room changes
  useEffect(() => {
    const { mesh, loader } = stateRef.current;
    if (!mesh || !loader || !currentScene?.imageUrl) return;

    setIsLoading(true);
    setLoadError('');

    loader.load(
      currentScene.imageUrl,
      (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.minFilter = THREE.LinearFilter;
        const oldMap = mesh.material.map;
        mesh.material.map = texture;
        mesh.material.needsUpdate = true;
        if (oldMap) oldMap.dispose();
        setIsLoading(false);
      },
      undefined,
      () => {
        setIsLoading(false);
        setLoadError('Could not load this 360° room panorama. Check image URL or CORS permissions.');
      }
    );
  }, [currentScene?.imageUrl]);

  const walkToRoom = (targetIdx) => {
    if (targetIdx === activeIdx) return;
    setIsTransitioning(true);
    stateRef.current.targetFov = 54;
    setTimeout(() => {
      setActiveIdx(targetIdx);
      stateRef.current.targetFov = 75;
      stateRef.current.targetLat = 0;
      setIsTransitioning(false);
    }, 220);
  };

  const adjustZoom = (delta) => {
    stateRef.current.targetFov = Math.max(42, Math.min(95, stateRef.current.targetFov + delta));
  };

  const resetView = () => {
    stateRef.current.targetFov = 75;
    stateRef.current.targetLat = 0;
    stateRef.current.targetLon = 0;
  };

  if (safeScenes.length === 0) return null;

  return (
    <div className="relative w-full h-full bg-[#122525] overflow-hidden touch-none">
      {/* Three.js 360° Sphere Mount */}
      <div
        ref={containerRef}
        className={`w-full h-full transition-opacity duration-200 ${
          isTransitioning ? 'opacity-60' : 'opacity-100'
        }`}
      />

      {/* Loading Indicator */}
      {isLoading && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2.5 bg-[#122525]/85 text-white pointer-events-none">
          <Loader2 className="w-6 h-6 text-[#018F8B] animate-spin" />
          <span className="text-xs font-medium text-white/85">
            Loading {currentScene?.name || '360° room'}...
          </span>
        </div>
      )}

      {loadError && (
        <div className="absolute inset-0 z-20 flex items-center justify-center p-6 bg-[#122525]/95 text-center">
          <p className="text-xs text-white/80 max-w-xs">{loadError}</p>
        </div>
      )}

      {/* Top-Center Room Pills & Drag Hint */}
      <div className="absolute top-14 sm:top-3.5 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1.5 max-w-[90%]">
        <div className="flex items-center gap-1 bg-white/95 backdrop-blur-sm p-1 rounded-full shadow-md border border-black/5 overflow-x-auto no-scrollbar max-w-full">
          {safeScenes.map((s, idx) => (
            <button
              key={s.id || idx}
              type="button"
              onClick={() => walkToRoom(idx)}
              className={`px-3 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap transition-colors ${
                idx === activeIdx
                  ? 'bg-[#122525] text-white'
                  : 'text-neutral-700 hover:bg-neutral-100'
              }`}
            >
              {s.name || `Room ${idx + 1}`}
            </button>
          ))}
        </div>

        <div className="hidden sm:flex px-2.5 py-0.5 rounded-full bg-black/55 backdrop-blur-xs text-white text-[11px] font-medium items-center gap-1.5 pointer-events-none">
          <Move className="w-3 h-3 text-[#CC9955]" />
          <span>Drag to look 360° · Scroll to zoom</span>
        </div>
      </div>

      {/* Clickable Floor Hotspot to Walk to Next Room */}
      {nextScene && !isLoading && (
        <button
          type="button"
          onClick={() => walkToRoom(nextIdx)}
          className="group absolute bottom-[32%] sm:bottom-[26%] left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1.5"
        >
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-black/70 group-hover:bg-[#018F8B] text-white text-xs font-semibold shadow-md transition-colors whitespace-nowrap">
            <span>Walk to {nextScene.name}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </span>
          <span className="w-11 h-6 rounded-full border-2 border-white bg-white/30 backdrop-blur-xs shadow-lg group-hover:scale-110 transition-transform flex items-center justify-center">
            <span className="w-2.5 h-2.5 rounded-full bg-white" />
          </span>
        </button>
      )}

      {/* Right Camera Controls */}
      <div className="absolute right-3.5 top-1/2 -translate-y-1/2 z-20 flex flex-col gap-1 bg-black/55 backdrop-blur-sm p-1.5 rounded-xl border border-white/15">
        <button
          type="button"
          onClick={() => setAutoRotate((a) => !a)}
          className="w-8 h-8 rounded-lg hover:bg-white/15 text-white flex items-center justify-center"
          title={autoRotate ? 'Pause auto-pan' : 'Auto-pan room'}
          aria-label={autoRotate ? 'Pause auto-pan' : 'Auto-pan room'}
        >
          {autoRotate ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
        </button>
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
