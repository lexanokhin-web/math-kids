// Theme color schemes ported from Swift app
export interface ThemeColorScheme {
  id: string;
  name: string;
  /** Page background and the colour of the notebook grid on it */
  paper: string;
  /** Colour at the top of the pages */
  sky: string;
  grid: string;
}

export const colorSchemes: ThemeColorScheme[] = [
  {
    id: 'classic',
    name: 'Himmel',
    paper: '#F2F7FD',
    sky: '#CFE8FF',
    grid: '#DCE7F4'
  },
  {
    id: 'mint',
    name: 'Minze',
    paper: '#EEF9F2',
    sky: '#C4F0D8',
    grid: '#D3ECDD'
  },
  {
    id: 'sunny',
    name: 'Sonne',
    paper: '#FFF9E3',
    sky: '#FFE9A6',
    grid: '#F3E7BC'
  },
  {
    id: 'violet',
    name: 'Flieder',
    paper: '#F6F1FC',
    sky: '#E0CFFB',
    grid: '#E4D9F2'
  },
  {
    id: 'ocean',
    name: 'Meer',
    paper: '#EAF6F8',
    sky: '#B5E6EE',
    grid: '#CDE5EA'
  }
];

export const getScheme = (id: string): ThemeColorScheme => {
  return colorSchemes.find(s => s.id === id) || colorSchemes[0];
};

export const applyTheme = (schemeId: string) => {
  const scheme = getScheme(schemeId);
  const root = document.documentElement;
  
  root.style.setProperty('--paper', scheme.paper);
  root.style.setProperty('--grid', scheme.grid);
  root.style.setProperty('--page-sky', scheme.sky);
};
