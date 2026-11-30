import { useCallback, useEffect, useState } from 'react';

import {
  authRepository,
  type AuthRepository,
} from '../model/repository/authRepository';
import type { Identity } from '../model/domain/types';

export type AuthStatus = 'checking' | 'signedOut' | 'signingIn' | 'signedIn';

export type AuthSession = {
  status: AuthStatus;
  identity: Identity | null;
  // Set when the last sign-in did not complete (not when it was cancelled).
  signInFailed: boolean;
  signIn: () => void;
  signOut: () => void;
  // The session turned out to be gone (e.g. an API call was rejected).
  markSignedOut: () => void;
};

export const useAuthSession = (
  repository: AuthRepository = authRepository,
): AuthSession => {
  const [identity, setIdentity] = useState<Identity | null>(null);
  const [checked, setChecked] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [signInFailed, setSignInFailed] = useState(false);

  // A session from an earlier launch is kept in the Keystore.
  useEffect(() => {
    repository
      .restore()
      .then(setIdentity)
      .catch(e => console.warn('[auth] failed to restore the session', e))
      .finally(() => setChecked(true));
  }, [repository]);

  const signIn = useCallback(() => {
    setSigningIn(true);
    setSignInFailed(false);
    repository
      .signIn()
      .then(({ result, identity: next }) => {
        if (result === 'signedIn') {
          setIdentity(next);
        }
        setSignInFailed(result === 'failed');
      })
      .catch(e => {
        console.warn('[auth] sign-in failed', e);
        setSignInFailed(true);
      })
      .finally(() => setSigningIn(false));
  }, [repository]);

  const signOut = useCallback(() => {
    repository
      .signOut()
      .catch(e => console.warn('[auth] sign out failed', e))
      .finally(() => setIdentity(null));
  }, [repository]);

  return {
    status: !checked
      ? 'checking'
      : signingIn
      ? 'signingIn'
      : identity
      ? 'signedIn'
      : 'signedOut',
    identity,
    signInFailed,
    signIn,
    signOut,
    markSignedOut: () => {
      repository.signOut().catch(() => undefined);
      setIdentity(null);
    },
  };
};
