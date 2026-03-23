import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { db } from '../db';
import { ApplicationStatus, ProjectStatus, UserRole } from '../common/enums';

@Injectable()
export class MarketplaceService {
  private seq = 1000;
  private nextId(prefix: string) { return `${prefix}${this.seq++}`; }

  getUser(id: string) {
    const u = db.users.find(x => x.id === id);
    if (!u) throw new NotFoundException('User not found');
    return u;
  }

  getProject(id: string) {
    const p = db.projects.find(x => x.id === id);
    if (!p) throw new NotFoundException('Project not found');
    return p;
  }

  listProjects(filter?: { minBudget?: number; maxBudget?: number; keyword?: string }) {
    let list = [...db.projects];
    if (filter?.keyword) {
      const k = filter.keyword.toLowerCase();
      list = list.filter(p => p.title.toLowerCase().includes(k) || p.description.toLowerCase().includes(k));
    }
    if (filter?.minBudget != null) list = list.filter(p => p.budget >= (filter.minBudget ?? 0));
    if (filter?.maxBudget != null) list = list.filter(p => p.budget <= (filter.maxBudget ?? Infinity));
    return list;
  }

  reviewsForUser(userId: string) {
    this.getUser(userId);
    return db.reviews.filter(r => r.revieweeId === userId);
  }

  createProject(actorId: string, input: { title: string; description: string; budget: number }) {
    const actor = this.getUser(actorId);
    if (actor.role !== UserRole.CLIENT) throw new ForbiddenException('Only clients can post projects');
    if (!input.title?.trim()) throw new BadRequestException('Title required');
    if (!input.description?.trim()) throw new BadRequestException('Description required');
    if (input.budget == null || input.budget < 0) throw new BadRequestException('Budget must be >= 0');

    const p = {
      id: this.nextId('p'),
      title: input.title.trim(),
      description: input.description.trim(),
      budget: input.budget,
      clientId: actorId,
      status: ProjectStatus.OPEN,
    };
    db.projects.push(p);
    return p;
  }

  applyForProject(actorId: string, input: { projectId: string; coverLetter: string }) {
    const actor = this.getUser(actorId);
    if (actor.role !== UserRole.FREELANCER) throw new ForbiddenException('Only freelancers can apply');
    const project = this.getProject(input.projectId);
    if (!input.coverLetter?.trim()) throw new BadRequestException('Cover letter required');

    const already = db.applications.find(a => a.projectId === project.id && a.freelancerId === actorId);
    if (already) throw new BadRequestException('Already applied');

    const a = {
      id: this.nextId('a'),
      freelancerId: actorId,
      projectId: project.id,
      coverLetter: input.coverLetter.trim(),
      status: ApplicationStatus.PENDING,
    };
    db.applications.push(a);
    return a;
  }

  decideApplication(actorId: string, applicationId: string, status: ApplicationStatus) {
    const actor = this.getUser(actorId);
    if (actor.role !== UserRole.CLIENT) throw new ForbiddenException('Only clients can accept/reject');

    const app = db.applications.find(a => a.id === applicationId);
    if (!app) throw new NotFoundException('Application not found');

    const project = this.getProject(app.projectId);
    if (project.clientId !== actorId) throw new ForbiddenException('Only the project owner can decide');

    if (status !== ApplicationStatus.ACCEPTED && status !== ApplicationStatus.REJECTED) {
      throw new BadRequestException('Invalid status');
    }

    app.status = status;
    return app;
  }

  submitReview(actorId: string, input: { revieweeId: string; rating: number; comment?: string }) {
    this.getUser(actorId);
    this.getUser(input.revieweeId);

    if (input.rating < 1 || input.rating > 5) throw new BadRequestException('Rating must be 1-5');

    // "after completion" rule: must exist COMPLETED project with ACCEPTED application
    const allowed = db.projects.some(p => {
      if (p.status !== ProjectStatus.COMPLETED) return false;
      const accepted = db.applications.some(a => a.projectId === p.id && a.status === ApplicationStatus.ACCEPTED);
      if (!accepted) return false;

      const pairs = db.applications.filter(a => a.projectId === p.id && a.status === ApplicationStatus.ACCEPTED);
      return pairs.some(a =>
        (actorId === p.clientId && input.revieweeId === a.freelancerId) ||
        (actorId === a.freelancerId && input.revieweeId === p.clientId)
      );
    });

    if (!allowed) throw new ForbiddenException('Review allowed only after completed project');

    const r = {
      id: this.nextId('r'),
      reviewerId: actorId,
      revieweeId: input.revieweeId,
      rating: Math.floor(input.rating),
      comment: input.comment?.trim() || null,
    };
    db.reviews.push(r);
    return r;
  }
}
