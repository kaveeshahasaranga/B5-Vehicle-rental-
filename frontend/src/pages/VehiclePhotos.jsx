import { useRef, useState } from 'react';
import { AlertTriangle, Trash2, Upload } from 'lucide-react';
import VehicleImage from '../components/VehicleImage';
import { fileStore } from '../rentora/files';

export default function VehiclePhotos({ vehicle, onBack, onSave }) {
  const inputRef = useRef(null);
  const [photos, setPhotos] = useState(vehicle.photos || []);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function addFiles(files) {
    if (busy) return;
    const selected = Array.from(files);
    if (!selected.length) return;
    if (photos.length + selected.length > 8) return setError('Choose up to 8 photos per vehicle.');
    setBusy(true);
    setError('');
    try {
      const additions = [];
      for (const file of selected) {
        if (!['image/jpeg', 'image/png'].includes(file.type) || file.size > 5 * 1024 * 1024)
          return setError(file.name + ' must be a JPG or PNG file up to 5 MB.');
        const preview = new Image();
        preview.src = URL.createObjectURL(file);
        try {
          await preview.decode();
        } catch {
          return setError('Could not read ' + file.name + '. Choose another photo.');
        } finally {
          URL.revokeObjectURL(preview.src);
        }
        additions.push({ id: 'fleet-photo-' + crypto.randomUUID(), name: file.name, file });
      }
      setPhotos([...photos, ...additions]);
    } finally {
      setBusy(false);
    }
  }

  async function savePhotos() {
    setBusy(true);
    const stored = [];
    try {
      for (const photo of photos) {
        if (!photo.file) continue;
        await fileStore(photo.id, photo.file);
        stored.push(photo.id);
      }
      const saved = photos.map(({id, name}) => ({id, name}));
      if (!onSave({...vehicle, photos: saved})) throw new Error('Save failed');
    } catch {
      await Promise.allSettled(stored.map(id => fileStore(id, null)));
      setError('Photos could not be saved. Check browser storage and try again.');
      setBusy(false);
      return;
    }
    const removed = (vehicle.photos || []).filter(old => !photos.some(p => p.id === old.id));
    await Promise.allSettled(removed.map(p => fileStore(p.id, null)));
  }

  return (
    <div className="p-[24px]">
      <div className="mb-5">
        <div className="mb-2 text-[13px] text-[#334155]/70">
          Vehicles / {vehicle.id} / Photos
        </div>
        <h2 className="text-[24px] font-semibold text-[#334155]">Vehicle Photo Upload</h2>
        <p className="mt-1 text-[13px] text-[#334155]/75">
          {vehicle.name} · {vehicle.plate}
        </p>
      </div>

      <div className="mb-5 rounded-[10px] border border-[#E2E8F0] bg-white p-[20px]">
        <h3 className="text-[16px] font-medium text-[#334155]">Upload photos</h3>
        <p className="mt-1 text-[13px] text-[#334155]/70">Add up to 8 photos. JPG or PNG, maximum 5 MB each. Landscape photos look best.</p>

        <button
          type="button"
          disabled={busy} onClick={() => inputRef.current?.click()}
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            addFiles(event.dataTransfer.files);
          }}
          className="mt-4 flex h-[180px] w-full flex-col items-center justify-center rounded-[8px] border border-dashed border-[#93C5FD] bg-white text-[13px] text-[#334155]"
        >
          <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-[8px] bg-[#DBEAFE] text-[#2563EB]">
            <Upload className="h-5 w-5" />
          </span>
          <span>Drag and drop photos here, or <span className="font-medium text-[#2563EB]">browse</span></span>
          <span className="mt-1 text-[#334155]/60">Recommended size 1600 × 1000 px</span>
        </button>

        <input ref={inputRef} type="file" accept="image/jpeg,image/png" multiple hidden
          onChange={event => {
            addFiles(event.target.files);
            event.target.value = '';
          }} />
        {error && (
          <div className="mt-3 flex items-center gap-2 rounded-[6px] border border-[#FECACA] bg-[#FEF2F2] px-3 py-2.5 text-[13px] text-[#DC2626]">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}
      </div>

      <div className="rounded-[10px] border border-[#E2E8F0] bg-white p-[20px]">
        <h3 className="text-[16px] font-medium text-[#334155]">Uploaded photos ({photos.length} of 8)</h3>
        <p className="mt-1 text-[13px] text-slate-600">
          {photos.length ? 'The first photo is the cover shown in search results.' : 'No uploaded photos. A catalogue image is shown when available.'}
        </p>
        <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">
          {!photos.length && <VehicleImage vehicle={vehicle} photo={null} className="w-full rounded-lg" />}
          {photos.map((photo, index) => (
            <div key={photo.id} className="min-w-0">
              <VehicleImage vehicle={vehicle} photo={photo} className="w-full rounded-lg" />
              <p className="mt-2 truncate text-xs text-slate-600" title={photo.name}>{photo.name}</p>
              <div className="flex flex-wrap items-center justify-between gap-1 text-sm">
                {index === 0 ? <strong>Cover photo</strong> : (
                  <button type="button" disabled={busy} className="text-blue-700"
                    onClick={() => setPhotos([photo, ...photos.filter(p => p !== photo)])}>
                    Make cover
                  </button>
                )}
                <button type="button" disabled={busy} aria-label={'Remove ' + photo.name} className="p-2 text-red-700"
                  onClick={() => {setPhotos(photos.filter(p => p !== photo));setError('')}}>
                  <Trash2 size={17} />
                </button>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-5 flex justify-end gap-3">
          <button type="button" className="r-btn sub" disabled={busy} onClick={onBack}>Cancel</button>
          <button type="button" className="r-btn" disabled={busy} onClick={savePhotos}>
            {busy ? 'Processing…' : 'Save photos'}
          </button>
        </div>
      </div>
    </div>
  );
}
