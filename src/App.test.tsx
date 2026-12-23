import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import App from './App';
import profile from './data/profile';

beforeEach(() => {
  // jsdom implements neither of these.
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
  vi.stubGlobal('scrollTo', () => {});
  Element.prototype.scrollTo = () => {};
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

test('renders the home page', async () => {
  window.history.pushState({}, '', '/');
  render(<App />);
  expect((await screen.findAllByText(profile.name, {}, { timeout: 5000 })).length).toBeGreaterThan(0);
});

test.each([
  ['/about', /Computer Science/i],
  ['/contact', /LinkedIn/i],
  ['/services', /LinkedIn/i],
])('renders %s', async (path, text) => {
  window.history.pushState({}, '', path);
  render(<App />);
  expect((await screen.findAllByText(text, {}, { timeout: 5000 })).length).toBeGreaterThan(0);
});

test('renders the history page', async () => {
  window.history.pushState({}, '', '/history');
  render(<App />);
  expect((await screen.findAllByRole('heading', {}, { timeout: 5000 })).length).toBeGreaterThan(0);
  expect(document.title).toBe('Work History Map - Brandon Bae');
});
