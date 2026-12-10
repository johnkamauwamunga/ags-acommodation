import { seedData } from '../data/seed'
import type { StoreData, Employee, Room, Assignment, TransferRequest, ActivityLog, Camp, Building } from '../types'

const KEY = 'agfs-accommodation-store-v1'
const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value))

function load(): StoreData {
  const raw = localStorage.getItem(KEY)
  if (!raw) return persistSeed()
  try {
    const parsed = JSON.parse(raw) as Partial<StoreData>
    if (!parsed.employees || !parsed.camps || !parsed.buildings || !parsed.rooms || !parsed.assignments || !parsed.transfers || !parsed.logs) {
      return persistSeed()
    }
    return parsed as StoreData
  } catch {
    return persistSeed()
  }
}
function persistSeed(): StoreData {
  const seed = clone(seedData)
  localStorage.setItem(KEY, JSON.stringify(seed))
  return seed
}
function save(data: StoreData) { localStorage.setItem(KEY, JSON.stringify(data)) }
function data() { return load() }
const uid = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
function log(store: StoreData, eventType: string, description: string, outcome: ActivityLog['outcome'], employeeId?: string, roomId?: string) {
  store.logs.unshift({ id: uid('log'), eventType, description, outcome, employeeId, roomId, dateTime: new Date().toISOString(), initiatedBy: 'Accommodation Office' })
}

export const mockService = {
  getEmployees: () => data().employees,
  getCamps: () => data().camps,
  getBuildings: () => data().buildings,
  getRooms: () => data().rooms,
  getAssignments: () => data().assignments,
  getTransfers: () => data().transfers,
  getLogs: () => data().logs,
  getOccupancy: (roomId: string) => data().assignments.filter(a => a.roomId === roomId && a.status === 'ACTIVE').length,
  createEmployee: (input: Omit<Employee,'id'>) => {
    const store = data()
    if (store.employees.some(e => e.employeeNumber.toLowerCase() === input.employeeNumber.toLowerCase())) throw new Error('Employee number already exists')
    const employee = { ...input, id: uid('emp') }
    store.employees.push(employee)
    log(store,'EMPLOYEE_CREATED',`Registered employee ${employee.firstName} ${employee.lastName}`, 'SUCCESS', employee.id)
    save(store); return employee
  },
  updateEmployee: (id: string, input: Partial<Employee>) => {
    const store = data(); const index = store.employees.findIndex(e => e.id === id)
    if (index < 0) throw new Error('Employee not found')
    store.employees[index] = { ...store.employees[index], ...input }
    log(store,'EMPLOYEE_UPDATED',`Updated employee ${store.employees[index].employeeNumber}`, 'SUCCESS', id)
    save(store); return store.employees[index]
  },
  deleteEmployee: (id: string) => {
    const store = data()
    const employee = store.employees.find(e => e.id === id)
    if (!employee) throw new Error('Employee not found')
    employee.active = false
    employee.employmentStatus = 'INACTIVE'
    log(store,'EMPLOYEE_DEACTIVATED','Employee deactivated; historical records retained','SUCCESS',id)
    save(store)
  },
  createRoom: (input: Omit<Room,'id'|'token'>) => {
    const store = data()
    if (!input.roomNumber.trim()) throw new Error('Room number is required')
    if (!Number.isInteger(input.capacity) || input.capacity <= 0) throw new Error('Capacity must be a positive whole number')
    const camp = store.camps.find(c => c.id === input.campId)
    const building = store.buildings.find(b => b.id === input.buildingId)
    if (!camp) throw new Error('Camp not found')
    if (!camp.active) throw new Error('An inactive camp cannot receive new rooms')
    if (!building) throw new Error('Building not found')
    if (building.campId !== input.campId) throw new Error('Building must belong to the selected camp')
    if (!building.active) throw new Error('An inactive building cannot receive new rooms')
    if (input.status === 'ACTIVE' && (!camp.active || !building.active)) throw new Error('Active rooms require active camp and building records')
    if (store.rooms.some(r => r.roomNumber === input.roomNumber && r.buildingId === input.buildingId)) throw new Error('Room number must be unique within the building')
    const room = { ...input, id: uid('room'), token: `ROOM-${uid('T').replace(/[^A-Z0-9]/gi,'').slice(-8).toUpperCase()}` }
    store.rooms.push(room)
    log(store,'ROOM_CREATED',`Created room ${room.roomNumber}`,'SUCCESS',undefined,room.id)
    save(store); return room
  },
  updateRoom: (id: string, input: Partial<Room>) => {
    const store = data(); const index = store.rooms.findIndex(r => r.id === id)
    if (index < 0) throw new Error('Room not found')
    if (input.roomNumber !== undefined && !input.roomNumber.trim()) throw new Error('Room number is required')
    if (input.capacity !== undefined && (!Number.isInteger(input.capacity) || input.capacity <= 0)) throw new Error('Capacity must be a positive whole number')
    const nextRoomNumber = input.roomNumber ?? store.rooms[index].roomNumber
    const nextBuildingId = input.buildingId ?? store.rooms[index].buildingId
    const nextCampId = input.campId ?? store.rooms[index].campId
    const camp = store.camps.find(c => c.id === nextCampId)
    const building = store.buildings.find(b => b.id === nextBuildingId)
    if (!camp) throw new Error('Camp not found')
    if (!building) throw new Error('Building not found')
    if (building.campId !== nextCampId) throw new Error('Building must belong to the selected camp')
    if ((input.status ?? store.rooms[index].status) === 'ACTIVE' && (!camp.active || !building.active)) throw new Error('Inactive camps and buildings cannot have active rooms')
    if (store.rooms.some(r => r.id !== id && r.roomNumber === nextRoomNumber && r.buildingId === nextBuildingId)) throw new Error('Room number must be unique within the building')
    const occupants = store.assignments.filter(a => a.roomId === id && a.status === 'ACTIVE').length
    if (input.capacity !== undefined && input.capacity < occupants) throw new Error(`Capacity cannot be lower than current occupancy (${occupants})`)
    store.rooms[index] = { ...store.rooms[index], ...input }
    log(store,'ROOM_UPDATED',`Updated room ${store.rooms[index].roomNumber}`,'SUCCESS',undefined,id)
    save(store); return store.rooms[index]
  },
  deleteRoom: (id: string) => {
    const store = data()
    if (store.assignments.some(a => a.roomId === id)) throw new Error('Rooms with assignment history must be retained; deactivate the room instead')
    store.rooms = store.rooms.filter(r => r.id !== id)
    log(store,'ROOM_DELETED','Room deleted','SUCCESS',undefined,id)
    save(store)
  },
  createCamp: (camp: Omit<Camp,'id'>) => {
    const store=data()
    if (!camp.name.trim()) throw new Error('Camp name is required')
    if (!camp.code.trim()) throw new Error('Camp code is required')
    if (store.camps.some(c => c.code.toLowerCase() === camp.code.trim().toLowerCase())) throw new Error('Camp code must be unique')
    const item={...camp,name:camp.name.trim(),code:camp.code.trim(),id:uid('camp')}
    store.camps.push(item); log(store,'CAMP_CREATED',`Created camp ${item.name}`,'SUCCESS'); save(store); return item
  },
  updateCamp: (id: string, input: Partial<Camp>) => {
    const store=data(); const index=store.camps.findIndex(c=>c.id===id)
    if(index<0) throw new Error('Camp not found')
    if(input.name!==undefined&&!input.name.trim()) throw new Error('Camp name is required')
    if(input.code!==undefined&&!input.code.trim()) throw new Error('Camp code is required')
    if(input.code!==undefined&&store.camps.some(c=>c.id!==id&&c.code.toLowerCase()===input.code?.trim().toLowerCase())) throw new Error('Camp code must be unique')
    store.camps[index]={...store.camps[index],...input}
    log(store,'CAMP_UPDATED',`Updated camp ${store.camps[index].name}`,'SUCCESS')
    save(store); return store.camps[index]
  },
  createBuilding: (building: Omit<Building,'id'>) => {
    const store=data()
    if (!building.name.trim()) throw new Error('Building name is required')
    if (!building.code.trim()) throw new Error('Building code is required')
    const camp=store.camps.find(c=>c.id===building.campId)
    if (!camp) throw new Error('Camp not found')
    if (!camp.active) throw new Error('An inactive camp cannot receive new buildings')
    if (store.buildings.some(b=>b.campId===building.campId&&b.code.toLowerCase()===building.code.trim().toLowerCase())) throw new Error('Building code must be unique within the camp')
    const item={...building,name:building.name.trim(),code:building.code.trim(),id:uid('building')}
    store.buildings.push(item); log(store,'BUILDING_CREATED',`Created building ${item.name}`,'SUCCESS'); save(store); return item
  },
  updateBuilding: (id: string, input: Partial<Building>) => {
    const store=data(); const index=store.buildings.findIndex(b=>b.id===id)
    if(index<0) throw new Error('Building not found')
    if(input.name!==undefined&&!input.name.trim()) throw new Error('Building name is required')
    if(input.code!==undefined&&!input.code.trim()) throw new Error('Building code is required')
    const nextCampId=input.campId??store.buildings[index].campId
    const camp=store.camps.find(c=>c.id===nextCampId)
    if(!camp) throw new Error('Camp not found')
    if(!camp.active) throw new Error('An inactive camp cannot receive buildings')
    const nextCode=input.code?.trim()??store.buildings[index].code
    if(store.buildings.some(b=>b.id!==id&&b.campId===nextCampId&&b.code.toLowerCase()===nextCode.toLowerCase())) throw new Error('Building code must be unique within the camp')
    store.buildings[index]={...store.buildings[index],...input}
    log(store,'BUILDING_UPDATED',`Updated building ${store.buildings[index].name}`,'SUCCESS')
    save(store); return store.buildings[index]
  },
  getRoomEligibility: (employeeId: string, roomId: string, method: 'ADMIN'|'SELF') => {
    const store=data(); const employee=store.employees.find(e=>e.id===employeeId); const room=store.rooms.find(r=>r.id===roomId)
    if (!employee) return { eligible:false, reason:'Employee not found.' }
    if (!employee.active || employee.employmentStatus !== 'ACTIVE') return { eligible:false, reason:'Your employee status does not permit accommodation check-in.' }
    if (!room) return { eligible:false, reason:'Room not found.' }
    const camp=store.camps.find(c=>c.id===room.campId)
    const building=store.buildings.find(b=>b.id===room.buildingId)
    if (!camp?.active) return { eligible:false, reason:'This room belongs to an inactive camp.' }
    if (!building?.active) return { eligible:false, reason:'This room belongs to an inactive building.' }
    if (building.campId !== camp.id) return { eligible:false, reason:'This room has an invalid camp and building relationship.' }
    if (room.status === 'INACTIVE') return { eligible:false, reason:'This room is inactive.' }
    if (room.status === 'MAINTENANCE') return { eligible:false, reason:'This room is under maintenance.' }
    if (method==='ADMIN' && !room.adminCheckIn) return { eligible:false, reason:'Admin check-in is disabled for this room.' }
    if (method==='SELF' && !room.selfCheckIn) return { eligible:false, reason:'Self-service check-in is disabled for this room.' }
    const occupied=store.assignments.filter(a=>a.roomId===roomId&&a.status==='ACTIVE').length
    if (occupied>=room.capacity) return { eligible:false, reason:'This room is fully occupied.' }
    if (store.assignments.some(a=>a.employeeId===employeeId&&a.status==='ACTIVE')) return { eligible:false, reason:'You are already assigned to another room. Please contact accommodation management.' }
    if (room.allocationType==='CATEGORY') {
      if (!room.permittedCategories.includes(employee.category)) return {eligible:false,reason:'This room is reserved for a different employee category.'}
    } else if (room.allocationType==='INDIVIDUAL') {
      if (!room.authorisedEmployeeIds.includes(employeeId)) return {eligible:false,reason:'You are not authorised to occupy this room.'}
    } else if (room.allocationType==='CATEGORY_AND_INDIVIDUAL') {
      if (!room.permittedCategories.includes(employee.category)&&!room.authorisedEmployeeIds.includes(employeeId)) return {eligible:false,reason:'You are not authorised to occupy this room.'}
    }
    return { eligible:true, reason:'Room available' }
  },
  processCheckIn: (employeeId: string, roomId: string, method:'ADMIN'|'SELF'='ADMIN') => {
    const store=data(); const eligibility=mockService.getRoomEligibility(employeeId,roomId,method)
    if (!eligibility.eligible) { log(store,'CHECK_IN_REJECTED',eligibility.reason,'FAILED',employeeId,roomId); save(store); throw new Error(eligibility.reason) }
    const assignment:Assignment={id:uid('assign'),employeeId,roomId,assignmentDate:new Date().toISOString(),assignedBy:method==='SELF'?'Resident Portal':'Accommodation Office',status:'ACTIVE'}
    store.assignments.push(assignment)
    log(store,'CHECK_IN','Employee checked in successfully','SUCCESS',employeeId,roomId)
    save(store); return assignment
  },
  releaseAssignment: (assignmentId: string) => { const store=data(); const assignment=store.assignments.find(a=>a.id===assignmentId); if(!assignment) throw new Error('Assignment not found'); if(assignment.status!== 'ACTIVE') throw new Error('This assignment is already closed'); assignment.status='RELEASED'; assignment.releasedDate=new Date().toISOString(); log(store,'ROOM_RELEASED','Employee released from room','SUCCESS',assignment.employeeId,assignment.roomId); save(store) },
  createTransfer: (employeeId:string,toRoomId:string,reason:string) => {
    const store=data(); const active=store.assignments.find(a=>a.employeeId===employeeId&&a.status==='ACTIVE'); if(!active) throw new Error('Employee has no active assignment')
    if (!reason.trim()) throw new Error('A transfer reason is required')
    if (store.transfers.some(t => t.employeeId === employeeId && t.status === 'PENDING')) throw new Error('This employee already has a pending transfer')
    if(active.roomId===toRoomId) throw new Error('Destination room must be different from the current room')
    const destination=store.rooms.find(r=>r.id===toRoomId)
    if(!destination) throw new Error('Destination room not found')
    const eligibility=mockService.getTransferEligibility(employeeId,toRoomId)
    if (!eligibility.eligible) throw new Error(eligibility.reason)
    const transfer:TransferRequest={id:uid('transfer'),employeeId,fromRoomId:active.roomId,toRoomId,requestDate:new Date().toISOString(),reason,status:'PENDING'}; store.transfers.push(transfer); log(store,'TRANSFER_REQUESTED','Room transfer request created','PENDING',employeeId,toRoomId); save(store); return transfer
  },
  getTransferEligibility: (employeeId:string,roomId:string) => {
    const store=data(); const employee=store.employees.find(e=>e.id===employeeId); const room=store.rooms.find(r=>r.id===roomId)
    if(!employee) return {eligible:false,reason:'Employee not found.'}
    if(!employee.active||employee.employmentStatus!=='ACTIVE') return {eligible:false,reason:'Your employee status does not permit accommodation check-in.'}
    if(!room) return {eligible:false,reason:'Room not found.'}
    const camp=store.camps.find(c=>c.id===room.campId)
    const building=store.buildings.find(b=>b.id===room.buildingId)
    if(!camp?.active) return {eligible:false,reason:'Destination camp is inactive.'}
    if(!building?.active) return {eligible:false,reason:'Destination building is inactive.'}
    if(building.campId!==camp.id) return {eligible:false,reason:'Destination has an invalid camp and building relationship.'}
    if(room.status==='INACTIVE') return {eligible:false,reason:'This room is inactive.'}
    if(room.status==='MAINTENANCE') return {eligible:false,reason:'This room is under maintenance.'}
    if(!room.adminCheckIn) return {eligible:false,reason:'Admin check-in is disabled for this room.'}
    const occupied=store.assignments.filter(a=>a.roomId===roomId&&a.status==='ACTIVE').length
    if(occupied>=room.capacity) return {eligible:false,reason:'This room is fully occupied.'}
    if(room.allocationType==='CATEGORY'&&!room.permittedCategories.includes(employee.category)) return {eligible:false,reason:'This room is reserved for a different employee category.'}
    if(room.allocationType==='INDIVIDUAL'&&!room.authorisedEmployeeIds.includes(employeeId)) return {eligible:false,reason:'You are not authorised to occupy this room.'}
    if(room.allocationType==='CATEGORY_AND_INDIVIDUAL'&&!room.permittedCategories.includes(employee.category)&&!room.authorisedEmployeeIds.includes(employeeId)) return {eligible:false,reason:'You are not authorised to occupy this room.'}
    return {eligible:true,reason:'Room available'}
  },
  approveTransfer: (id:string) => {
    const store=data(); const transfer=store.transfers.find(t=>t.id===id)
    if(!transfer) throw new Error('Transfer not found')
    if(transfer.status!=='PENDING') throw new Error(transfer.status==='COMPLETED'?'This transfer has already been completed':transfer.status==='APPROVED'?'This transfer is already approved':'A rejected transfer cannot be approved')
    if(transfer.fromRoomId===transfer.toRoomId) throw new Error('Destination room must be different from the current room')
    const eligibility=mockService.getTransferEligibility(transfer.employeeId,transfer.toRoomId)
    if(!eligibility.eligible) throw new Error(eligibility.reason)
    const old=store.assignments.find(a=>a.employeeId===transfer.employeeId&&a.status==='ACTIVE')
    if(!old) throw new Error('Employee has no active assignment')
    if(old.roomId!==transfer.fromRoomId) throw new Error('Employee current assignment no longer matches this transfer')
    old.status='TRANSFERRED'; old.releasedDate=new Date().toISOString()
    store.assignments.push({id:uid('assign'),employeeId:transfer.employeeId,roomId:transfer.toRoomId,assignmentDate:new Date().toISOString(),assignedBy:'Mariam Saleh',status:'ACTIVE'})
    transfer.status='COMPLETED'; transfer.reviewedBy='Mariam Saleh'
    log(store,'TRANSFER_COMPLETED','Transfer completed successfully','SUCCESS',transfer.employeeId,transfer.toRoomId);save(store)
  },
  rejectTransfer: (id:string) => { const store=data(); const transfer=store.transfers.find(t=>t.id===id); if(!transfer)throw new Error('Transfer not found'); if(transfer.status==='COMPLETED')throw new Error('A completed transfer cannot be rejected'); if(transfer.status==='REJECTED')throw new Error('This transfer is already rejected');transfer.status='REJECTED';transfer.reviewedBy='Mariam Saleh';log(store,'TRANSFER_REJECTED','Transfer request rejected','FAILED',transfer.employeeId,transfer.toRoomId);save(store) },
  verifyEmployee: (employeeNumber:string,roomToken:string) => { const store=data(); const employee=store.employees.find(e=>e.employeeNumber.toLowerCase()===employeeNumber.trim().toLowerCase()); const room=store.rooms.find(r=>r.token===roomToken); if(!employee)return {employee:null,room,error:'Employee number not recognised. Please verify your employee number or contact the accommodation office.'};return{employee,room,error:null} },
  verifyOTP: (otp:string) => otp==='123456',
  reset: () => { localStorage.setItem(KEY,JSON.stringify(clone(seedData))) },
}
