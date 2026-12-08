export type EmploymentStatus = 'ACTIVE' | 'INACTIVE' | 'ON_LEAVE'
export type EmployeeCategory = 'Drivers' | 'Technicians' | 'General Staff' | 'Supervisors' | 'Other Staff'
export type RoomAllocation = 'GENERAL' | 'CATEGORY' | 'INDIVIDUAL' | 'CATEGORY_AND_INDIVIDUAL'
export type RoomStatus = 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE'
export type AssignmentStatus = 'ACTIVE' | 'RELEASED' | 'TRANSFERRED'
export type TransferStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'COMPLETED'

export interface Employee {
  id: string
  employeeNumber: string
  firstName: string
  lastName: string
  email: string
  phone: string
  department: string
  category: EmployeeCategory
  designation: string
  employmentStatus: EmploymentStatus
  active: boolean
}
export interface Camp { id: string; name: string; code: string; location: string; active: boolean }
export interface Building { id: string; campId: string; name: string; code: string; active: boolean }
export interface Room {
  id: string
  token: string
  roomNumber: string
  campId: string
  buildingId: string
  capacity: number
  allocationType: RoomAllocation
  permittedCategories: EmployeeCategory[]
  authorisedEmployeeIds: string[]
  status: RoomStatus
  adminCheckIn: boolean
  selfCheckIn: boolean
}
export interface Assignment {
  id: string
  employeeId: string
  roomId: string
  assignmentDate: string
  assignedBy: string
  status: AssignmentStatus
  releasedDate?: string
}
export interface TransferRequest {
  id: string
  employeeId: string
  fromRoomId: string
  toRoomId: string
  requestDate: string
  reason: string
  status: TransferStatus
  reviewedBy?: string
}
export interface ActivityLog {
  id: string
  eventType: string
  employeeId?: string
  roomId?: string
  description: string
  dateTime: string
  initiatedBy: string
  outcome: 'SUCCESS' | 'FAILED' | 'PENDING'
}
export interface StoreData {
  employees: Employee[]
  camps: Camp[]
  buildings: Building[]
  rooms: Room[]
  assignments: Assignment[]
  transfers: TransferRequest[]
  logs: ActivityLog[]
}
