export interface AssignedPatient {
  id: string
  name: string
  email: string
  createdAt: Date
}

export interface AssignedPatientPage {
  items: AssignedPatient[]
  total: number
}
