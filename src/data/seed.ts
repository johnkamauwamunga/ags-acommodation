import type { StoreData, Employee, Camp, Building, Room, Assignment, ActivityLog } from '../types'

const camps: Camp[] = [
  { id: 'camp-1', name: 'Al Quoz Camp', code: 'AQC', location: 'Al Quoz Industrial Area', active: true },
  { id: 'camp-2', name: 'Jebel Ali Camp', code: 'JAC', location: 'Jebel Ali', active: true },
  { id: 'camp-3', name: 'Sonapur Camp', code: 'SOC', location: 'Sonapur', active: true },
]
const buildings: Building[] = [
  { id: 'b-1', campId: 'camp-1', name: 'Building A', code: 'A', active: true },
  { id: 'b-2', campId: 'camp-1', name: 'Building B', code: 'B', active: true },
  { id: 'b-3', campId: 'camp-2', name: 'Building C', code: 'C', active: true },
  { id: 'b-4', campId: 'camp-2', name: 'Building D', code: 'D', active: true },
  { id: 'b-5', campId: 'camp-3', name: 'Building E', code: 'E', active: true },
]

const firstNames = ['Mohammed','Ahmed','Abdul','Ravi','Joseph','Hassan','Daniel','Vijay','Omar','Samuel','Ali','Peter','Suresh','Khalid','Marcus','Anil','Rashid','Thomas','Pradeep','Salim','George','Nasser','Rajesh','Yousef','David','Farhan','James','Ibrahim','Vinod','Adam']
const lastNames = ['Khan','Nair','Santos','Thomas','Ali','D Souza','Patel','Joseph','Hassan','Fernandez','Menon','George','Kumar','Ahmed','Costa','Rao','Sheikh','Mathew','Paul','Rahman','Singh','Moses','Williams','Qureshi','Babu','Das','Anthony','Latif','Varghese','John']
const categories: Employee['category'][] = ['Drivers','Technicians','General Staff','Supervisors','Other Staff']
const departments = ['Operations','Maintenance','Logistics','Safety','Administration','Facilities']

const employees: Employee[] = firstNames.map((firstName, i) => ({
  id: `emp-${i + 1}`,
  employeeNumber: `AG${String(1001 + i).padStart(4, '0')}`,
  firstName,
  lastName: lastNames[i],
  email: `${firstName}.${lastNames[i]}`.toLowerCase().replace(' ', '') + '@agfs.ae',
  phone: `+971 50 ${String(1000000 + i * 137).slice(-7)}`,
  department: departments[i % departments.length],
  category: i % 11 === 0 ? 'Supervisors' : categories[i % categories.length],
  designation: i % 11 === 0 ? 'Supervisor' : i % 5 === 0 ? 'Senior Technician' : i % 3 === 0 ? 'Driver' : 'Accommodation Staff',
  employmentStatus: i === 27 ? 'ON_LEAVE' : i === 29 ? 'INACTIVE' : 'ACTIVE',
  active: i !== 29,
}))

const roomSpecs = [
  ['A-101',1,'GENERAL',4,'ACTIVE'],['A-102',1,'GENERAL',4,'ACTIVE'],['A-103',1,'CATEGORY',2,'ACTIVE'],['A-104',1,'INDIVIDUAL',2,'ACTIVE'],
  ['A-201',2,'CATEGORY_AND_INDIVIDUAL',4,'ACTIVE'],['A-202',2,'GENERAL',4,'ACTIVE'],['B-210',2,'GENERAL',4,'ACTIVE'],['B-211',2,'CATEGORY',3,'ACTIVE'],
  ['C-301',3,'GENERAL',6,'ACTIVE'],['C-302',3,'GENERAL',6,'ACTIVE'],['C-303',3,'INDIVIDUAL',2,'ACTIVE'],['C-304',3,'CATEGORY',4,'MAINTENANCE'],
  ['D-401',4,'CATEGORY_AND_INDIVIDUAL',4,'ACTIVE'],['D-402',4,'GENERAL',4,'ACTIVE'],['D-403',4,'GENERAL',4,'ACTIVE'],['D-404',4,'GENERAL',4,'INACTIVE'],
  ['E-501',5,'GENERAL',4,'ACTIVE'],['E-502',5,'CATEGORY',4,'ACTIVE'],['E-503',5,'INDIVIDUAL',2,'ACTIVE'],['E-504',5,'GENERAL',6,'ACTIVE'],
]
const rooms: Room[] = roomSpecs.map((r, i) => {
  const allocation = r[2] as Room['allocationType']
  const status = r[4] as Room['status']
  return {
    id: `room-${i + 1}`,
    token: `ROOM-${btoa(`room-${i + 1}`).replace(/=/g,'').slice(0,8).toUpperCase()}`,
    roomNumber: r[0] as string,
    campId: i < 8 ? 'camp-1' : i < 16 ? 'camp-2' : 'camp-3',
    buildingId: i < 4 ? 'b-1' : i < 8 ? 'b-2' : i < 12 ? 'b-3' : i < 16 ? 'b-4' : 'b-5',
    capacity: r[3] as number,
    allocationType: allocation,
    permittedCategories: allocation === 'GENERAL' ? [] : allocation === 'CATEGORY' || allocation === 'CATEGORY_AND_INDIVIDUAL' ? (i % 2 ? ['Technicians'] : ['Drivers','Supervisors']) : [],
    authorisedEmployeeIds: allocation === 'INDIVIDUAL' ? [`emp-${i - 7}`] : allocation === 'CATEGORY_AND_INDIVIDUAL' ? [`emp-${i + 1}`] : [],
    status,
    adminCheckIn: true,
    selfCheckIn: allocation === 'GENERAL' && status === 'ACTIVE',
  }
})

const assignments: Assignment[] = []
let assignmentIndex = 1
rooms.forEach((room, roomIndex) => {
  if (room.status !== 'ACTIVE') return
  const occupied = roomIndex % 5 === 0 ? room.capacity : roomIndex % 4 === 0 ? 0 : Math.min(room.capacity, 1 + (roomIndex % 3))
  for (let i = 0; i < occupied; i++) {
    const employeeIndex = (roomIndex * 2 + i) % employees.length
    if (!assignments.find(a => a.employeeId === employees[employeeIndex].id && a.status === 'ACTIVE')) {
      assignments.push({
        id: `assign-${assignmentIndex++}`,
        employeeId: employees[employeeIndex].id,
        roomId: room.id,
        assignmentDate: new Date(Date.now() - (roomIndex + i + 2) * 86400000).toISOString(),
        assignedBy: 'Accommodation Office',
        status: 'ACTIVE',
      })
    }
  }
})

const logs: ActivityLog[] = [
  { id:'log-1', eventType:'CHECK_IN', employeeId:'emp-1', roomId:'room-1', description:'Employee checked in successfully', dateTime:new Date(Date.now()-35*60000).toISOString(), initiatedBy:'Accommodation Office', outcome:'SUCCESS' },
  { id:'log-2', eventType:'TRANSFER_APPROVED', employeeId:'emp-4', roomId:'room-7', description:'Transfer request approved', dateTime:new Date(Date.now()-2*3600000).toISOString(), initiatedBy:'Mariam Saleh', outcome:'SUCCESS' },
  { id:'log-3', eventType:'CHECK_IN_REJECTED', employeeId:'emp-12', roomId:'room-11', description:'Check-in rejected: employee not authorised', dateTime:new Date(Date.now()-5*3600000).toISOString(), initiatedBy:'Employee Portal', outcome:'FAILED' },
  { id:'log-4', eventType:'ROOM_UPDATED', roomId:'room-9', description:'Room capacity updated to 6', dateTime:new Date(Date.now()-26*3600000).toISOString(), initiatedBy:'Mariam Saleh', outcome:'SUCCESS' },
]

export const seedData: StoreData = { employees, camps, buildings, rooms, assignments, transfers:[
  { id:'transfer-1', employeeId:'emp-2', fromRoomId:'room-2', toRoomId:'room-9', requestDate:new Date(Date.now()-7200000).toISOString(), reason:'Closer to current work area', status:'PENDING' },
  { id:'transfer-2', employeeId:'emp-5', fromRoomId:'room-5', toRoomId:'room-15', requestDate:new Date(Date.now()-86400000).toISOString(), reason:'Room change requested', status:'APPROVED', reviewedBy:'Mariam Saleh' },
], logs }
