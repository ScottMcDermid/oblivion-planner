import React from 'react';
import { toolMetadata } from '@/components/shell/metadata';

export const metadata = toolMetadata('planner');

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
