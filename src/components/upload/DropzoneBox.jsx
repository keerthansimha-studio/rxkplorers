import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { FileUp } from 'lucide-react';
import { Button } from '../ui/Button.jsx';
import { ENV, isConfigured } from '../../config/env.js';

const MAX_BYTES = 5 * 1024 * 1024;
const UPLOAD_TIMEOUT_MS = 8000;
const ACCEPTED = {
  'application/pdf': ['.pdf'],
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png']
};
const CLOUD_RE = /^[a-z0-9][a-z0-9_-]{1,63}$/i;
const PRESET_RE = /^[a-z0-9][a-z0-9_-]{1,63}$/i;

function formatBytes(bytes) {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

/**
 * The interactive dropzone. Lives in its own module so react-dropzone and
 * its file-selector helpers stay out of the initial entry chunk; upload
 * state flows to the section shell through callbacks.
 */
export default function DropzoneBox({ consent, onVerified, onError, onReset, uploadState, cloudinaryRef, t }) {
  const cloudReady =
    isConfigured(ENV.CLOUDINARY_CLOUD) && isConfigured(ENV.CLOUDINARY_PRESET)
    && CLOUD_RE.test(ENV.CLOUDINARY_CLOUD) && PRESET_RE.test(ENV.CLOUDINARY_PRESET);

  async function uploadToCloudinary(file) {
    onError('');
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), UPLOAD_TIMEOUT_MS);
    try {
      const form = new FormData();
      form.append('file', file);
      form.append('upload_preset', ENV.CLOUDINARY_PRESET);
      const response = await fetch(`https://api.cloudinary.com/v1_1/${ENV.CLOUDINARY_CLOUD}/auto/upload`, {
        method: 'POST',
        body: form,
        signal: controller.signal
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const json = await response.json();
      onVerified({
        file: { name: file.name, size: file.size, type: file.type },
        cloudinaryRef: {
          publicId: String(json.public_id || '').slice(0, 80),
          format: String(json.format || '').slice(0, 10),
          bytes: Number(json.bytes) || file.size
        },
        state: 'done'
      });
    } catch {
      onError(t('upload.errorUpload'));
      onVerified({ file: null, cloudinaryRef: null, state: 'failed' });
    } finally {
      window.clearTimeout(timer);
    }
  }

  const onDrop = (accepted, rejected) => {
    const rejectedEntry = rejected?.[0];
    if (rejectedEntry) {
      const { file, errors } = rejectedEntry;
      const tooBig = errors?.some((e) => e.code === 'file-too-large');
      const badType = errors?.some((e) => e.code === 'file-invalid-type');
      if (tooBig) onError(t('upload.errorSize', { name: file.name }));
      else if (badType) onError(t('upload.errorType', { name: file.name }));
      else onError(t('upload.errorGeneric', { name: file.name }));
      onVerified({ file: null, cloudinaryRef: null, state: 'idle' });
      return;
    }
    const file = accepted?.[0];
    if (!file) return;
    onError('');
    if (!cloudReady) {
      onVerified({ file: { name: file.name, size: file.size, type: file.type }, cloudinaryRef: null, state: 'local' });
      return;
    }
    onVerified({ file: { name: file.name, size: file.size, type: file.type }, cloudinaryRef: null, state: 'uploading' });
    uploadToCloudinary(file);
  };

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    accept: ACCEPTED,
    maxSize: MAX_BYTES,
    multiple: false,
    disabled: !consent,
    noClick: true,
    noKeyboard: true,
    onDrop
  });

  return (
    <div className="grid grid-cols-1 gap-4">
      <div
        {...getRootProps()}
        aria-label={t('upload.dropzoneAria')}
        data-testid="dropzone"
        className={`grid min-h-[140px] place-items-center border-2 border-dashed p-6 text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1C1A] ${
          isDragActive ? 'border-editorial bg-yellow' : 'border-ink bg-cream'
        } ${consent ? '' : 'opacity-70'}`}
      >
        <input {...getInputProps()} aria-hidden="true" />
        <div>
          <FileUp size={18} strokeWidth={1.5} className="mx-auto h-6 w-6" aria-hidden="true" />
          <p className="mt-2 font-mono text-xs text-ink">
            {consent ? t('upload.dropHint') : t('upload.consentFirst')}
          </p>
          <Button variant="outline" onClick={open} disabled={!consent}>
            {t('upload.pickFile')}
          </Button>
        </div>
      </div>

      {uploadState === 'uploading' ? (
        <p className="font-mono text-xs text-ink">{t('upload.uploading')}</p>
      ) : null}
      {uploadState === 'done' && cloudinaryRef ? (
        <p className="font-mono text-xs text-ink">
          {t('upload.cloudRef', {
            id: cloudinaryRef.publicId,
            format: cloudinaryRef.format,
            size: formatBytes(cloudinaryRef.bytes)
          })}
        </p>
      ) : null}
      {uploadState === 'failed' ? (
        <p className="font-mono text-xs text-ink">{t('upload.failed')}</p>
      ) : null}
    </div>
  );
}
