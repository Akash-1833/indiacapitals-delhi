import { type ReactNode } from 'react';
import { render, type RenderOptions } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { I18nextProvider } from 'react-i18next';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { MemoryRouter } from 'react-router-dom';
import heritageReducer, { type HeritageState } from '../store/heritageSlice';

// Minimal i18n for tests — returns keys as-is
const testI18n = i18n.createInstance();
testI18n.use(initReactI18next).init({
  lng: 'en',
  fallbackLng: 'en',
  resources: {
    en: {
      translation: {
        'app.name': 'India Capitals',
        'app.city': 'Delhi',
        'nav.heritage': 'Heritage',
        'nav.eras': 'Historical Eras',
        'nav.dashboard': 'Dashboard',
        'nav.timeline': 'Timeline',
        'nav.search_placeholder': 'Search archives...',
        'nav.explore': 'Explore Now',
        'nav.home': 'Home',
        'common.loading': 'Loading...',
        'home.hero_title': 'Delhi: The Eternal Capital',
        'home.hero_subtitle': 'A premium digital heritage portal.',
        'footer.copyright': 'India Capitals - Delhi. All rights reserved.',
      },
    },
  },
  interpolation: { escapeValue: false },
});

const defaultPreloadedState: HeritageState = {
  selectedDomain: 'overview',
  searchQuery: '',
  language: 'en',
  darkMode: false,
};

interface WrapperOptions extends Omit<RenderOptions, 'wrapper'> {
  preloadedState?: Partial<HeritageState>;
  initialRoute?: string;
}

export function renderWithProviders(
  ui: ReactNode,
  { preloadedState = {}, initialRoute = '/', ...renderOptions }: WrapperOptions = {},
) {
  const store = configureStore({
    reducer: { heritage: heritageReducer },
    preloadedState: {
      heritage: { ...defaultPreloadedState, ...preloadedState },
    },
  });

  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <Provider store={store}>
        <MemoryRouter initialEntries={[initialRoute]}>
          <I18nextProvider i18n={testI18n}>{children}</I18nextProvider>
        </MemoryRouter>
      </Provider>
    );
  }

  return { store, ...render(ui, { wrapper: Wrapper, ...renderOptions }) };
}

