import React from 'react';
import { toolMetadata } from '@/components/shell/metadata';

export const metadata = toolMetadata('enchanting');

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
