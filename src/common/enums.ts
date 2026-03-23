// import { registerEnumType } from '@nestjs/graphql';

// export enum UserRole {
//   CLIENT = 'CLIENT',
//   FREELANCER = 'FREELANCER',
// }

// export enum ApplicationStatus {
//   PENDING = 'PENDING',
//   ACCEPTED = 'ACCEPTED',
//   REJECTED = 'REJECTED',
// }

// registerEnumType(UserRole, { name: 'UserRole' });
// registerEnumType(ApplicationStatus, { name: 'ApplicationStatus' });


import { registerEnumType } from '@nestjs/graphql';

export enum UserRole {
  CLIENT = 'CLIENT',
  FREELANCER = 'FREELANCER',
}

export enum ApplicationStatus {
  PENDING = 'PENDING',
  ACCEPTED = 'ACCEPTED',
  REJECTED = 'REJECTED',
}

export enum ProjectStatus {
  OPEN = 'OPEN',
  COMPLETED = 'COMPLETED',
}

registerEnumType(UserRole, { name: 'UserRole' });
registerEnumType(ApplicationStatus, { name: 'ApplicationStatus' });
registerEnumType(ProjectStatus, { name: 'ProjectStatus' });
