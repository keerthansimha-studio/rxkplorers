import { ClerkProvider, SignedIn, SignedOut, SignIn, UserButton } from '@clerk/clerk-react';
import { useTranslation } from 'react-i18next';

/**
 * Clerk-authenticated portal. This module is dynamically imported only when
 * a valid publishable key exists, so @clerk/clerk-react never enters the
 * initial bundle and ClerkProvider never mounts with an empty key.
 */
export default function PortalAuth({ publishableKey }) {
  const { t } = useTranslation();
  return (
    <ClerkProvider publishableKey={publishableKey}>
      <div className="grid gap-3 border border-editorial bg-white p-4" data-testid="clerk-portal">
        <SignedOut>
          <p className="font-body text-sm font-light">{t('portal.signInIntro')}</p>
          <SignIn signUpForceRedirectUrl={typeof window !== 'undefined' ? window.location.pathname : '/'} />
        </SignedOut>
        <SignedIn>
          <div className="flex items-center justify-between gap-3">
            <p className="font-body text-sm font-light">{t('portal.signedInNote')}</p>
            <UserButton afterSignOutUrl={typeof window !== 'undefined' ? window.location.pathname : '/'} />
          </div>
        </SignedIn>
      </div>
    </ClerkProvider>
  );
}
