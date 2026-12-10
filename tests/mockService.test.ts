import { beforeEach, describe, expect, it } from 'vitest'
import { mockService } from '../src/services/mockService'

describe('AGFS mock service', () => {
  beforeEach(() => {
    localStorage.clear()
    mockService.reset()
  })

  it('seeds realistic data and calculates active occupancy', () => {
    expect(mockService.getEmployees().length).toBeGreaterThanOrEqual(30)
    expect(mockService.getCamps().length).toBe(3)
    expect(mockService.getRooms().length).toBeGreaterThanOrEqual(20)
    expect(mockService.getOccupancy('room-1')).toBeGreaterThanOrEqual(0)
  })

  it('rejects duplicate employee numbers', () => {
    const employee = mockService.getEmployees()[0]
    expect(() => mockService.createEmployee({
      employeeNumber: employee.employeeNumber,
      firstName: 'Test',
      lastName: 'Employee',
      email: 'test@example.ae',
      phone: '+971 50 0000000',
      department: 'Operations',
      category: 'General Staff',
      designation: 'Staff',
      employmentStatus: 'ACTIVE',
      active: true,
    })).toThrow('Employee number already exists')
  })

  it('creates, updates and deactivates an employee', () => {
    const employee = mockService.createEmployee({
      employeeNumber: 'QA-9001',
      firstName: 'QA',
      lastName: 'Tester',
      email: 'qa@example.ae',
      phone: '+971 50 9000000',
      department: 'Quality',
      category: 'Other Staff',
      designation: 'Tester',
      employmentStatus: 'ACTIVE',
      active: true,
    })
    mockService.updateEmployee(employee.id, { firstName: 'Updated', employmentStatus: 'INACTIVE', active: false })
    const updated = mockService.getEmployees().find(e => e.id === employee.id)
    expect(updated?.firstName).toBe('Updated')
    expect(updated?.employmentStatus).toBe('INACTIVE')
  })

  it('rejects invalid room capacity and capacity below occupancy', () => {
    expect(() => mockService.createRoom({
      roomNumber: 'QA-1',
      campId: 'camp-1',
      buildingId: 'b-1',
      capacity: 0,
      allocationType: 'GENERAL',
      permittedCategories: [],
      authorisedEmployeeIds: [],
      status: 'ACTIVE',
      adminCheckIn: true,
      selfCheckIn: true,
    })).toThrow('Capacity must be a positive whole number')

    const occupiedRoom = mockService.getRooms().find(r => mockService.getOccupancy(r.id) > 0)!
    const occupied = mockService.getOccupancy(occupiedRoom.id)
    expect(() => mockService.updateRoom(occupiedRoom.id, { capacity: Math.max(1, occupied - 1) })).toThrow('Capacity cannot be lower')
  })

  it('enforces category and individual eligibility', () => {
    const room = mockService.getRooms().find(r => r.allocationType === 'CATEGORY')!
    mockService.updateRoom(room.id, { capacity: 10 })
    const employee = mockService.getEmployees().find(e => !room.permittedCategories.includes(e.category) && e.active)!
    expect(mockService.getRoomEligibility(employee.id, room.id, 'ADMIN').eligible).toBe(false)

    const allowed = mockService.getEmployees().find(e => room.permittedCategories.includes(e.category) && e.employmentStatus === 'ACTIVE' && !mockService.getAssignments().some(a => a.employeeId === e.id && a.status === 'ACTIVE'))
    if (allowed) expect(mockService.getRoomEligibility(allowed.id, room.id, 'ADMIN').eligible).toBe(true)
  })

  it('prevents duplicate active assignments', () => {
    const employee = mockService.getEmployees().find(e => !mockService.getAssignments().some(a => a.employeeId === e.id && a.status === 'ACTIVE'))!
    const room = mockService.getRooms().find(r => r.status === 'ACTIVE' && r.selfCheckIn && mockService.getOccupancy(r.id) < r.capacity)!
    const assigned = mockService.processCheckIn(employee.id, room.id, 'ADMIN')
    expect(() => mockService.processCheckIn(employee.id, room.id, 'ADMIN')).toThrow()
    expect(assigned.status).toBe('ACTIVE')
  })

  it('releases assignments and restores available capacity', () => {
    const active = mockService.getAssignments().find(a => a.status === 'ACTIVE')!
    const before = mockService.getOccupancy(active.roomId)
    mockService.releaseAssignment(active.id)
    expect(mockService.getOccupancy(active.roomId)).toBe(before - 1)
    expect(() => mockService.releaseAssignment(active.id)).toThrow('already closed')
  })

  it('creates and completes a valid transfer with history', () => {
    const active = mockService.getAssignments().find(a => a.status === 'ACTIVE')!
    const employee = mockService.getEmployees().find(e => e.id === active.employeeId)!
    const destination = mockService.getRooms().find(r => r.id !== active.roomId && r.status === 'ACTIVE' && r.adminCheckIn && mockService.getOccupancy(r.id) < r.capacity)!
    const transfer = mockService.createTransfer(employee.id, destination.id, 'QA transfer')
    expect(transfer.status).toBe('PENDING')
    mockService.approveTransfer(transfer.id)
    const completed = mockService.getTransfers().find(t => t.id === transfer.id)
    expect(completed?.status).toBe('COMPLETED')
    expect(mockService.getAssignments().filter(a => a.employeeId === employee.id && a.status === 'ACTIVE')).toHaveLength(1)
  })

  it('rejects same-room, full-room and duplicate transfer completion', () => {
    const active = mockService.getAssignments().find(a => a.status === 'ACTIVE')!
    expect(() => mockService.createTransfer(active.employeeId, active.roomId, 'Same room')).toThrow('different')

    const full = mockService.getRooms().find(r => r.status === 'ACTIVE' && mockService.getOccupancy(r.id) >= r.capacity)
    if (full) expect(() => mockService.createTransfer(active.employeeId, full.id, 'Full room')).toThrow()

    const destination = mockService.getRooms().find(r => r.status === 'ACTIVE' && r.adminCheckIn && r.id !== active.roomId && mockService.getOccupancy(r.id) < r.capacity)!
    const transfer = mockService.createTransfer(active.employeeId, destination.id, 'QA')
    mockService.approveTransfer(transfer.id)
    expect(() => mockService.approveTransfer(transfer.id)).toThrow('completed')
  })

  it('verifies the prototype OTP and unknown employees', () => {
    expect(mockService.verifyOTP('123456')).toBe(true)
    expect(mockService.verifyOTP('000000')).toBe(false)
    expect(mockService.verifyEmployee('UNKNOWN', mockService.getRooms()[0].token).employee).toBeNull()
  })

  it('creates camp and building records with relationship validation', () => {
    const camp = mockService.createCamp({ name:'QA Camp', code:'QA-CAMP', location:'QA Zone', active:true })
    const building = mockService.createBuilding({ campId:camp.id, name:'QA Building', code:'QAB', active:true })
    expect(building.campId).toBe(camp.id)
    expect(() => mockService.createBuilding({ campId:camp.id, name:'Duplicate', code:'qab', active:true })).toThrow('unique')
    mockService.updateCamp(camp.id, { active:false })
    expect(() => mockService.createBuilding({ campId:camp.id, name:'Blocked', code:'BLK', active:true })).toThrow('inactive')
  })

  it('deactivates employees and rooms without removing historical records', () => {
    const employee = mockService.getEmployees()[0]
    mockService.deleteEmployee(employee.id)
    expect(mockService.getEmployees().find(e=>e.id===employee.id)?.employmentStatus).toBe('INACTIVE')
    expect(mockService.getAssignments().some(a=>a.employeeId===employee.id)).toBe(true)

    const room = mockService.getRooms()[0]
    if (mockService.getAssignments().some(a=>a.roomId===room.id)) {
      mockService.updateRoom(room.id, { status:'INACTIVE' })
      expect(mockService.getRooms().find(r=>r.id===room.id)?.status).toBe('INACTIVE')
      expect(mockService.getAssignments().some(a=>a.roomId===room.id)).toBe(true)
    }
  })

  it('enforces combined category-or-individual allocation policy', () => {
    const room = mockService.getRooms().find(r=>r.allocationType==='CATEGORY_AND_INDIVIDUAL')!
    mockService.updateRoom(room.id, { capacity:20 })
    const matchingCategory = mockService.getEmployees().find(e=>room.permittedCategories.includes(e.category)&&e.active&&!mockService.getAssignments().some(a=>a.employeeId===e.id&&a.status==='ACTIVE'))
    if (matchingCategory) expect(mockService.getRoomEligibility(matchingCategory.id, room.id, 'ADMIN').eligible).toBe(true)
    const authorised = mockService.getEmployees().find(e=>room.authorisedEmployeeIds.includes(e.id)&&e.active&&!mockService.getAssignments().some(a=>a.employeeId===e.id&&a.status==='ACTIVE'))
    if (authorised) expect(mockService.getRoomEligibility(authorised.id, room.id, 'ADMIN').eligible).toBe(true)
  })

  it('restores seed data and survives JSON corruption', () => {
    mockService.createEmployee({
      employeeNumber: 'QA-RESTORE',
      firstName: 'Restore',
      lastName: 'Check',
      email: 'restore@example.ae',
      phone: '+971 50 1111111',
      department: 'QA',
      category: 'Other Staff',
      designation: 'Tester',
      employmentStatus: 'ACTIVE',
      active: true,
    })
    localStorage.setItem('agfs-accommodation-store-v1', '{broken')
    expect(mockService.getEmployees().length).toBeGreaterThanOrEqual(30)
  })
})
