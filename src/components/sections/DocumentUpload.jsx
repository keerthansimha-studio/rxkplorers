import { Suspense, lazy, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Badge } from '../ui/Badge.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card.jsx';

const DropzoneBox = lazy(() => import('../upload/DropzoneBox.jsx'));

function formatBytes(bytes) {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

/**
 * NEET scorecard / 12th marksheet evaluation box. Upload requires explicit
 * PII consent, accepts only .pdf/.jpg/.jpeg/.png up to 5 MB, and uploads to
 * the Cloudinary unsigned endpoint when configured; otherwise it verifies
 * the file locally and shows the Phase 2B note without any network call.
 * The dropzone itself loads lazily (react-dropzone stays out of the entry).
 */
export default function DocumentUpload() {
  const { t } = useTranslation();
  const [consent, setConsent] = useState(false);
  const [localFile, setLocalFile] = useState(null);
  const [uploadState, setUploadState] = useState('idle');
  const [cloudinaryRef, setCloudinaryRef] = useState(null);
  const [error, setError] = useState('');

  function handleVerified({ file, cloudinaryRef: ref, state }) {
    setLocalFile(file);
    setCloudinaryRef(ref);
    setUploadState(state);
  }

  return (
    <section id="upload" aria-labelledby="upload-title" className="mx-auto max-w-6xl px-5 py-10">
      <div className="rounded-xl border border-white/12 bg-night p-6 text-herotext">
        <p className="font-mono text-xs">{t('upload.kicker')}</p>
        <h2 id="upload-title" className="mt-2 font-display text-[1.3rem] font-bold leading-snug text-herotext sm:text-3xl">
          {t('upload.title')}
        </h2>
        <p className="mt-2 max-w-2xl font-body text-herotext-2">{t('upload.intro')}</p>
      </div>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle>{t('upload.boxTitle')}</CardTitle>
          <Badge variant="muted">{t('upload.limitsBadge')}</Badge>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4">
          <label className="flex min-h-[44px] items-center gap-3 font-body text-sm">
            <input
              type="checkbox"
              checked={consent}
              onChange={(event) => setConsent(event.target.checked)}
              className="h-5 w-5 accent-black"
            />
            {t('upload.consent')}
          </label>

          <Suspense fallback={<p className="font-mono text-xs text-ink">{t('upload.loading')}</p>}>
            <DropzoneBox
              consent={consent}
              uploadState={uploadState}
              cloudinaryRef={cloudinaryRef}
              onVerified={handleVerified}
              onError={setError}
              onReset={() => setError('')}
              t={t}
            />
          </Suspense>

          <p className="font-mono text-xs text-ink" role="status" aria-live="polite">{error}</p>

          {localFile ? (
            <div className="border border-editorial bg-white p-4" data-testid="upload-result">
              <p className="font-mono text-xs text-ink">{t('upload.verifiedLabel')}</p>
              <p className="mt-1 font-body text-sm">
                {t('upload.fileLine', { name: localFile.name, size: formatBytes(localFile.size), type: localFile.type || t('upload.typeUnknown') })}
              </p>
              {uploadState === 'local' ? (
                <p className="mt-2 font-mono text-xs font-medium text-ink">{t('upload.phase2bNote')}</p>
              ) : null}
            </div>
          ) : null}
        </CardContent>
      </Card>
    </section>
  );
}
