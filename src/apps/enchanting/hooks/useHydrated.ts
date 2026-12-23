'use client';

import { useEffect, useState } from 'react';
import { useEnchantmentStore } from '@/apps/enchanting/data/enchantmentStore';

export function useHydrated() {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    if (useEnchantmentStore.persist.hasHydrated()) {
      setHydrated(true);
      return;
    }
    const unsub = useEnchantmentStore.persist.onFinishHydration(() => setHydrated(true));
    return unsub;
  }, []);

  return hydrated;
}
