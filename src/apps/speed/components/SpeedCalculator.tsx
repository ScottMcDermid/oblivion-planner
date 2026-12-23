'use client';

import React, { useState } from 'react';
import {
  AppBar,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  StyledEngineProvider,
  Toolbar,
  Typography,
} from '@mui/material';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import RestartAltIcon from '@mui/icons-material/RestartAlt';

import theme from '@/apps/speed/theme';
import MovementSpeed from '@/apps/speed/components/MovementSpeed';

import NavMenuButton from '@/components/shell/NavMenuButton';
import SiteFooter from '@/components/shell/SiteFooter';

export default function SpeedCalculator() {
  const [isResetOpen, setIsResetOpen] = useState(false);
  const [resetKey, setResetKey] = useState(0);

  const handleReset = () => {
    setResetKey((k) => k + 1);
    setIsResetOpen(false);
  };

  return (
    <StyledEngineProvider injectFirst>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <div className="flex min-h-screen flex-col">

          {/* ── Header ── */}
          <AppBar position="static" sx={{ backgroundColor: 'background.paper' }} elevation={1}>
            <Toolbar variant="dense" sx={{ gap: 1, overflow: 'hidden' }}>
              <NavMenuButton />

              <Typography
                variant="h6"
                noWrap
                sx={{ fontSize: '1rem', fontWeight: 'bold', color: 'secondary.main' }}
              >
                Oblivion Speed Calculator
              </Typography>

              <Box sx={{ flex: 1 }} />

              <Button
                size="small"
                color="error"
                onClick={() => setIsResetOpen(true)}
                aria-label="Reset calculator"
                sx={{ minWidth: 0, px: { xs: '6px', sm: undefined } }}
              >
                <RestartAltIcon fontSize="small" />
                <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' }, ml: 0.5 }}>
                  Reset
                </Box>
              </Button>
            </Toolbar>
          </AppBar>

          {/* ── Main content ── */}
          <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6">
            <MovementSpeed key={resetKey} />
          </main>

          {/* ── Footer ── */}
          <SiteFooter>
            <p>
              Movement speed formulas sourced from{' '}
              <a
                href="https://en.uesp.net/wiki/Oblivion:Movement_Formulas"
                className="underline hover:text-gray-200"
                target="_blank"
                rel="noopener noreferrer"
              >
                UESP Wiki — Oblivion Movement Formulas
              </a>
              .
            </p>
          </SiteFooter>
        </div>

        {/* ── Reset dialog ── */}
        <Dialog open={isResetOpen} onClose={() => setIsResetOpen(false)}>
          <DialogTitle>Reset all values?</DialogTitle>
          <DialogContent>
            <DialogContentText sx={{ fontSize: '0.875rem' }}>
              This will reset all inputs to their defaults.
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setIsResetOpen(false)} size="small">
              Cancel
            </Button>
            <Button onClick={handleReset} size="small" color="error" variant="contained">
              Reset
            </Button>
          </DialogActions>
        </Dialog>

      </ThemeProvider>
    </StyledEngineProvider>
  );
}
