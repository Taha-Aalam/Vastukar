// DDC-CWICR-OE: DataDrivenConstruction · OpenConstructionERP
// Copyright (c) 2026 Artem Boiko / DataDrivenConstruction
//
// Regression guard for the login surfaces removed by the post-launch cleanup
// (PR #17) and accidentally resurrected when the auth pages were redesigned
// from a pre-#17 snapshot (PR #18):
//
//   - the hero eyebrow line "Open source · AGPL-3.0" above the tagline, and
//   - the hero-column footer with the GitHub icon, the AGPL-3.0 source link
//     and the display link to vastukar.com.
//
// A stale-based branch that reintroduces either surface must fail here rather
// than silently shipping it again. The AGPL source-offer endpoint itself
// (/api/source) is untouched by this guard — only its login-footer display
// link is pinned absent, alongside the display domain link. The seeded demo
// account addresses (@vastukar.com) are functional logins and are not links,
// so they are deliberately not asserted against.
//
// The register page is out of scope for the pill assertion: its
// "Open Source · AGPL-3.0" pill predates the cleanup and was kept by it
// (present unchanged in the post-#17 tree), so this guard pins the login
// page only, plus the display-domain meta URLs in index.html, which the
// cleanup removed and the redesign also brought back.

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, opts?: { defaultValue?: unknown } | string) => {
      if (typeof opts === 'string') return opts;
      if (opts && typeof opts.defaultValue === 'string') return opts.defaultValue;
      return key;
    },
    i18n: { language: 'en', changeLanguage: vi.fn() },
  }),
}));

vi.mock('@/app/i18n', () => ({
  SUPPORTED_LANGUAGES: [{ code: 'en', name: 'English', country: 'gb' }],
}));

// The marketing background animates on an interval; stubbing it keeps the
// render deterministic, as in loginErrorWiring.test.tsx.
vi.mock('../AuthBackground', () => ({
  AuthBackground: () => null,
}));

import { LoginPage } from '../LoginPage';

async function renderLogin() {
  vi.stubGlobal(
    'fetch',
    vi.fn(() =>
      Promise.resolve({ ok: true, json: async () => ({}) }),
    ),
  );
  render(
    <MemoryRouter>
      <LoginPage />
    </MemoryRouter>,
  );
  await act(async () => {
    await Promise.resolve();
  });
}

function anchorHrefs(): string[] {
  return screen
    .queryAllByRole('link')
    .map((a) => a.getAttribute('href') ?? '');
}

describe('login page removed surfaces do not resurface', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders the sign-in form without the open-source eyebrow line', async () => {
    await renderLogin();

    // Positive control: the real page rendered, form and all.
    expect(document.querySelector('#login-email')).not.toBeNull();
    expect(screen.getAllByText('Sign in').length).toBeGreaterThan(0);

    expect(screen.queryByText('Open source · AGPL-3.0')).toBeNull();
  });

  it('renders no hero footer link to the source offer, GitHub or the display domain', async () => {
    await renderLogin();

    const hrefs = anchorHrefs();
    expect(hrefs).not.toContain('/api/source');
    expect(hrefs).not.toContain('https://vastukar.com');
    expect(
      hrefs.some((h) => h.includes('github.com/Taha-Aalam/Vastukar')),
    ).toBe(false);
    expect(screen.queryByRole('link', { name: 'vastukar.com' })).toBeNull();
    expect(screen.queryByRole('link', { name: 'AGPL-3.0' })).toBeNull();
  });
});

describe('index.html display-domain metadata', () => {
  const indexHtml = readFileSync(
    resolve(__dirname, '../../../../index.html'),
    'utf-8',
  );

  it('actually read the served index.html', () => {
    expect(indexHtml.length).toBeGreaterThan(1000);
    expect(indexHtml).toContain('og:title');
  });

  it('carries no vastukar.com URL in its metadata', () => {
    expect(indexHtml).not.toContain('vastukar.com');
  });
});
