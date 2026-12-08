import { createTheme } from '@mui/material/styles'

export const theme = createTheme({
  palette: {
    primary: { main:'#153a63', dark:'#0e2a48', light:'#eaf1f8' },
    secondary:{main:'#3676ad'},
    success:{main:'#23856d'},
    warning:{main:'#b7791f'},
    error:{main:'#c43d4d'},
    background:{default:'#f3f5f7',paper:'#ffffff'},
  },
  shape:{borderRadius:6},
  typography:{fontFamily:'Inter, "Segoe UI", Arial, sans-serif',h4:{fontWeight:700},h5:{fontWeight:700},h6:{fontWeight:700}},
  components:{
    MuiButton:{defaultProps:{disableElevation:true},styleOverrides:{root:{textTransform:'none',fontWeight:600}}},
    MuiCard:{styleOverrides:{root:{border:'1px solid #e3e8ed',boxShadow:'0 1px 3px rgba(20,52,84,.04)'}}},
    MuiTableHead:{styleOverrides:{root:{background:'#f7f9fb'}}},
  },
})
