import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface HeritageState {
  selectedDomain: string;
  searchQuery: string;
  language: 'en' | 'hi';
  darkMode: boolean;
}

const initialState: HeritageState = {
  selectedDomain: 'overview',
  searchQuery: '',
  language: 'en',
  darkMode: false,
};

const heritageSlice = createSlice({
  name: 'heritage',
  initialState,
  reducers: {
    setSelectedDomain(state, action: PayloadAction<string>) {
      state.selectedDomain = action.payload;
    },
    setSearchQuery(state, action: PayloadAction<string>) {
      state.searchQuery = action.payload;
    },
    setLanguage(state, action: PayloadAction<'en' | 'hi'>) {
      state.language = action.payload;
    },
    toggleDarkMode(state) {
      state.darkMode = !state.darkMode;
    },
  },
});

export const { setSelectedDomain, setSearchQuery, setLanguage, toggleDarkMode } =
  heritageSlice.actions;

export default heritageSlice.reducer;
