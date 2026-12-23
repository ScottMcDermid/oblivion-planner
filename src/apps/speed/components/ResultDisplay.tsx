'use client';

import React, { useState } from 'react';
import { Collapse, Tooltip } from '@mui/material';
import { GiRunningShoe } from 'react-icons/gi';
import { MdOutlineCompare } from 'react-icons/md';

interface BreakdownRow {
  label: string;
  value: string | number;
  tooltip?: string;
  highlight?: boolean;
}

interface ResultDisplayProps {
  /** Primary result shown prominently */
  primaryLabel: string;
  primaryValue: number;
  /** Additional outputs (e.g. fatigue damage for H2H) */
  secondaryResults?: { label: string; value: number }[];
  /** Step-by-step calculation rows */
  breakdown: BreakdownRow[];
  /** Optional warning/note message */
  warning?: string;
}

export default function ResultDisplay({
  primaryLabel,
  primaryValue,
  secondaryResults,
  breakdown,
  warning,
}: ResultDisplayProps) {
  const [showBreakdown, setShowBreakdown] = useState(false);

  // ── Compare mode state ────────────────────────────────────────────────────
  const [compareMode, setCompareMode] = useState(false);
  const [baseSpeed, setBaseSpeed] = useState<number | null>(null);

  const handleToggleCompare = () => {
    if (!compareMode) {
      setBaseSpeed(primaryValue); // auto-snapshot current as base
      setCompareMode(true);
    } else {
      setCompareMode(false);
      setBaseSpeed(null);
    }
  };

  const delta = baseSpeed !== null ? primaryValue - baseSpeed : null;
  const pct =
    baseSpeed !== null && baseSpeed !== 0 ? (delta! / baseSpeed) * 100 : null;

  const deltaColor =
    delta === null || delta === 0
      ? 'text-gray-400'
      : delta > 0
        ? 'text-green-400'
        : 'text-red-400';

  const fmt = (n: number, decimals = 4) =>
    Number.isFinite(n) ? n.toFixed(decimals) : '—';

  const fmtDelta = (n: number) =>
    Number.isFinite(n) ? `${n >= 0 ? '+' : ''}${n.toFixed(2)}` : '—';

  const fmtPct = (n: number) =>
    Number.isFinite(n) ? `${n >= 0 ? '+' : ''}${n.toFixed(1)}%` : '—';

  return (
    <div className="rounded-lg border border-[#2e2e2e] bg-[#252525] p-4">

      {/* ── Header row: icon + label + compare toggle ── */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-baseline gap-3">
          <GiRunningShoe className="shrink-0 text-xl text-yellow-400" />
          <div>
            <div className="text-xs uppercase tracking-widest text-gray-500">{primaryLabel}</div>
            <div className="text-3xl font-bold text-yellow-300">
              {fmt(primaryValue, 2)}
            </div>
          </div>

          {secondaryResults && secondaryResults.length > 0 && (
            <div className="ml-4 flex gap-6 border-l border-[#2e2e2e] pl-4">
              {secondaryResults.map((r) => (
                <div key={r.label}>
                  <div className="text-xs uppercase tracking-widest text-gray-500">{r.label}</div>
                  <div className="text-xl font-semibold text-gray-200">{fmt(r.value, 2)}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Compare toggle button */}
        <button
          onClick={handleToggleCompare}
          title={compareMode ? 'Exit compare mode' : 'Compare against a base speed'}
          className={`flex shrink-0 items-center gap-1 rounded border px-2 py-0.5 text-xs transition
            ${compareMode
              ? 'border-yellow-600/60 bg-yellow-900/20 text-yellow-400 hover:bg-yellow-900/40'
              : 'border-[#3e3e3e] text-gray-500 hover:border-gray-500 hover:text-gray-300'
            }`}
        >
          <MdOutlineCompare className="text-sm" />
          {compareMode ? 'Comparing' : 'Compare'}
        </button>
      </div>

      {/* ── Compare panel ── */}
      <Collapse in={compareMode && baseSpeed !== null}>
        <div className="mt-3 rounded border border-[#3e3e3e] bg-[#1e1e1e] px-3 py-2.5">
          <div className="grid grid-cols-3 gap-2 text-center">
            {/* Base */}
            <div>
              <div className="text-xs uppercase tracking-widest text-gray-600">Base</div>
              <div className="font-mono text-lg font-semibold text-gray-400">
                {baseSpeed !== null ? fmt(baseSpeed, 2) : '—'}
              </div>
            </div>
            {/* Current */}
            <div>
              <div className="text-xs uppercase tracking-widest text-gray-600">Current</div>
              <div className="font-mono text-lg font-semibold text-yellow-300">
                {fmt(primaryValue, 2)}
              </div>
            </div>
            {/* Change */}
            <div>
              <div className="text-xs uppercase tracking-widest text-gray-600">Change</div>
              <div className={`font-mono text-lg font-semibold ${deltaColor}`}>
                {delta !== null ? fmtDelta(delta) : '—'}
              </div>
              <div className={`text-xs ${deltaColor}`}>
                {pct !== null ? fmtPct(pct) : ''}
              </div>
            </div>
          </div>

          {/* Update base / Clear */}
          <div className="mt-2.5 flex justify-end gap-2">
            <button
              onClick={() => setBaseSpeed(primaryValue)}
              className="rounded border border-[#3e3e3e] px-2 py-0.5 text-xs text-gray-500 transition hover:border-gray-500 hover:text-gray-300"
            >
              Update base
            </button>
            <button
              onClick={() => { setCompareMode(false); setBaseSpeed(null); }}
              className="rounded border border-[#3e3e3e] px-2 py-0.5 text-xs text-gray-500 transition hover:border-red-800 hover:text-red-400"
            >
              Clear
            </button>
          </div>
        </div>
      </Collapse>

      {/* ── Warning ── */}
      {warning && (
        <div className="mt-3 rounded border border-amber-800/60 bg-amber-900/20 px-3 py-2 text-xs text-amber-300">
          {warning}
        </div>
      )}

      {/* ── Breakdown toggle ── */}
      <div className="mt-3">
        <button
          onClick={() => setShowBreakdown((p) => !p)}
          className="text-xs text-gray-500 underline-offset-2 hover:text-gray-300 hover:underline"
        >
          {showBreakdown ? 'Hide breakdown' : 'Show breakdown'}
        </button>

        <Collapse in={showBreakdown}>
          <div className="mt-3 space-y-1 rounded border border-[#2e2e2e] bg-[#1e1e1e] p-3">
            {breakdown.map((row) => (
              <div
                key={row.label}
                className={`flex items-center justify-between gap-2 text-xs ${
                  row.highlight ? 'font-semibold text-yellow-300' : 'text-gray-400'
                }`}
              >
                {row.tooltip ? (
                  <Tooltip title={row.tooltip} placement="left" arrow>
                    <span className="cursor-help border-b border-dashed border-gray-700">
                      {row.label}
                    </span>
                  </Tooltip>
                ) : (
                  <span>{row.label}</span>
                )}
                <span className="font-mono">
                  {typeof row.value === 'number' ? fmt(row.value) : row.value}
                </span>
              </div>
            ))}
          </div>
        </Collapse>
      </div>
    </div>
  );
}
