import { useRef, useState } from 'react';
import { AlertTriangle, Car, Trash2, Upload } from 'lucide-react';
import { useRental } from '../rentora/context';
import { initialVehicles } from '../data/vehiclesData';

const labels = ['Front view', 'Side view', 'Dashboard', 'Rear seats', 'Photo 5', 'Photo 6', 'Photo 7', 'Photo 8'];

const toDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

export default function VehiclePhotos({ vehicle, onBack }) {
  const { db, save } = useRental();
  const vehicles = db.vehicles || initialVehicles;
  const target = vehicles.find((v) => v.id === vehicle?.id) || vehicle || vehicles[0];

  const inputRef = useRef(null);
  const [photos, setPhotos] = useState(Array.isArray(target?.photos) ? target.photos : []);
  const [error, setError] = useState('');

  const addFiles = async (files) => {
    const selected = Array.from(files);
    const valid = selected.filter(
      (file) => ['image/jpeg', 'image/png'].includes(file.type) && file.size <= 5 * 1024 * 1024,
    );
    if (valid.length !== selected.length) {
      setError('Some files could not be uploaded. Only JPG and PNG files up to 5 MB are supported.');
    } else {
      setError('');
    }
    if (photos.length + valid.length > 8) {
      setError('You can upload up to 8 photos.');
    }

    const slice = valid.slice(0, Math.max(0, 8 - photos.length));
    const encoded = await Promise.all(
      slice.map(async (file) => ({
        name: file.name,
        url: await toDataUrl(file),
      })),
    );
    setPhotos((current) => [...current, ...encoded]);
  };

  const setAsCover = (index) => {
    setPhotos((current) => {
      if (!current[index]) return current;
      const chosen = current[index];
      return [chosen, ...current.filter((_, i) => i !== index)];
    });
  };

  const handleSavePhotos = () => {
    if (target?.id) {
      const nextVehicles = vehicles.map((v) =>
        v.id === target.id ? { ...v, photos } : v,
      );
      save({ vehicles: nextVehicles }, 'Fleet', 'Vehicle photos updated', target.id);
    }
    if (onBack) onBack();
  };

  return (
    <div className="p-[24px]">
      <div className="mb-5">
        <div className="mb-2 text-[13px] text-[#334155]/70">
          Vehicles / {target?.id || 'V-1001'} / Photos
        </div>
        <h2 className="text-[24px] font-semibold text-[#334155]">Vehicle Photo Upload</h2>
        <p className="mt-1 text-[13px] text-[#334155]/75">
          {target ? `${target.make} ${target.model}` : 'Toyota Aqua'} · {target?.plate || 'CAB-4521'}
        </p>
      </div>

      <div className="mb-5 rounded-[10px] border border-[#E2E8F0] bg-white p-[20px]">
        <h3 className="text-[16px] font-medium text-[#334155]">Upload photos</h3>
        <p className="mt-1 text-[13px] text-[#334155]/70">Add up to 8 photos. JPG or PNG, maximum 5 MB each. Landscape photos look best.</p>

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            addFiles(event.dataTransfer.files);
          }}
          className="mt-4 flex h-[180px] w-full flex-col items-center justify-center rounded-[8px] border border-dashed border-[#93C5FD] bg-white text-[13px] text-[#334155]"
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png"
            multiple
            className="hidden"
            onChange={(event) => addFiles(event.target.files)}
          />
          <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-[8px] bg-[#DBEAFE] text-[#2563EB]">
            <Upload className="h-5 w-5" />
          </span>
          <span>Drag and drop photos here, or <span className="font-medium text-[#2563EB]">browse</span></span>
          <span className="mt-1 text-[#334155]/60">Recommended size 1600 × 1000 px</span>
        </button>

        {photos[0] && (
          <div className="mt-4 flex h-[56px] items-center rounded-[6px] border border-[#E2E8F0] bg-[#F8FAFC] px-3">
            <Car className="mr-3 h-5 w-5 text-[#2563EB]" />
            <div className="min-w-0 flex-1">
              <div className="truncate text-[13px] text-[#334155]">{photos[0].name}</div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#DBEAFE]">
                <div className="h-full w-full rounded-full bg-[#2563EB]" />
              </div>
            </div>
            <span className="ml-3 text-[12px] text-[#334155]/65">Ready</span>
            <button type="button" onClick={() => setPhotos((current) => current.slice(1))} className="ml-3 text-[#334155]/60" aria-label="Remove photo">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        )}

        {error && (
          <div className="mt-3 flex items-center gap-2 rounded-[6px] border border-[#FECACA] bg-[#FEF2F2] px-3 py-2.5 text-[13px] text-[#DC2626]">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}
      </div>

      <div className="rounded-[10px] border border-[#E2E8F0] bg-white p-[20px]">
        <h3 className="text-[16px] font-medium text-[#334155]">Uploaded photos ({photos.length} of 8)</h3>
        <p className="mt-1 text-[13px] text-[#334155]/70">The cover photo is shown first in search results.</p>

        <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">
          {Array.from({ length: Math.max(4, photos.length) }).map((_, index) => (
            <div key={index} className="relative min-w-0">
              {index === 0 && (
                <span className="absolute z-10 ml-2 mt-2 rounded-full bg-[#2563EB] px-2.5 py-1 text-[11px] font-medium text-white">Cover photo</span>
              )}
              <div className="flex h-[150px] items-center justify-center overflow-hidden rounded-[8px] border border-[#E2E8F0] bg-[#F8FAFC]">
                {photos[index] ? (
                  <img src={photos[index].url} alt={labels[index] || `Photo ${index + 1}`} className="h-full w-full object-cover" />
                ) : (
                  <Car className="h-10 w-10 text-[#94A3B8]" />
                )}
              </div>
              <div className="mt-2 flex h-7 items-center justify-between gap-2 text-[12px] text-[#334155]">
                <span className="truncate">{photos[index]?.name || labels[index]}</span>
                {photos[index] && (
                  <div className="flex shrink-0 items-center gap-2">
                    {index > 0 && (
                      <button type="button" onClick={() => setAsCover(index)} className="text-[#2563EB]">
                        Set as cover
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setPhotos((current) => current.filter((_, photoIndex) => photoIndex !== index))}
                      className="text-[#EF4444]"
                      aria-label={`Remove ${labels[index] || 'photo'}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={onBack} className="h-[40px] rounded-[6px] border border-[#CBD5E1] bg-white px-4 text-[14px] font-medium text-[#334155]">
            Cancel
          </button>
          <button type="button" onClick={handleSavePhotos} className="h-[40px] rounded-[6px] bg-[#2563EB] px-4 text-[14px] font-medium text-white hover:bg-[#1D4ED8]">
            Save photos
          </button>
        </div>
      </div>
    </div>
  );
}
