import { useEffect, useState } from 'react';
import { ImageOff } from 'lucide-react';
import { fileStore } from '../rentora/files';

// Coordinates in the 2 × 4 catalogue sheet. Match the model, never the row order.
const positions = {
  'toyota aqua': '0% 0%',
  'honda fit': '100% 0%',
  'suzuki swift': '0% 33.333333%',
  'toyota kdh': '100% 33.333333%',
  'mitsubishi outlander': '0% 66.666667%',
  'honda dio': '100% 66.666667%',
  'bajaj pulsar 150': '0% 100%',
};

function UploadedPhoto({ photo, label, fallback, fit }) {
  const [url, setUrl] = useState('');
  useEffect(() => {
    let active = true;
    let src;
    async function load() {
      const blob = photo.file || await fileStore(photo.id);
      if (active && blob instanceof Blob) {
        src = URL.createObjectURL(blob);
        setUrl(src);
      }
    }
    load().catch(() => setUrl(''));
    return () => {
      active = false;
      if (src) URL.revokeObjectURL(src);
    };
  }, [photo]);

  return url ? (
    <img src={url} alt={label} onError={() => setUrl('')}
      className={`h-full w-full ${fit ? 'object-contain' : 'object-cover'}`} />
  ) : fallback;
}

export default function VehicleImage({ vehicle, photo = vehicle.photos?.[0], className = '', fit = false }) {
  const model = [vehicle.make, vehicle.model].map(v => v?.trim()).join(' ').toLowerCase();
  const position = positions[model];
  const fallback = position ? (
    <span role="img" aria-label={vehicle.name + ' · illustrative photo'}
      className="fleet-catalog-photo" style={{backgroundPosition:position}} />
  ) : (
    <span role="img" aria-label="No vehicle photo" className="grid h-full place-items-center text-slate-400">
      <ImageOff size={22} />
    </span>
  );
  return (
    <span className={`block aspect-[3/2] overflow-hidden bg-slate-100 ${className}`}>
      {photo ? <UploadedPhoto key={photo.id} photo={photo} label={vehicle.name + ' · ' + photo.name}
        fit={fit} fallback={fallback} /> : fallback}
    </span>
  );
}
