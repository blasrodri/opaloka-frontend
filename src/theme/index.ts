import { createTheme, Theme } from '@mui/material/styles';
import { COLORS } from '@/constants';

declare module '@mui/material/styles' {
  interface Palette {
    neutral: Palette['primary'];
  }
  interface PaletteOptions {
    neutral?: PaletteOptions['primary'];
  }
}

declare module '@mui/material/Button' {
  interface ButtonPropsVariantOverrides {
    ghost: true;
  }
}

// Create theme function
export const createAppTheme = (mode: 'light' | 'dark'): Theme => {
  const isLight = mode === 'light';

  return createTheme({
    palette: {
      mode,
      primary: {
        main: COLORS.PRIMARY_MAIN,
        light: COLORS.PRIMARY_LIGHT,
        dark: COLORS.PRIMARY_DARK,
        contrastText: '#ffffff',
      },
      secondary: {
        main: COLORS.SECONDARY_MAIN,
        light: COLORS.SECONDARY_LIGHT,
        dark: COLORS.SECONDARY_DARK,
        contrastText: '#ffffff',
      },
      success: {
        main: COLORS.SUCCESS,
        light: '#4caf50',
        dark: '#1b5e20',
        contrastText: '#ffffff',
      },
      warning: {
        main: COLORS.WARNING,
        light: '#ff9800',
        dark: '#e65100',
        contrastText: '#ffffff',
      },
      error: {
        main: COLORS.ERROR,
        light: '#f44336',
        dark: '#b71c1c',
        contrastText: '#ffffff',
      },
      info: {
        main: COLORS.INFO,
        light: '#29b6f6',
        dark: '#01579b',
        contrastText: '#ffffff',
      },
      neutral: {
        main: COLORS.GREY_500,
        light: COLORS.GREY_300,
        dark: COLORS.GREY_700,
        contrastText: '#ffffff',
      },
      background: {
        default: isLight ? COLORS.GREY_50 : COLORS.GREY_900,
        paper: isLight ? '#ffffff' : COLORS.GREY_800,
      },
      text: {
        primary: isLight ? COLORS.GREY_900 : '#ffffff',
        secondary: isLight ? COLORS.GREY_600 : COLORS.GREY_400,
      },
    },
    typography: {
      fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
      h1: {
        fontSize: '2.5rem',
        fontWeight: 700,
        lineHeight: 1.2,
      },
      h2: {
        fontSize: '2rem',
        fontWeight: 600,
        lineHeight: 1.3,
      },
      h3: {
        fontSize: '1.75rem',
        fontWeight: 600,
        lineHeight: 1.3,
      },
      h4: {
        fontSize: '1.5rem',
        fontWeight: 600,
        lineHeight: 1.4,
      },
      h5: {
        fontSize: '1.25rem',
        fontWeight: 600,
        lineHeight: 1.4,
      },
      h6: {
        fontSize: '1rem',
        fontWeight: 600,
        lineHeight: 1.4,
      },
      body1: {
        fontSize: '1rem',
        lineHeight: 1.5,
      },
      body2: {
        fontSize: '0.875rem',
        lineHeight: 1.5,
      },
      button: {
        textTransform: 'none',
        fontWeight: 600,
      },
      caption: {
        fontSize: '0.75rem',
        lineHeight: 1.4,
      },
      overline: {
        fontSize: '0.75rem',
        fontWeight: 600,
        textTransform: 'uppercase',
        letterSpacing: '0.1em',
      },
    },
    shape: {
      borderRadius: 8,
    },
    spacing: 8,
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            padding: '8px 16px',
            minHeight: 40,
          },
          contained: {
            boxShadow: 'none',
            '&:hover': {
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
            },
          },
          outlined: {
            borderWidth: 2,
            '&:hover': {
              borderWidth: 2,
            },
          },
        },
        variants: [
          {
            props: { variant: 'ghost' },
            style: {
              backgroundColor: 'transparent',
              color: COLORS.PRIMARY_MAIN,
              '&:hover': {
                backgroundColor: 'rgba(25, 118, 210, 0.04)',
              },
            },
          },
        ],
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            boxShadow: isLight
              ? '0 2px 8px rgba(0, 0, 0, 0.1)'
              : '0 2px 8px rgba(0, 0, 0, 0.3)',
            '&:hover': {
              boxShadow: isLight
                ? '0 4px 16px rgba(0, 0, 0, 0.15)'
                : '0 4px 16px rgba(0, 0, 0, 0.4)',
            },
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            borderRadius: 12,
          },
        },
      },
      MuiTextField: {
        styleOverrides: {
          root: {
            '& .MuiOutlinedInput-root': {
              borderRadius: 8,
            },
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: 16,
            fontWeight: 600,
          },
        },
      },
      MuiBadge: {
        styleOverrides: {
          badge: {
            borderRadius: 10,
            minWidth: 20,
            height: 20,
            fontSize: '0.75rem',
            fontWeight: 600,
          },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            boxShadow: isLight
              ? '0 1px 4px rgba(0, 0, 0, 0.1)'
              : '0 1px 4px rgba(0, 0, 0, 0.3)',
          },
        },
      },
      MuiDrawer: {
        styleOverrides: {
          paper: {
            borderRight: 'none',
            boxShadow: isLight
              ? '2px 0 8px rgba(0, 0, 0, 0.1)'
              : '2px 0 8px rgba(0, 0, 0, 0.3)',
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          root: {
            borderBottom: isLight
              ? `1px solid ${COLORS.GREY_200}`
              : `1px solid ${COLORS.GREY_700}`,
          },
        },
      },
      MuiTableHead: {
        styleOverrides: {
          root: {
            '& .MuiTableCell-root': {
              fontWeight: 600,
              backgroundColor: isLight ? COLORS.GREY_50 : COLORS.GREY_800,
            },
          },
        },
      },
    },
  });
}; 