'use client';

import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useEffect } from 'react';

// Fix for Leaflet icons in Next.js
const icon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

function ChangeView({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
}

interface MapProps {
  coleta: { lat: number; lon: number } | null;
  entrega: { lat: number; lon: number } | null;
}

export default function Map({ coleta, entrega }: MapProps) {
  if (!coleta || !entrega) return null;

  const center: [number, number] = [(coleta.lat + entrega.lat) / 2, (coleta.lon + entrega.lon) / 2];

  return (
    <div className="h-[300px] w-full rounded-[2rem] overflow-hidden border border-white/5 shadow-2xl relative z-0">
      <MapContainer 
        center={center} 
        zoom={13} 
        scrollWheelZoom={false} 
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ChangeView center={center} />
        <Marker position={[coleta.lat, coleta.lon]} icon={icon}>
          <Popup>Ponto de Coleta</Popup>
        </Marker>
        <Marker position={[entrega.lat, entrega.lon]} icon={icon}>
          <Popup>Ponto de Entrega</Popup>
        </Marker>
        <Polyline 
          positions={[
            [coleta.lat, coleta.lon],
            [entrega.lat, entrega.lon]
          ]} 
          color="#f97316" 
          weight={4}
          opacity={0.6}
          dashArray="10, 10"
        />
      </MapContainer>
    </div>
  );
}
