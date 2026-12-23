import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { parseResumeUrl } from '../../utils/resumeUrl';
import { ResumeAccess } from './ResumeAccess';

let solveCaptcha: (token: string) => void;
const reset = vi.fn();

beforeEach(() => {
  vi.stubEnv('VITE_TURNSTILE_SITE_KEY', 'test-key');
  vi.stubGlobal('scrollTo', () => {});
  Element.prototype.scrollTo = () => {};
  window.turnstile = {
    render: (_element, options) => {
      solveCaptcha = options.callback!;
      return 'widget-1';
    },
    remove: () => {},
    reset,
  };
});

afterEach(() => {
  cleanup();
  reset.mockClear();
  delete window.turnstile;
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

const open = () => {
  render(<ResumeAccess endpoint="https://example.test/resume" onOpenChange={() => {}} />);
  act(() => { window.dispatchEvent(new CustomEvent('openResume')); });
};

test('asks for a new CAPTCHA after a failed request, because tokens are single-use', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500 }));
  open();
  act(() => solveCaptcha('token-1'));
  fireEvent.click(screen.getByRole('button', { name: 'Continue' }));

  expect(await screen.findByText(/Unable to verify/)).toBeInTheDocument();
  expect(reset).toHaveBeenCalledWith('widget-1');
  expect(screen.getByRole('button', { name: 'Continue' })).toBeDisabled();

  act(() => solveCaptcha('token-2'));
  expect(screen.getByRole('button', { name: 'Continue' })).toBeEnabled();
});

test('opens the viewer when the endpoint returns a URL', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(
    JSON.stringify({ url: 'https://example.test/resume.pdf' }),
    { headers: { 'content-type': 'application/json' } },
  )));
  open();
  act(() => solveCaptcha('token-1'));
  fireEvent.click(screen.getByRole('button', { name: 'Continue' }));

  expect(await screen.findByRole('dialog', { name: 'Resume PDF viewer' })).toBeInTheDocument();
});

test('closes the CAPTCHA dialog with Escape', () => {
  open();
  expect(screen.getByRole('dialog')).toBeInTheDocument();
  fireEvent.keyDown(window, { key: 'Escape' });
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

test('only accepts https resume URLs', () => {
  expect(parseResumeUrl({ resumeUrl: ' https://example.test/a.pdf ' })).toBe('https://example.test/a.pdf');
  expect(parseResumeUrl('http://example.test/a.pdf')).toBeNull();
  expect(parseResumeUrl('javascript:alert(1)')).toBeNull();
  expect(parseResumeUrl(null)).toBeNull();
});
