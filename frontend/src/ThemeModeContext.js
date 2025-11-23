import { createContext } from 'react';

const ThemeModeContext = createContext({
  mode: 'light',
  toggle: () => {},
});

export default ThemeModeContext;
