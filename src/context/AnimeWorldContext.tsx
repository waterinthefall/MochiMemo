import { createContext, useContext } from 'react';
import type { AnimeWorldId } from '../types/memo';

export const AnimeWorldContext = createContext<AnimeWorldId>('clannad');

export function useAnimeWorld(): AnimeWorldId {
  return useContext(AnimeWorldContext);
}
