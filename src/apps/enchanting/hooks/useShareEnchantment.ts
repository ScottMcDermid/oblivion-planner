'use client';

import { useCallback } from 'react';
import { useEnchantmentStore } from '@/apps/enchanting/data/enchantmentStore';
import { encodeEnchantment, type EnchantmentData } from '@/apps/enchanting/utils/enchantmentCodec';

/**
 * Hook that provides functions to generate and copy a shareable URL
 * for the current enchantment configuration.
 */
export function useShareEnchantment() {
  const addedEffects = useEnchantmentStore((s) => s.addedEffects);
  const equipmentType = useEnchantmentStore((s) => s.equipmentType);
  const soulGem = useEnchantmentStore((s) => s.soulGem);
  const itemName = useEnchantmentStore((s) => s.itemName);
  const sigilStoneId = useEnchantmentStore((s) => s.sigilStoneId);
  const sigilStoneTier = useEnchantmentStore((s) => s.sigilStoneTier);
  const sigilStonePatchEnabled = useEnchantmentStore((s) => s.sigilStonePatchEnabled);

  const getShareUrl = useCallback((): string => {
    const enchantmentData: EnchantmentData = {
      equipmentType,
      soulGem,
      effects: addedEffects,
      name: itemName || undefined,
      sigilStoneId: sigilStoneId || undefined,
      sigilStoneTier: sigilStoneId ? sigilStoneTier : undefined,
      sigilStonePatchEnabled: sigilStoneId ? sigilStonePatchEnabled : undefined,
    };

    const code = encodeEnchantment(enchantmentData);
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    return `${origin}/enchanting/s/${code}`;
  }, [addedEffects, equipmentType, soulGem, itemName, sigilStoneId, sigilStoneTier, sigilStonePatchEnabled]);

  const copyShareUrl = useCallback(async (): Promise<boolean> => {
    try {
      const url = getShareUrl();
      await navigator.clipboard.writeText(url);
      return true;
    } catch {
      return false;
    }
  }, [getShareUrl]);

  return { getShareUrl, copyShareUrl };
}
