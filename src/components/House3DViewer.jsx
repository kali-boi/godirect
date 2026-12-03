import React, { useState } from 'react';
import { Maximize2, ExternalLink, Loader2 } from 'lucide-react';
import Panorama360Viewer from './Panorama360Viewer';

export default function House3DViewer({ property }) {
  const scenes = Array.isArray(property?.tour360Scenes)
    ? property.tour360Scenes.filter((s) => s?.imageUrl)
    : [];
  const embedUrl = property?.tour3dUrl || property?.tour_3d_url || null;

  const has360 = scenes.length > 0;
  const hasEmbed = Boolean(embedUrl);

  const [subMode, setSubMode] = useState(has360 ? '360' : 'embed');
  const [isLoaded, setIsLoaded] = useState(false);

  if (!has360 && !hasEmbed) {
    return (
      <div className="w-full h-full bg-[#122525] text-white flex items-center justify-center p-6 text-center">
        <p className="text-sm text-white/75">
          No 360° or 3D walkthrough has been uploaded for this property yet.
        </p>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full bg-[#122525] overflow-hidden">
      {/* If a listing has BOTH 360° room panoramas and a Matterport/3D link, allow switching */}
      {has360 && hasEmbed && (
        <div className="absolute top-14 right-3.5 sm:top-auto sm:bottom-3.5 z-30 flex items-center gap-1 bg-black/65 backdrop-blur-sm p-1 rounded-full border border-white/15">
          <button
            type="button"
            onClick={() => setSubMode('360')}
            className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-colors ${
              subMode === '360' ? 'bg-[#018F8B] text-white' : 'text-white/75 hover:text-white'
            }`}
          >
            360° Rooms
          </button>
          <button
            type="button"
            onClick={() => setSubMode('embed')}
            className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-colors ${
              subMode === 'embed' ? 'bg-[#018F8B] text-white' : 'text-white/75 hover:text-white'
            }`}
          >
            3D Scan
          </button>
        </div>
      )}

      {subMode === '360' && has360 ? (
        <Panorama360Viewer scenes={scenes} />
      ) : (
        <>
          {!isLoaded && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[#122525] text-white">
              <Loader2 className="w-7 h-7 text-[#018F8B] animate-spin" />
              <div className="text-center space-y-0.5">
                <p className="text-sm font-semibold">Loading 3D walkthrough...</p>
                <p className="text-xs text-white/60">
                  Walk room to room, switch to Dollhouse view, or measure spaces
                </p>
              </div>
            </div>
          )}

          <iframe
            title={`3D Walkthrough — ${property?.title || 'GoDirect Property'}`}
            src={embedUrl}
            onLoad={() => setIsLoaded(true)}
            allow="fullscreen; xr-spatial-tracking; accelerometer; gyroscope"
            allowFullScreen
            className="w-full h-full border-0"
          />

          <div className="absolute top-14 sm:top-3.5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 bg-black/65 backdrop-blur-sm text-white px-3 py-1.5 rounded-full text-[11px] font-medium border border-white/10">
            <span>3D Walkthrough</span>
            <span className="text-white/30">·</span>
            <a
              href={embedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[#CC9955] hover:underline font-semibold"
            >
              <Maximize2 className="w-3 h-3" />
              <span>Full screen</span>
              <ExternalLink className="w-2.5 h-2.5" />
            </a>
          </div>
        </>
      )}
    </div>
  );
}
