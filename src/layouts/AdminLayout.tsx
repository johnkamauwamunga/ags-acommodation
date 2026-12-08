import { useState } from 'react'
import { Outlet, NavLink } from 'react-router-dom'
import { AppBar, Avatar, Box, Divider, Drawer, IconButton, List, ListItemButton, ListItemIcon, ListItemText, Toolbar, Typography, useMediaQuery, useTheme as useMuiTheme } from '@mui/material'
import { Menu, LayoutDashboard, Users, Building2, DoorOpen, ClipboardCheck, ArrowRightLeft, ScrollText, Settings, ChevronLeft, Search, Bell } from 'lucide-react'

const nav=[['Dashboard','dashboard',LayoutDashboard],['Employees','employees',Users],['Accommodation','accommodation',Building2],['Room Assignments','assignments',DoorOpen],['Check-in Management','checkins',ClipboardCheck],['Transfer Requests','transfers',ArrowRightLeft],['Activity Logs','logs',ScrollText],['Settings','settings',Settings]] as const

export function AdminLayout(){
  const [open,setOpen]=useState(true)
  const mui=useMuiTheme(); const mobile=useMediaQuery(mui.breakpoints.down('md'))
  const width=mobile?250:open?248:72
  const drawer=<Box sx={{height:'100%',display:'flex',flexDirection:'column',bgcolor:'#fff'}}>
    <Toolbar sx={{px:mobile?2:open?2:1.5,minHeight:'72px!important',borderBottom:'1px solid #edf0f3'}}>
      <Box sx={{width:34,height:34,borderRadius:1.5,bgcolor:'primary.main',color:'#fff',display:'grid',placeItems:'center',fontWeight:800}}>A</Box>
      {(open||mobile)&&<Box sx={{ml:1.5}}><Typography sx={{fontWeight:800}} color="primary">AGFS</Typography><Typography variant="caption" color="text.secondary">Accommodation</Typography></Box>}
      {!mobile&&open&&<IconButton sx={{ml:'auto'}} onClick={()=>setOpen(false)}><ChevronLeft size={18}/></IconButton>}
    </Toolbar>
    <List sx={{px:1.2,py:2}}>
      {nav.map(([label,path,Icon])=><ListItemButton key={path} component={NavLink} to={`/admin/${path}`} title={!open&&!mobile?label:undefined} sx={{mb:.5,borderRadius:1,minHeight:44,'&.active':{bgcolor:'primary.light',color:'primary.main','& .MuiListItemIcon-root':{color:'primary.main'}}}}>
        <ListItemIcon sx={{minWidth:open||mobile?40:32,color:'#718096'}}><Icon size={19}/></ListItemIcon>
        {(open||mobile)&&<ListItemText primary={label} primaryTypographyProps={{fontSize:14,fontWeight:650}}/>}
      </ListItemButton>)}
    </List>
    <Box sx={{mt:'auto',p:2,borderTop:'1px solid #edf0f3'}}><Box sx={{display:'flex',alignItems:'center',gap:1}}><Avatar sx={{width:34,height:34,bgcolor:'#dce9f5',color:'primary.main'}}>MS</Avatar>{(open||mobile)&&<Box><Typography variant="body2" sx={{fontWeight:700}}>Mariam Saleh</Typography><Typography variant="caption" color="text.secondary">Accommodation Manager</Typography></Box>}</Box></Box>
  </Box>
  return <Box sx={{minHeight:'100vh',bgcolor:'background.default'}}>
    {mobile?<Drawer open={open} onClose={()=>setOpen(false)} sx={{'& .MuiDrawer-paper':{width:250}}} ModalProps={{keepMounted:true}}>{drawer}</Drawer>:<Drawer variant="permanent" open sx={{width,'& .MuiDrawer-paper':{width,transition:'width .2s',overflowX:'hidden',borderRight:'1px solid #e5eaf0'}}}>{drawer}</Drawer>}
    <Box sx={{ml:{md:open?'248px':'72px'},transition:'margin .2s'}}>
      <AppBar position="sticky" elevation={0} sx={{bgcolor:'#fff',color:'text.primary',borderBottom:'1px solid #e5eaf0'}}>
        <Toolbar sx={{minHeight:'72px!important'}}>
          {mobile&&<IconButton onClick={()=>setOpen(true)}><Menu size={20}/></IconButton>}
          <Typography variant="h6" sx={{display:{xs:'none',sm:'block'}}}>Accommodation Management</Typography>
          <Box sx={{ml:'auto',display:'flex',alignItems:'center',gap:1}}>
            <IconButton><Search size={19}/></IconButton><IconButton><Bell size={19}/></IconButton><Divider orientation="vertical" flexItem sx={{mx:1}}/><Avatar sx={{width:36,height:36,bgcolor:'#dce9f5',color:'primary.main'}}>MS</Avatar>
          </Box>
        </Toolbar>
      </AppBar>
      <Box component="main" sx={{p:{xs:2,md:3},minHeight:'calc(100vh - 72px)'}}><Outlet/></Box>
    </Box>
  </Box>
}
