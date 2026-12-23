'use client';

import { createContext, useContext } from 'react';

/** MUI breakpoint at which the permanent sidebar replaces the mobile drawer. */
export const SIDEBAR_BREAKPOINT = 'md';

interface AppNavContextValue {
  /** Opens the navigation drawer (small screens only; the sidebar is always visible on desktop). */
  openNav: () => void;
}

export const AppNavContext = createContext<AppNavContextValue>({ openNav: () => {} });

export function useAppNav() {
  return useContext(AppNavContext);
}
