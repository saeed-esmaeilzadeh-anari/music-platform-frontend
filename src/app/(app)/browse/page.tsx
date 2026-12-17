import type { Metadata } from 'next';
import { BrowseClient } from './browse-client';

export const metadata: Metadata = { title: 'Discover' };

export default function BrowsePage() {
  return <BrowseClient />;
}
