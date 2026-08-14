export interface AuthenticatedUser {
  sub: string
  employeeNo: string
  name: string
  departmentId: string
  roles: string[]
}
