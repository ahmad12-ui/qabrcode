import { useEffect, useState } from 'react';
import { MapPin, Navigation, Layers } from 'lucide-react';
import { useGraveyards, useNearbyGraves } from '../hooks/useApi.js';
import { GraveCard } from '../components/grave/GraveCard.js';

export default function GraveyardMapPage() {
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [selectedGraveyardId, setSelectedGraveyardId] = useState<string | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);

  const { data: graveyards } = useGraveyards();
  const { data: nearbyGraves } = useNearbyGraves(
    userLocation?.lat ?? 0,
    userLocation?.lng ?? 0,
    !!userLocation
  );

  const getLocation = () => {
    navigator.geolocation.getCurrentPosition(
      (pos) => setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => {
        // Default to Lahore, Pakistan
        setUserLocation({ lat: 31.5204, lng: 74.3587 });
      }
    );
  };

  useEffect(() => {
    // Lazy-load Leaflet only on map page
    const loadMap = async () => {
      const L = (await import('leaflet')).default;

      const map = L.map('grave-map').setView([30.3753, 69.3451], 6); // Pakistan center

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map);

      // Custom green marker icon
      const greenIcon = L.divIcon({
        html: `<div style="
          width: 28px; height: 28px;
          background: #1a3a2a;
          border: 3px solid #f8f4e8;
          border-radius: 50% 50% 50% 0;
          transform: rotate(-45deg);
          box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        "></div>`,
        className: '',
        iconSize: [28, 28],
        iconAnchor: [14, 28],
      });

      // Plot graveyards
      graveyards?.forEach((g) => {
        const [lng, lat] = g.location.coordinates;
        L.marker([lat, lng], { icon: greenIcon })
          .addTo(map)
          .bindPopup(`
            <div style="font-family: 'Crimson Pro', serif; min-width: 160px;">
              <strong style="font-size: 15px; color: #1a3a2a;">${g.name}</strong><br/>
              <span style="color: #6b5d4a; font-size: 13px;">${g.city}, ${g.province}</span><br/>
              <span style="color: #9c8e78; font-size: 12px;">${g.registeredGraves} graves registered</span><br/>
              <a href="/graveyard/${g._id}" style="color: #1a3a2a; font-size: 12px; font-weight: 600;">View Graveyard →</a>
            </div>
          `);
      });

      setMapLoaded(true);

      // Store map reference for cleanup
      return () => map.remove();
    };

    void loadMap();
  }, [graveyards]);

  return (
    <div className="h-[calc(100vh-64px)] flex flex-col md:flex-row">
      {/* Sidebar */}
      <div
        className="w-full md:w-80 border-r flex flex-col overflow-hidden"
        style={{
          background: 'white',
          borderColor: 'var(--color-cream-300)',
          maxHeight: '40vh',
        }}
        data-md-style="{ maxHeight: '100%' }"
      >
        {/* Header */}
        <div className="p-4 border-b" style={{ borderColor: 'var(--color-cream-200)' }}>
          <h2
            className="text-lg font-bold"
            style={{ fontFamily: 'Crimson Pro, serif', color: 'var(--color-primary-800)' }}
          >
            Graveyard Map
          </h2>
          <p className="text-xs mt-0.5" style={{ color: 'var(--color-stone-400)' }}>
            {graveyards?.length ?? 0} graveyards registered
          </p>

          <button
            onClick={getLocation}
            className="mt-3 w-full flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all"
            style={{
              background: 'var(--color-primary-700)',
              color: 'white',
            }}
          >
            <Navigation size={14} />
            Find Graves Near Me
          </button>
        </div>

        {/* Nearby graves */}
        {nearbyGraves && nearbyGraves.length > 0 && (
          <div className="flex-1 overflow-y-auto p-3">
            <div
              className="text-xs font-semibold mb-3 uppercase tracking-wider"
              style={{ color: 'var(--color-stone-400)' }}
            >
              <Layers size={12} className="inline mr-1" />
              Nearby Graves (5km)
            </div>
            <div className="space-y-3">
              {nearbyGraves.map((grave) => (
                <GraveCard key={grave._id} grave={grave} compact />
              ))}
            </div>
          </div>
        )}

        {/* Graveyard list */}
        <div className="flex-1 overflow-y-auto p-3">
          <div
            className="text-xs font-semibold mb-3 uppercase tracking-wider"
            style={{ color: 'var(--color-stone-400)' }}
          >
            <MapPin size={12} className="inline mr-1" />
            All Graveyards
          </div>
          {graveyards?.map((g) => (
            <button
              key={g._id}
              onClick={() => setSelectedGraveyardId(g._id)}
              className="w-full text-left p-3 rounded-xl mb-2 border transition-all hover:shadow-sm"
              style={{
                borderColor: selectedGraveyardId === g._id
                  ? 'var(--color-primary-500)'
                  : 'var(--color-cream-200)',
                background: selectedGraveyardId === g._id
                  ? 'var(--color-primary-50)'
                  : 'transparent',
              }}
            >
              <div className="font-semibold text-sm" style={{ color: 'var(--color-stone-800)' }}>
                {g.name}
              </div>
              <div className="text-xs mt-0.5" style={{ color: 'var(--color-stone-400)' }}>
                {g.city} · {g.registeredGraves} registered
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Map container */}
      <div className="flex-1 relative">
        <div id="grave-map" className="w-full h-full" />

        {/* Loading overlay */}
        {!mapLoaded && (
          <div
            className="absolute inset-0 flex items-center justify-center"
            style={{ background: 'var(--color-cream-100)' }}
          >
            <div className="text-center">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center text-white text-xl mx-auto mb-3 animate-pulse"
                style={{ background: 'var(--color-primary-700)', fontFamily: 'Amiri, serif' }}
              >
                ق
              </div>
              <p className="text-sm" style={{ color: 'var(--color-stone-400)' }}>Loading map...</p>
            </div>
          </div>
        )}

        {/* AR hint badge */}
        <div
          className="absolute bottom-4 right-4 px-4 py-2 rounded-xl text-xs shadow-lg"
          style={{
            background: 'var(--color-primary-700)',
            color: 'white',
          }}
        >
          📱 Point camera at grave for AR locator
        </div>
      </div>
    </div>
  );
}
