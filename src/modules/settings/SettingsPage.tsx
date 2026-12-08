import { useState } from 'react'
import { Box, Button, Card, CardContent, Divider, Switch, Typography } from '@mui/material'
import { useSnackbar } from 'notistack'
import { mockService } from '../../services/mockService'

export function SettingsPage(){
 const [notifications,setNotifications]=useState(true);const [audit,setAudit]=useState(true);const {enqueueSnackbar}=useSnackbar()
 const reset=()=>{if(!window.confirm('Reset all mock accommodation data to the original demonstration dataset?'))return;mockService.reset();enqueueSnackbar('Mock data reset to default seed',{variant:'success'});window.location.reload()}
 return <Box><Typography variant="h5" sx={{mb:2.5}}>Settings</Typography><Card><CardContent><Typography variant="h6">System preferences</Typography><Divider sx={{my:2}}/><Box sx={{display:'flex',justifyContent:'space-between',alignItems:'center',py:1}}><Box><Typography fontWeight={700}>Activity notifications</Typography><Typography variant="body2" color="text.secondary">Show notifications for successful and rejected operations</Typography></Box><Switch checked={notifications} onChange={e=>setNotifications(e.target.checked)}/></Box><Divider/><Box sx={{display:'flex',justifyContent:'space-between',alignItems:'center',py:1}}><Box><Typography fontWeight={700}>Append-only audit trail</Typography><Typography variant="body2" color="text.secondary">Retain all administrative and resident activity</Typography></Box><Switch checked={audit} onChange={e=>setAudit(e.target.checked)}/></Box></CardContent></Card><Card sx={{mt:2,borderColor:'error.light'}}><CardContent><Typography variant="h6" color="error.main">Prototype data</Typography><Typography variant="body2" color="text.secondary" sx={{mt:.5}}>Restore all employees, rooms, assignments and logs to the original demonstration dataset.</Typography><Button variant="outlined" color="error" sx={{mt:2}} onClick={reset}>Reset mock data</Button></CardContent></Card></Box>
}
