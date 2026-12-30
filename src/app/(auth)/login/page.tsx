import { HydrationBoundary } from '@tanstack/react-query';
import type { Metadata } from 'next';
import { SignInForm } from '../../../components/auth/SignInForm.tsx';
import { prefetchLoginPageState } from '../../../server/serverSideData.ts';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Sign In — Jiran (জীরান)',
  description: 'Securely sign in to the Jiran Joint Capital & Housing Fund member dashboard.',
  alternates: { canonical: '/login' },
  openGraph: {
    title: 'Sign In — Jiran (জীরান)',
    description: 'Securely sign in to the Jiran Joint Capital & Housing Fund member dashboard.',
    url: '/login',
    type: 'website',
  },
};

export default async function LoginPage() {
  const dehydratedState = await prefetchLoginPageState();

  return (
    <HydrationBoundary state={dehydratedState}>
      <SignInForm />
    </HydrationBoundary>
  );
}
