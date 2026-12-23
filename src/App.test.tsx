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
  Element.prototype.scrollIntoView = () => {};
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
  ['/about', '#about'],
  ['/contact', '#contact'],
  ['/services', '#contact'],
])('redirects %s to the home page', async (path, hash) => {
  window.history.pushState({}, '', path);
  render(<App />);
  expect(await screen.findByRole('heading', { name: profile.name }, { timeout: 5000 })).toBeInTheDocument();
  expect(window.location.pathname + window.location.hash).toBe('/' + hash);
});

test('shows a not found page for unknown addresses', async () => {
  window.history.pushState({}, '', '/nope');
  render(<App />);
  expect(await screen.findByRole('heading', { name: 'Page not found' }, { timeout: 5000 })).toBeInTheDocument();
});

test('renders the history page', async () => {
  window.history.pushState({}, '', '/history');
  render(<App />);
  expect((await screen.findAllByRole('heading', {}, { timeout: 5000 })).length).toBeGreaterThan(0);
  expect(document.title).toBe('Work History Map - Brandon Bae');
});
