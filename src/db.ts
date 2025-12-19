
// import { UserRole, ApplicationStatus } from './common/enums';

// // FIX: Change these to CLASSES so NestJS can use them for metadata
// export class UserData {
//   id: string;
//   name: string;
//   email: string;
//   role: UserRole;
// }

// export class ProjectData {
//   id: string;
//   title: string;
//   description: string;
//   budget: number;
//   clientId: string;
// }

// export class ApplicationData {
//   id: string;
//   freelancerId: string;
//   projectId: string;
//   coverLetter: string;
//   status: ApplicationStatus;
// }

// export const db = {
//   users: [
//     { id: '1', name: 'Alice Client', email: 'alice@test.com', role: UserRole.CLIENT },
//     { id: '2', name: 'Bob Freelancer', email: 'bob@test.com', role: UserRole.FREELANCER },
//   ] as UserData[],
//   // FIX: Explicitly typing these prevents the 'never' error in image 1
//   projects: [] as ProjectData[], 
//   applications: [] as ApplicationData[],
// };



import { UserRole, ApplicationStatus, ProjectStatus } from './common/enums';

export class UserData {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export class ProjectData {
  id: string;
  title: string;
  description: string;
  budget: number;
  clientId: string;
  status: ProjectStatus;
}

export class ApplicationData {
  id: string;
  freelancerId: string;
  projectId: string;
  coverLetter: string;
  status: ApplicationStatus;
}

export class ReviewData {
  id: string;
  reviewerId: string;
  revieweeId: string;
  rating: number;
  comment?: string | null;
}

export const db = {
  users: [
    { id: 'u1', name: 'Alice Client', email: 'alice@test.com', role: UserRole.CLIENT },
    { id: 'u2', name: 'Bob Freelancer', email: 'bob@test.com', role: UserRole.FREELANCER },
    { id: 'u3', name: 'Cara Freelancer', email: 'cara@test.com', role: UserRole.FREELANCER },
  ] as UserData[],

  projects: [
    {
      id: 'p1',
      title: 'Build GraphQL API',
      description: 'NestJS GraphQL task',
      budget: 1200,
      clientId: 'u1',
      status: ProjectStatus.OPEN,
    },
    {
      id: 'p2',
      title: 'React UI',
      description: 'Build dashboard',
      budget: 800,
      clientId: 'u1',
      status: ProjectStatus.COMPLETED,
    },
  ] as ProjectData[],

  applications: [
    {
      id: 'a1',
      freelancerId: 'u2',
      projectId: 'p1',
      coverLetter: 'I can deliver quickly.',
      status: ApplicationStatus.PENDING,
    },
    {
      id: 'a2',
      freelancerId: 'u3',
      projectId: 'p2',
      coverLetter: 'Strong frontend skills.',
      status: ApplicationStatus.ACCEPTED,
    },
  ] as ApplicationData[],

  reviews: [
    {
      id: 'r1',
      reviewerId: 'u1',
      revieweeId: 'u3',
      rating: 5,
      comment: 'Great work!',
    },
  ] as ReviewData[],
};
