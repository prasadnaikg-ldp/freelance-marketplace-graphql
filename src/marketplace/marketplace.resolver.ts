// import { Resolver, Query, Mutation, Args, ResolveField, Parent, ID } from '@nestjs/graphql';
// import { User, Project, Application } from './models';
// import { db, ProjectData, ApplicationData } from '../db';
// import { UserRole, ApplicationStatus } from '../common/enums';
// import { ForbiddenException, NotFoundException } from '@nestjs/common';

// @Resolver(() => Project)
// export class MarketplaceResolver {
  
//   @Query(() => [Project])
//   projects(
//     @Args('search', { nullable: true }) search?: string,
//     @Args('minBudget', { nullable: true }) minBudget?: number,
//   ) {
//     let results = db.projects;
//     if (search) results = results.filter(p => p.title.toLowerCase().includes(search.toLowerCase()));
//     if (minBudget) results = results.filter(p => p.budget >= minBudget);
//     return results;
//   }

//   @Mutation(() => Project)
//   createProject(
//     @Args('clientId') clientId: string,
//     @Args('title') title: string,
//     @Args('description') description: string,
//     @Args('budget') budget: number,
//   ) {
//     const user = db.users.find(u => u.id === clientId);
//     if (!user || user.role !== UserRole.CLIENT) {
//       throw new ForbiddenException('Only clients can post projects');
//     }

//     const newProject: ProjectData = {
//       id: String(db.projects.length + 1),
//       title,
//       description,
//       budget,
//       clientId,
//     };
//     db.projects.push(newProject);
//     return newProject;
//   }

//   @Mutation(() => Application)
//   applyToProject(
//     @Args('freelancerId') freelancerId: string,
//     @Args('projectId') projectId: string,
//     @Args('coverLetter') coverLetter: string,
//   ) {
//     const user = db.users.find(u => u.id === freelancerId);
//     if (!user || user.role !== UserRole.FREELANCER) {
//       throw new ForbiddenException('Only freelancers can apply');
//     }

//     const newApp: ApplicationData = {
//       id: String(db.applications.length + 1),
//       freelancerId,
//       projectId,
//       coverLetter,
//       status: ApplicationStatus.PENDING,
//     };
//     db.applications.push(newApp);
//     return newApp;
//   }

//   // Resolvers for nested fields
//   @ResolveField('client', () => User)
//   client(@Parent() project: ProjectData) {
//     return db.users.find(u => u.id === project.clientId);
//   }

//   @ResolveField('applications', () => [Application])
//   applications(@Parent() project: ProjectData) {
//     return db.applications.filter(a => a.projectId === project.id);
//   }
// }

// // src/marketplace/marketplace.resolver.ts

// // @Resolver(() => Application) // Ensure this resolver is specifically for Application
// // export class ApplicationResolver {
  
// //   @ResolveField('freelancer', () => User)
// //   async getFreelancer(@Parent() application: ApplicationData) {
// //     // Log this to debug if it's still failing
// //     console.log('Searching for freelancer with ID:', application.freelancerId);
    
// //     const user = db.users.find(u => u.id === application.freelancerId);
    
// //     if (!user) {
// //       console.error('Freelancer not found in DB!');
// //     }
// //     return user;
// //   }

// //   @ResolveField('project', () => Project)
// //   async getProject(@Parent() application: ApplicationData) {
// //     return db.projects.find(p => p.id === application.projectId);
// //   }
// // }


import { Resolver, Query, Mutation, Args, ResolveField, Parent, ID, Context } from '@nestjs/graphql';
import { ForbiddenException } from '@nestjs/common';
import { Application, Project, Review, User, ProjectFilterInput, CreateProjectInput, ApplyProjectInput, SubmitReviewInput } from './models';
import { db } from '../db';
import { MarketplaceService } from '../marketplace/marketplace.service';
import { ApplicationStatus, UserRole } from '../common/enums';

function getActor(ctx: any) {
  const id = (ctx.req.headers['x-user-id'] || '').toString();
  const role = (ctx.req.headers['x-role'] || '').toString();
  if (!id || !role) throw new ForbiddenException('Send headers x-user-id and x-role');
  return { id, role };
}

@Resolver(() => User)
export class UserResolver {
  constructor(private svc: MarketplaceService) {}

  @Query(() => User)
  user(@Args('id', { type: () => ID }) id: string) {
    return this.svc.getUser(id);
  }

  @ResolveField(() => [Project])
  projects(@Parent() user: any) {
    if (user.role !== UserRole.CLIENT) return [];
    return db.projects.filter(p => p.clientId === user.id);
  }

  @ResolveField(() => [Application])
  applications(@Parent() user: any) {
    if (user.role !== UserRole.FREELANCER) return [];
    return db.applications.filter(a => a.freelancerId === user.id);
  }
}

@Resolver(() => Project)
export class ProjectResolver {
  constructor(private svc: MarketplaceService) {}

  @Query(() => Project)
  project(@Args('id', { type: () => ID }) id: string) {
    return this.svc.getProject(id);
  }

  @Query(() => [Project])
  projects(@Args('filter', { nullable: true }) filter?: ProjectFilterInput) {
    return this.svc.listProjects(filter || undefined);
  }

  @Mutation(() => Project)
  createProject(@Args('input') input: CreateProjectInput, @Context() ctx: any) {
    const actor = getActor(ctx);
    return this.svc.createProject(actor.id, input);
  }

  @ResolveField(() => User)
  client(@Parent() project: any) {
    return db.users.find(u => u.id === project.clientId);
  }

  @ResolveField(() => [Application])
  applications(@Parent() project: any) {
    return db.applications.filter(a => a.projectId === project.id);
  }
}

@Resolver(() => Application)
export class ApplicationResolver {
  constructor(private svc: MarketplaceService) {}

  @Mutation(() => Application)
  applyForProject(@Args('input') input: ApplyProjectInput, @Context() ctx: any) {
    const actor = getActor(ctx);
    return this.svc.applyForProject(actor.id, input);
  }

  @Mutation(() => Application)
  decideApplication(
    @Args('applicationId', { type: () => ID }) applicationId: string,
    @Args('status', { type: () => ApplicationStatus }) status: ApplicationStatus,
    @Context() ctx: any,
  ) {
    const actor = getActor(ctx);
    return this.svc.decideApplication(actor.id, applicationId, status);
  }

  @ResolveField(() => User)
  freelancer(@Parent() app: any) {
    return db.users.find(u => u.id === app.freelancerId);
  }

  @ResolveField(() => Project)
  project(@Parent() app: any) {
    return db.projects.find(p => p.id === app.projectId);
  }
}

@Resolver(() => Review)
export class ReviewResolver {
  constructor(private svc: MarketplaceService) {}

  @Query(() => [Review])
  reviewsForUser(@Args('userId', { type: () => ID }) userId: string) {
    return this.svc.reviewsForUser(userId);
  }

  @Mutation(() => Review)
  submitReview(@Args('input') input: SubmitReviewInput, @Context() ctx: any) {
    const actor = getActor(ctx);
    return this.svc.submitReview(actor.id, input);
  }

  @ResolveField(() => User)
  reviewer(@Parent() r: any) {
    return db.users.find(u => u.id === r.reviewerId);
  }

  @ResolveField(() => User)
  reviewee(@Parent() r: any) {
    return db.users.find(u => u.id === r.revieweeId);
  }
}
