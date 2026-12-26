import type {Metadata} from 'next';
import {noIndexRobots} from './seo';

/** Title-only private route metadata (auth, checkout, profile, etc.). */
export function privatePageMetadata(title: string): Metadata {
  return {
    title,
    robots: noIndexRobots,
  };
}
