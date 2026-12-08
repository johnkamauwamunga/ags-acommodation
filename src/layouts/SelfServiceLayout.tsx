import { Outlet } from 'react-router-dom'
import { Box, Container } from '@mui/material'
export function SelfServiceLayout(){return <Box sx={{minHeight:'100vh',bgcolor:'#f2f5f8',display:'flex',alignItems:'flex-start',justifyContent:'center'}}><Container maxWidth="sm" disableGutters sx={{minHeight:'100vh',bgcolor:'#fff'}}><Outlet/></Container></Box>}
