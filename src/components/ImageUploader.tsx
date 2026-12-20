import { useState } from 'react';
import { Upload, X, ImagePlus } from 'lucide-react';
import { validateImageFile } from '../services/storageService';

interface Props {
  files: File[];
  onChange: (files: File[]) => void;
  max?: number;
}

export default function ImageUploader({ files, onChange, max = 4 }: Props) {
  const [error, setError] = useState<string | null>(null);
  const previews = files.map((f) => URL.createObjectURL(f));

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const incoming = Array.from(list);
    const next = [...files];
    for (const f of incoming) {
      if (next.length >= max) {
        setError(`You can upload up to ${max} images.`);
        break;
      }
      const err = validateImageFile(f);
      if (err) {
        setError(err);
        continue;
      }
      setError(null);
      next.push(f);
    }
    onChange(next);
  };

  const removeAt = (i: number) => {
    const next = files.filter((_, idx) => idx !== i);
    onChange(next);
  };

  return (
    <div>
      <label
        className="flex flex-col items-center justify-center gap-2 cursor-pointer rounded-xl border-2 border-dashed border-sky-200 bg-sky-50/50 hover:bg-sky-50 transition-colors p-6 text-center"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          addFiles(e.dataTransfer.files);
        }}
      >
        <ImagePlus className="h-8 w-8 text-sky-500" />
        <span className="text-sm font-medium text-slate-700">Click or drag images here</span>
        <span className="text-xs text-slate-400">JPEG, PNG, WebP or GIF - up to 5 MB each, max {max}</span>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          multiple
          className="hidden"
          onChange={(e) => {
            addFiles(e.target.files);
            e.target.value = '';
          }}
        />
      </label>

      {error && <p className="mt-2 text-sm text-rose-600">{error}</p>}

      {files.length > 0 && (
        <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {previews.map((url, i) => (
            <div key={url} className="relative group rounded-lg overflow-hidden border border-slate-200">
              <img src={url} alt={`Preview ${i + 1}`} className="h-24 w-full object-cover" />
              <button
                type="button"
                onClick={() => removeAt(i)}
                className="absolute top-1 right-1 p-1 rounded-full bg-white/90 text-slate-600 hover:text-rose-600 shadow"
                aria-label="Remove image"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
      <p className="mt-2 text-xs text-slate-400 flex items-center gap-1">
        <Upload className="h-3 w-3" /> Images upload securely when you submit the form.
      </p>
    </div>
  );
}
