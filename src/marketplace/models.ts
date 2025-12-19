// import { ObjectType, Field, ID, Float } from '@nestjs/graphql';
// import { UserRole, ApplicationStatus } from '../common/enums';

// @ObjectType()
// export class User {
//   @Field(() => ID) id: string;
//   @Field() name: string;
//   @Field() email: string;
//   @Field(() => UserRole) role: UserRole;
// }

// @ObjectType()
// export class Project {
//   @Field(() => ID) id: string;
//   @Field() title: string;
//   @Field() description: string;
//   @Field(() => Float) budget: number;
//   @Field(() => User) client: User;
//   @Field(() => [Application], { nullable: 'items' }) applications: any[];
// }

// @ObjectType()
// export class Application {
//   @Field(() => ID) id: string;
//   @Field(() => User) freelancer: User;
//   @Field(() => Project) project: Project;
//   @Field() coverLetter: string;
//   @Field(() => ApplicationStatus) status: ApplicationStatus;
// }



import { ObjectType, Field, ID, Float, Int, InputType } from '@nestjs/graphql';
import { UserRole, ApplicationStatus, ProjectStatus } from '../common/enums';

@ObjectType()
export class User {
  @Field(() => ID) id: string;
  @Field() name: string;
  @Field() email: string;
  @Field(() => UserRole) role: UserRole;

  @Field(() => [Project]) projects: Project[];
  @Field(() => [Application]) applications: Application[];
}

@ObjectType()
export class Project {
  @Field(() => ID) id: string;
  @Field() title: string;
  @Field() description: string;
  @Field(() => Float) budget: number;
  @Field(() => ProjectStatus) status: ProjectStatus;

  @Field(() => User) client: User;
  @Field(() => [Application]) applications: Application[];
}

@ObjectType()
export class Application {
  @Field(() => ID) id: string;
  @Field(() => User) freelancer: User;
  @Field(() => Project) project: Project;
  @Field() coverLetter: string;
  @Field(() => ApplicationStatus) status: ApplicationStatus;
}

@ObjectType()
export class Review {
  @Field(() => ID) id: string;
  @Field(() => User) reviewer: User;
  @Field(() => User) reviewee: User;
  @Field(() => Int) rating: number;
//   @Field({ nullable: true }) comment?: string | null;
  @Field(() => String, { nullable: true })
  comment?: string;
}

@InputType()
export class ProjectFilterInput {
  @Field(() => Float, { nullable: true }) minBudget?: number;
  @Field(() => Float, { nullable: true }) maxBudget?: number;
  @Field({ nullable: true }) keyword?: string;
}

@InputType()
export class CreateProjectInput {
  @Field() title: string;
  @Field() description: string;
  @Field(() => Float) budget: number;
}

@InputType()
export class ApplyProjectInput {
  @Field(() => ID) projectId: string;
  @Field() coverLetter: string;
}

@InputType()
export class SubmitReviewInput {
  @Field(() => ID) revieweeId: string;
  @Field(() => Int) rating: number;
  @Field(() => String, { nullable: true })
  comment?: string;
}

