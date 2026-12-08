import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AdminLayout } from '../layouts/AdminLayout'
import { SelfServiceLayout } from '../layouts/SelfServiceLayout'
import { DashboardPage } from '../modules/dashboard/DashboardPage'
import { EmployeesPage } from '../modules/employees/EmployeesPage'
import { AccommodationPage } from '../modules/rooms/AccommodationPage'
import { AssignmentsPage } from '../modules/assignments/AssignmentsPage'
import { CheckinsPage } from '../modules/checkins/CheckinsPage'
import { TransfersPage } from '../modules/transfers/TransfersPage'
import { ActivityLogsPage } from '../modules/activity-logs/ActivityLogsPage'
import { SettingsPage } from '../modules/settings/SettingsPage'
import { SelfServicePage } from '../modules/self-service/SelfServicePage'

export const router=createBrowserRouter([
 {path:'/',element:<Navigate replace to="/admin/dashboard"/>},
 {path:'/admin',element:<AdminLayout/>,children:[
  {index:true,element:<Navigate replace to="dashboard"/>},
  {path:'dashboard',element:<DashboardPage/>},
  {path:'employees',element:<EmployeesPage/>},
  {path:'accommodation',element:<AccommodationPage/>},
  {path:'assignments',element:<AssignmentsPage/>},
  {path:'checkins',element:<CheckinsPage/>},
  {path:'transfers',element:<TransfersPage/>},
  {path:'logs',element:<ActivityLogsPage/>},
  {path:'settings',element:<SettingsPage/>},
 ]},
 {path:'/self-service',element:<SelfServiceLayout/>,children:[
  {index:true,element:<SelfServicePage/>},
  {path:'check-in/:token',element:<SelfServicePage/>},
 ]},
 {path:'*',element:<Navigate replace to="/admin/dashboard"/>},
])
