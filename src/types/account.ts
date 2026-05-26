export enum RoleLevel {
    Admin = 'ADMIN',
    User = 'USER',
    Editor = 'EDITOR',
  }
  
  export enum AccountStatus {
    On = 'ON',
    Off = 'OFF',
  }
  
  export interface Account {
    id: string
    name: string
    email: string
    roleLevel: RoleLevel
    status: AccountStatus
    createdAt?: string
    updatedAt?: string
  }
  
  export interface AccountFormDto {
    name: string
    email: string
    roleLevel: RoleLevel
    status: AccountStatus
  }