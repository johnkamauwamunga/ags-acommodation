import type { PropsWithChildren } from 'react'
import { ThemeProvider, CssBaseline } from '@mui/material'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { SnackbarProvider } from 'notistack'
import { theme } from '../theme/theme'

const queryClient = new QueryClient({defaultOptions:{queries:{staleTime:1000}}})
export function Providers({children}:PropsWithChildren) {
  return <ThemeProvider theme={theme}><CssBaseline/><QueryClientProvider client={queryClient}><SnackbarProvider maxSnack={3}>{children}</SnackbarProvider></QueryClientProvider></ThemeProvider>
}
