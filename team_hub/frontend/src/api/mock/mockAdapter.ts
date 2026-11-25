import {
  INITIAL_MOCK_TEAMS,
  INITIAL_MOCK_GROUPS,
  INITIAL_MOCK_PEOPLE,
  INITIAL_MOCK_CATEGORIES,
  MOCK_ADMIN_USER,
} from './mockData';
import { SEED_REGIONS, SEED_COUNTRIES, SEED_UNIVERSITIES } from './universityPartnerSeedData';
import type { UniversityRegion, UniversityCountry, UniversityPartner } from '../../types/universityPartner';
import { Team, TeamDetail } from '../../types/team';
import { Group } from '../../types/group';
import { AlumniDirectory, AlumniTeamGroup, Person, PersonFormData } from '../../types/person';
import { Category } from '../../types/category';
import { ApiResponse, PaginatedResponse, DashboardStats, MediaUploadResponse, AppApiError } from '../../types/api';
import { AuthResponse, LoginCredentials, LoginResult, MfaRequiredResponse, User } from '../../types/auth';
import {
  AdminAccount,
  AdminRole,
  AdminUpdateResult,
  AdminWithInitialPassword,
  AuditLogEntry,
  CreateAdminInput,
  UpdateAdminInput,
} from '../../types/admin';
import { AuditLogsResult } from '../audit-logs.api';
import { env } from '../../config/env';

/**
 * In-Memory session data arrays for realistic CRUD state during development/mock mode.
 * The original seed values remain pristine in INITIAL_MOCK_* constants.
 */
let mockTeams: Team[] = JSON.parse(JSON.stringify(INITIAL_MOCK_TEAMS));
let mockGroups: Group[] = JSON.parse(JSON.stringify(INITIAL_MOCK_GROUPS));
let mockPeople: Person[] = JSON.parse(JSON.stringify(INITIAL_MOCK_PEOPLE));
const mockCategories: Category[] = JSON.parse(JSON.stringify(INITIAL_MOCK_CATEGORIES));

interface MockAdmin extends AdminAccount {
  totp_secret?: string;
  pending_token?: string;
  reset_token?: string;
}

let mockAdmins: MockAdmin[] = JSON.parse(
  JSON.stringify([
    {
      id: 1,
      first_name: 'BM',
      last_name: 'Administrator',
      email: 'admin@birthdaymessaging.com',
      pending_email: null,
      role: 'admin',
      is_active: true,
      must_change_password: false,
      totp_enabled: false,
      last_login_at: new Date().toISOString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  ]),
);

let mockUniRegions = JSON.parse(JSON.stringify(SEED_REGIONS));
let mockUniCountries = JSON.parse(JSON.stringify(SEED_COUNTRIES));
let mockUniUniversities = JSON.parse(JSON.stringify(SEED_UNIVERSITIES));
const mockMedia = new Map<string, MediaUploadResponse>();

// Helper: Enrich Person with team and group metadata
function enrichPerson(p: Person): Person {
  const team = mockTeams.find((t) => t.id === p.team_id);
  const group = mockGroups.find((g) => g.id === p.group_id);
  const category = mockCategories.find((c) => c.key === p.category);

  return {
    ...p,
    team_name: team?.name || p.team_name,
    team_slug: team?.slug || p.team_slug,
    group_name: group?.name || p.group_name,
    group_slug: group?.slug || p.group_slug,
    category_name: category?.name || p.category_name,
  };
}

async function simulateLatency(): Promise<void> {
  if (env.ENABLE_LATENCY_SIMULATION) {
    const delay = Math.floor(Math.random() * 150) + 100;
    await new Promise((resolve) => setTimeout(resolve, delay));
  }
}

export class MockApiAdapter {
  /**
   * TEAMS
   */
  public async getTeams(params?: { is_active?: boolean; search?: string }): Promise<Team[]> {
    await simulateLatency();
    let list = [...mockTeams];

    if (params?.is_active !== undefined) {
      list = list.filter((t) => t.is_active === params.is_active);
    }

    if (params?.search) {
      const q = params.search.toLowerCase().trim();
      list = list.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          (t.capabilities && t.capabilities.some((c) => c.toLowerCase().includes(q)))
      );
    }

    return list
      .sort((a, b) => a.display_order - b.display_order)
      .map((t) => {
        const groupCount = mockGroups.filter((g) => g.team_id === t.id).length;
        const memberCount = mockPeople.filter((p) => p.team_id === t.id && p.is_active).length;
        return { ...t, group_count: groupCount, member_count: memberCount };
      });
  }

  public async getTeam(slugOrId: string): Promise<TeamDetail> {
    await simulateLatency();
    const team = mockTeams.find((t) => t.slug === slugOrId || t.id === slugOrId);
    if (!team) {
      throw new AppApiError(`Team not found: "${slugOrId}"`, 404, 'TEAM_NOT_FOUND');
    }

    const teamGroups = mockGroups
      .filter((g) => g.team_id === team.id)
      .sort((a, b) => a.display_order - b.display_order);

    const teamMembers = mockPeople
      .filter((p) => p.team_id === team.id)
      .sort((a, b) => {
        if (a.is_lead && !b.is_lead) return -1;
        if (!a.is_lead && b.is_lead) return 1;
        return a.display_order - b.display_order;
      })
      .map(enrichPerson);

    const projectLead = teamMembers.find((m) => m.is_lead) || null;

    return {
      ...team,
      groups: teamGroups,
      members: teamMembers,
      project_lead: projectLead,
      group_count: teamGroups.length,
      member_count: teamMembers.length,
    };
  }

  public async createTeam(data: Partial<Team>): Promise<Team> {
    await simulateLatency();
    if (!data.name?.trim()) {
      throw new AppApiError('Team name is required', 400, 'VALIDATION_ERROR', [
        { field: 'name', message: 'Team name cannot be empty' },
      ]);
    }

    const slug = data.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const newTeam: Team = {
      id: `team-${Date.now()}`,
      name: data.name.trim(),
      slug,
      description: data.description || '',
      photo_url: data.photo_url || 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80',
      project_lead_name: data.project_lead_name || '',
      capabilities: data.capabilities || [],
      display_order: mockTeams.length + 1,
      is_active: data.is_active ?? true,
    };

    mockTeams.push(newTeam);
    return newTeam;
  }

  public async updateTeam(id: string, data: Partial<Team>): Promise<Team> {
    await simulateLatency();
    const index = mockTeams.findIndex((t) => t.id === id);
    if (index === -1) {
      throw new AppApiError('Team not found', 404, 'TEAM_NOT_FOUND');
    }

    mockTeams[index] = {
      ...mockTeams[index],
      ...data,
    };
    return mockTeams[index];
  }

  public async deleteTeam(id: string): Promise<{ id: string }> {
    await simulateLatency();
    mockTeams = mockTeams.filter((t) => t.id !== id);
    return { id };
  }

  /**
   * GROUPS
   */
  public async getGroups(params?: { team_id?: string; is_active?: boolean }): Promise<Group[]> {
    await simulateLatency();
    let list = [...mockGroups];

    if (params?.team_id) {
      list = list.filter((g) => g.team_id === params.team_id);
    }
    if (params?.is_active !== undefined) {
      list = list.filter((g) => g.is_active === params.is_active);
    }

    return list.map((g) => {
      const parentTeam = mockTeams.find((t) => t.id === g.team_id);
      const count = mockPeople.filter((p) => p.group_id === g.id).length;
      return {
        ...g,
        team: parentTeam ? { id: parentTeam.id, name: parentTeam.name, slug: parentTeam.slug } : undefined,
        member_count: count,
      };
    });
  }

  public async getGroup(idOrSlug: string): Promise<Group> {
    await simulateLatency();
    const group = mockGroups.find((g) => g.id === idOrSlug || g.slug === idOrSlug);
    if (!group) {
      throw new AppApiError('Group not found', 404, 'GROUP_NOT_FOUND');
    }
    const parentTeam = mockTeams.find((t) => t.id === group.team_id);
    const members = mockPeople.filter((p) => p.group_id === group.id).map(enrichPerson);
    return {
      ...group,
      team: parentTeam ? { id: parentTeam.id, name: parentTeam.name, slug: parentTeam.slug } : undefined,
      members,
      member_count: members.length,
    };
  }

  public async createGroup(data: Partial<Group>): Promise<Group> {
    await simulateLatency();
    if (!data.name?.trim() || !data.team_id) {
      throw new AppApiError('Name and Team Assignment are required', 400, 'VALIDATION_ERROR');
    }
    const slug = data.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const newGroup: Group = {
      id: `group-${Date.now()}`,
      team_id: data.team_id,
      name: data.name.trim(),
      slug,
      description: data.description || '',
      display_order: mockGroups.length + 1,
      is_active: data.is_active ?? true,
    };
    mockGroups.push(newGroup);
    return newGroup;
  }

  public async updateGroup(id: string, data: Partial<Group>): Promise<Group> {
    await simulateLatency();
    const index = mockGroups.findIndex((g) => g.id === id);
    if (index === -1) {
      throw new AppApiError('Group not found', 404, 'GROUP_NOT_FOUND');
    }
    mockGroups[index] = { ...mockGroups[index], ...data };
    return mockGroups[index];
  }

  public async deleteGroup(id: string): Promise<{ id: string }> {
    await simulateLatency();
    mockGroups = mockGroups.filter((g) => g.id !== id);
    return { id };
  }

  /**
   * PEOPLE & PAGINATION
   */
  /**
   * Derives the alumni directory from existing mock records without
   * modifying them (production spec sections 8/10). Mock people carry no
   * former-team history, so they land in `unassigned` until real synced
   * data provides it.
   */
  public async getAlumniGrouped(): Promise<AlumniDirectory> {
    await simulateLatency();
    const alumni = mockPeople.filter((p) => p.category === 'alumni' && p.is_active);
    const teams: AlumniTeamGroup[] = [];
    const unassigned: Person[] = [];
    for (const person of alumni) {
      const slug = person.former_team_slug ?? null;
      const name = person.former_team_name ?? null;
      if (slug) {
        let group = teams.find((g) => g.team_slug === slug);
        if (!group) {
          group = { team_slug: slug, team_name: name, members: [] };
          teams.push(group);
        }
        group.members.push(person);
      } else {
        unassigned.push(person);
      }
    }
    return { teams, unassigned, total: alumni.length };
  }

  public async getPeople(params?: {
    search?: string;
    team_id?: string;
    team_slug?: string;
    group_id?: string;
    category?: string;
    is_active?: boolean;
    page?: number;
    limit?: number;
  }): Promise<{ data: Person[]; total: number; page?: number; pageSize?: number }> {
    await simulateLatency();
    let list = [...mockPeople];

    if (params?.is_active !== undefined) {
      list = list.filter((p) => p.is_active === params.is_active);
    }

    if (params?.category) {
      list = list.filter((p) => p.category.toLowerCase() === params.category!.toLowerCase());
    }

    if (params?.team_id) {
      list = list.filter((p) => p.team_id === params.team_id);
    }

    if (params?.team_slug) {
      const t = mockTeams.find((item) => item.slug === params.team_slug);
      if (t) list = list.filter((p) => p.team_id === t.id);
    }

    if (params?.group_id) {
      list = list.filter((p) => p.group_id === params.group_id);
    }

    if (params?.search) {
      const q = params.search.toLowerCase().trim();
      list = list.filter((p) => {
        const team = mockTeams.find((t) => t.id === p.team_id);
        const group = mockGroups.find((g) => g.id === p.group_id);
        return (
          p.first_name.toLowerCase().includes(q) ||
          p.last_name.toLowerCase().includes(q) ||
          `${p.first_name} ${p.last_name}`.toLowerCase().includes(q) ||
          p.role.toLowerCase().includes(q) ||
          p.bio.toLowerCase().includes(q) ||
          (team && team.name.toLowerCase().includes(q)) ||
          (group && group.name.toLowerCase().includes(q)) ||
          p.category.toLowerCase().includes(q)
        );
      });
    }

    // Sort leads first, then order
    list.sort((a, b) => {
      if (a.is_lead && !b.is_lead) return -1;
      if (!a.is_lead && b.is_lead) return 1;
      return a.display_order - b.display_order;
    });

    const total = list.length;
    const page = params?.page || 1;
    const pageSize = params?.limit || total;

    if (params?.limit && params.limit > 0) {
      const start = (page - 1) * pageSize;
      list = list.slice(start, start + pageSize);
    }

    return {
      data: list.map(enrichPerson),
      total,
      page,
      pageSize,
    };
  }

  public async getPerson(idOrSlug: string): Promise<Person> {
    await simulateLatency();
    const person = mockPeople.find((p) => p.id === idOrSlug || p.slug === idOrSlug);
    if (!person) {
      throw new AppApiError(`Person not found: "${idOrSlug}"`, 404, 'PERSON_NOT_FOUND');
    }
    return enrichPerson(person);
  }

  public async createPerson(data: PersonFormData): Promise<Person> {
    await simulateLatency();
    if (!data.first_name?.trim() || !data.last_name?.trim() || !data.team_id) {
      throw new AppApiError('First name, Last name, and Team assignment are required', 400, 'VALIDATION_ERROR');
    }

    const slug = `${data.first_name}-${data.last_name}`.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const now = new Date().toISOString();

    const newPerson: Person = {
      id: `person-${Date.now()}`,
      first_name: data.first_name.trim(),
      last_name: data.last_name.trim(),
      slug: `${slug}-${Math.floor(Math.random() * 1000)}`,
      team_id: data.team_id,
      group_id: data.group_id || '',
      role: data.role || 'Member',
      bio: data.bio || '',
      photo_url: data.photo_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
      linkedin_url: data.linkedin_url || '',
      category: data.category || 'associates',
      is_lead: Boolean(data.is_lead),
      is_active: data.is_active !== false,
      display_order: mockPeople.length + 1,
      created_at: now,
      updated_at: now,
    };

    mockPeople.unshift(newPerson);
    return enrichPerson(newPerson);
  }

  public async updatePerson(id: string, data: Partial<PersonFormData>): Promise<Person> {
    await simulateLatency();
    const index = mockPeople.findIndex((p) => p.id === id);
    if (index === -1) {
      throw new AppApiError('Person not found', 404, 'PERSON_NOT_FOUND');
    }

    mockPeople[index] = {
      ...mockPeople[index],
      ...data,
      updated_at: new Date().toISOString(),
    };

    return enrichPerson(mockPeople[index]);
  }

  public async deletePerson(id: string): Promise<{ id: string }> {
    await simulateLatency();
    mockPeople = mockPeople.filter((p) => p.id !== id);
    return { id };
  }

  /**
   * CATEGORIES
   */
  public async getCategories(): Promise<Category[]> {
    await simulateLatency();
    return mockCategories.map((c) => {
      const count = mockPeople.filter((p) => p.category === c.key && p.is_active).length;
      return { ...c, member_count: count };
    });
  }

  public async getCategory(slugOrKey: string): Promise<Category> {
    await simulateLatency();
    const cat = mockCategories.find((c) => c.slug === slugOrKey || c.key === slugOrKey);
    if (!cat) {
      throw new AppApiError('Category not found', 404, 'CATEGORY_NOT_FOUND');
    }
    const count = mockPeople.filter((p) => p.category === cat.key && p.is_active).length;
    return { ...cat, member_count: count };
  }

  /**
   * MEDIA UPLOAD SIMULATOR
   */
  public async uploadMedia(file: File): Promise<MediaUploadResponse> {
    await simulateLatency();
    let url: string;
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      let binary = '';
      const chunkSize = 0x8000;
      for (let offset = 0; offset < bytes.length; offset += chunkSize) {
        binary += String.fromCharCode(...bytes.subarray(offset, offset + chunkSize));
      }
      url = `data:${file.type || 'application/octet-stream'};base64,${btoa(binary)}`;
    } catch {
      throw new AppApiError('The selected image could not be read.', 400, 'MEDIA_READ_FAILED');
    }
    const media: MediaUploadResponse = {
      id: `media-${Date.now()}`,
      url,
      filename: file.name || `photo-${Date.now()}.jpg`,
      size: file.size,
      mimeType: file.type,
      createdAt: new Date().toISOString(),
    };
    mockMedia.set(media.id, media);
    return media;
  }

  public async getMedia(id: string): Promise<MediaUploadResponse> {
    await simulateLatency();
    const media = mockMedia.get(id);
    if (!media) {
      throw new AppApiError('Media not found in this demo session.', 404, 'MEDIA_NOT_FOUND');
    }
    return media;
  }

  /**
   * DASHBOARD STATS
   */
  public async getStats(): Promise<DashboardStats> {
    await simulateLatency();
    return {
      totalTeams: mockTeams.filter((t) => t.is_active).length,
      totalGroups: mockGroups.filter((g) => g.is_active).length,
      totalPeople: mockPeople.length,
      totalAssociates: mockPeople.filter((p) => p.category === 'associates').length,
      totalAlumni: mockPeople.filter((p) => p.category === 'alumni').length,
      totalPartners: mockPeople.filter((p) => p.category === 'partners').length,
      totalFounders: mockPeople.filter((p) => p.category === 'founders').length,
      activeMembers: mockPeople.filter((p) => p.is_active).length,
      apiEnvironment: 'mock',
    };
  }

  /**
   * AUTHENTICATION SIMULATOR
   */
  public async login(credentials: LoginCredentials): Promise<LoginResult> {
    await simulateLatency();
    if (!credentials.email) {
      throw new AppApiError('Email is required', 400, 'AUTH_REQUIRED_FIELD');
    }
    const admin = mockAdmins.find((a) => a.email.toLowerCase() === credentials.email.trim().toLowerCase());
    const user: User = {
      id: admin ? String(admin.id) : MOCK_ADMIN_USER.id,
      email: credentials.email,
      name: admin ? `${admin.first_name} ${admin.last_name}` : MOCK_ADMIN_USER.name,
      role: admin ? admin.role : MOCK_ADMIN_USER.role,
      mustChangePassword: admin ? admin.must_change_password : false,
      totpEnabled: admin ? admin.totp_enabled : false,
    };
    if (admin?.totp_enabled && admin.totp_secret) {
      const response: MfaRequiredResponse = {
        requiresMfa: true,
        mfaToken: `bm_mfa_mock_${Date.now()}_${Math.random().toString(36).substring(2)}`,
        expiresAt: new Date(Date.now() + 5 * 60 * 1000).toISOString(),
      };
      return response;
    }
    const token = `bm_jwt_mock_${Date.now()}_${Math.random().toString(36).substring(2)}`;
    return {
      user,
      token,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    };
  }

  public async verifyMfa(
    mfaToken: string,
    code: string,
  ): Promise<{ user: User; token: string; expiresAt?: string }> {
    await simulateLatency();
    if (!mfaToken || !/^\d{6}$/.test(code.trim())) {
      throw new AppApiError('The security code is invalid or has expired.', 401, 'UNAUTHORIZED');
    }
    const admin = mockAdmins[0]!;
    return {
      user: {
        id: String(admin.id),
        email: admin.email,
        name: `${admin.first_name} ${admin.last_name}`,
        role: admin.role,
        mustChangePassword: admin.must_change_password,
        totpEnabled: true,
      },
      token: `bm_jwt_mock_${Date.now()}_${Math.random().toString(36).substring(2)}`,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    };
  }

  public async mfaSetup(): Promise<{ secret: string; otpauth_url: string }> {
    await simulateLatency();
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
    let secret = '';
    for (let i = 0; i < 32; i += 1) {
      secret += chars[Math.floor(Math.random() * chars.length)];
    }
    const admin = mockAdmins[0]!;
    admin.totp_secret = secret;
    admin.totp_enabled = false;
    return {
      secret,
      otpauth_url: `otpauth://totp/BM%20TeamHub:${encodeURIComponent(admin.email)}?secret=${secret}&issuer=BM%20TeamHub`,
    };
  }

  public async mfaEnable(code: string): Promise<{ enabled: boolean }> {
    await simulateLatency();
    if (!/^\d{6}$/.test(code.trim())) {
      throw new AppApiError('The security code is invalid. Try again.', 400, 'BAD_REQUEST');
    }
    const admin = mockAdmins[0]!;
    admin.totp_enabled = true;
    return { enabled: true };
  }

  public async mfaDisable(currentPassword: string, code: string): Promise<{ disabled: boolean }> {
    await simulateLatency();
    if (!currentPassword || !/^\d{6}$/.test(code.trim())) {
      throw new AppApiError('The security code is invalid. Try again.', 400, 'BAD_REQUEST');
    }
    const admin = mockAdmins[0]!;
    admin.totp_secret = undefined;
    admin.totp_enabled = false;
    return { disabled: true };
  }

  public async emailConfirm(token: string): Promise<{ user: User }> {
    await simulateLatency();
    const admin = mockAdmins.find((a) => a.pending_token === token);
    if (!admin || !admin.pending_email) {
      throw new AppApiError('Invalid or expired email confirmation token.', 400, 'BAD_REQUEST');
    }
    admin.email = admin.pending_email;
    admin.pending_email = null;
    admin.pending_token = undefined;
    return {
      user: {
        id: String(admin.id),
        email: admin.email,
        name: `${admin.first_name} ${admin.last_name}`,
        role: admin.role,
        mustChangePassword: admin.must_change_password,
        totpEnabled: admin.totp_enabled,
      },
    };
  }

  public async changePassword(input: {
    currentPassword: string;
    newPassword: string;
  }): Promise<{ changed: boolean; token: string; expiresAt: string }> {
    await simulateLatency();
    if (!input.currentPassword || input.newPassword.length < 8) {
      throw new AppApiError('New password must be at least 8 characters.', 422, 'PASSWORD_POLICY');
    }
    const admin = mockAdmins[0]!;
    admin.must_change_password = false;
    admin.updated_at = new Date().toISOString();
    return {
      changed: true,
      token: `bm_jwt_mock_${Date.now()}_${Math.random().toString(36).substring(2)}`,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    };
  }

  public async logoutAllDevices(): Promise<{
    loggedOutAllDevices: true;
    token: string;
    expiresAt: string;
  }> {
    await simulateLatency();
    return {
      loggedOutAllDevices: true,
      token: `bm_jwt_mock_${Date.now()}_${Math.random().toString(36).substring(2)}`,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    };
  }

  public async forgotPassword(email: string): Promise<{ requested: true }> {
    await simulateLatency();
    // Anti-enumeration: always resolve identically.
    const admin = mockAdmins.find((a) => a.email.toLowerCase() === email.trim().toLowerCase());
    if (admin) {
      admin.reset_token = `bm_reset_mock_${Date.now()}_${Math.random().toString(36).substring(2)}`;
    }
    return { requested: true };
  }

  public async resetPassword(token: string, newPassword: string): Promise<{ reset: true }> {
    await simulateLatency();
    if (newPassword.length < 8) {
      throw new AppApiError('New password must be at least 8 characters.', 422, 'PASSWORD_POLICY');
    }
    const admin = mockAdmins.find((a) => a.reset_token === token);
    if (!admin) {
      throw new AppApiError('This password reset link is invalid or has expired.', 400, 'BAD_REQUEST');
    }
    admin.reset_token = undefined;
    admin.must_change_password = false;
    admin.updated_at = new Date().toISOString();
    return { reset: true };
  }

  /**
   * ADMIN ACCOUNTS SIMULATOR
   */
  public async listAdmins(): Promise<AdminAccount[]> {
    await simulateLatency();
    return JSON.parse(JSON.stringify(mockAdmins));
  }

  public async createAdmin(input: CreateAdminInput): Promise<AdminWithInitialPassword> {
    await simulateLatency();
    const email = input.email.trim().toLowerCase();
    if (mockAdmins.some((a) => a.email.toLowerCase() === email)) {
      throw new AppApiError('An administrator with this email already exists.', 409, 'CONFLICT');
    }
    const now = new Date().toISOString();
    const admin: AdminAccount = {
      id: Math.max(0, ...mockAdmins.map((a) => a.id)) + 1,
      first_name: input.first_name.trim(),
      last_name: input.last_name.trim(),
      email,
      pending_email: null,
      role: input.role ?? 'admin',
      is_active: true,
      must_change_password: true,
      totp_enabled: false,
      last_login_at: null,
      created_at: now,
      updated_at: now,
    };
    mockAdmins.push(admin);
    const initial_password = `Init${Math.random().toString(36).slice(2, 14)}${Math.random().toString(36).slice(2, 6)}`;
    return { admin: JSON.parse(JSON.stringify(admin)), initial_password };
  }

  public async updateAdmin(id: number, input: UpdateAdminInput): Promise<AdminUpdateResult> {
    await simulateLatency();
    const index = mockAdmins.findIndex((a) => a.id === id);
    if (index === -1) {
      throw new AppApiError('Administrator not found.', 404, 'NOT_FOUND');
    }
    let emailConfirmation: AdminUpdateResult['email_confirmation'];
    if (input.email) {
      const email = input.email.trim().toLowerCase();
      if (mockAdmins.some((a) => a.id !== id && a.email.toLowerCase() === email)) {
        throw new AppApiError('An administrator with this email already exists.', 409, 'CONFLICT');
      }
      if (email !== mockAdmins[index].email.toLowerCase()) {
        mockAdmins[index].pending_email = email;
        mockAdmins[index].pending_token = `bm_email_mock_${Date.now()}`;
        emailConfirmation = {
          token: mockAdmins[index].pending_token,
          expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        };
      }
    }
    if (input.first_name !== undefined) mockAdmins[index].first_name = input.first_name;
    if (input.last_name !== undefined) mockAdmins[index].last_name = input.last_name;
    if (input.role !== undefined) mockAdmins[index].role = input.role as AdminRole;
    if (input.is_active !== undefined) mockAdmins[index].is_active = input.is_active;
    mockAdmins[index].updated_at = new Date().toISOString();
    return {
      admin: JSON.parse(JSON.stringify(mockAdmins[index])),
      email_confirmation: emailConfirmation,
    };
  }

  public async deleteAdmin(id: number): Promise<{ deleted: boolean }> {
    await simulateLatency();
    const index = mockAdmins.findIndex((a) => a.id === id);
    if (index === -1) {
      throw new AppApiError('Administrator not found.', 404, 'NOT_FOUND');
    }
    mockAdmins[index].is_active = false;
    mockAdmins[index].updated_at = new Date().toISOString();
    return { deleted: true };
  }

  public async resetAdminPassword(id: number): Promise<AdminWithInitialPassword> {
    await simulateLatency();
    const index = mockAdmins.findIndex((a) => a.id === id);
    if (index === -1) {
      throw new AppApiError('Administrator not found.', 404, 'NOT_FOUND');
    }
    mockAdmins[index].must_change_password = true;
    mockAdmins[index].updated_at = new Date().toISOString();
    const initial_password = `Reset${Math.random().toString(36).slice(2, 14)}${Math.random().toString(36).slice(2, 6)}`;
    return { admin: JSON.parse(JSON.stringify(mockAdmins[index])), initial_password };
  }

  /**
   * AUDIT LOG SIMULATOR (read-only)
   */
  public async listAuditLogs(query: { action?: string; actor_id?: string; q?: string; page?: number; limit?: number } = {}): Promise<AuditLogsResult> {
    await simulateLatency();
    const now = new Date();
    const sample: AuditLogEntry[] = [
      {
        id: 8,
        actor_id: 'admin@birthdaymessaging.com',
        action: 'auth.password_changed',
        entity_type: 'admin_user',
        entity_id: '1',
        success: true,
        ip: '127.0.0.1',
        user_agent: 'Mozilla/5.0',
        metadata: null,
        created_at: new Date(now.getTime() - 5 * 60000).toISOString(),
      },
      {
        id: 7,
        actor_id: 'admin@birthdaymessaging.com',
        action: 'auth.login',
        entity_type: 'admin_user',
        entity_id: '1',
        success: true,
        ip: '127.0.0.1',
        user_agent: 'Mozilla/5.0',
        metadata: null,
        created_at: new Date(now.getTime() - 10 * 60000).toISOString(),
      },
      {
        id: 6,
        actor_id: 'editor@birthdaymessaging.com',
        action: 'people.create',
        entity_type: 'person',
        entity_id: '42',
        success: true,
        ip: '127.0.0.1',
        user_agent: 'Mozilla/5.0',
        metadata: { name: 'Tanki Rapulungoane' },
        created_at: new Date(now.getTime() - 30 * 60000).toISOString(),
      },
    ];
    let rows = sample.filter((e) => {
      if (query.action && e.action !== query.action) return false;
      if (query.actor_id && e.actor_id !== query.actor_id) return false;
      if (query.q && !e.action.includes(query.q) && !(e.actor_id ?? '').includes(query.q)) return false;
      return true;
    });
    rows = [...rows].sort((a, b) => b.created_at.localeCompare(a.created_at));
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const total = rows.length;
    const totalPages = total === 0 ? 0 : Math.ceil(total / limit);
    return {
      data: rows.slice((page - 1) * limit, page * limit),
      pagination: {
        total,
        page,
        pageSize: limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    };
  }

  // -------------------------------------------------------------------
  // UNIVERSITY PARTNERS (mock)
  // -------------------------------------------------------------------

  private computeRegionStats(regionId: number) {
    const countries = mockUniCountries.filter((c) => c.region_id === regionId && c.is_active && c.public_visible);
    const countryIds = new Set(countries.map((c) => c.id));
    const unis = mockUniUniversities.filter((u) => countryIds.has(u.country_id) && u.is_active && u.public_visible);
    return {
      country_count: countries.length,
      university_count: unis.length,
      student_count: unis.reduce((s, u) => s + (u.student_count ?? 0), 0),
    };
  }

  private computeCountryStats(countryId: number) {
    const unis = mockUniUniversities.filter((u) => u.country_id === countryId && u.is_active && u.public_visible);
    return {
      university_count: unis.length,
      student_count: unis.reduce((s, u) => s + (u.student_count ?? 0), 0),
    };
  }

  async getPublicRegions() {
    await simulateLatency();
    return mockUniRegions
      .filter((r) => r.is_active && r.public_visible)
      .sort((a, b) => a.display_order - b.display_order || a.name.localeCompare(b.name))
      .map((r) => ({ ...r, ...this.computeRegionStats(r.id) }));
  }

  async getPublicRegion(slug: string) {
    await simulateLatency();
    const region = mockUniRegions.find((r) => r.slug === slug && r.is_active && r.public_visible);
    if (!region) throw new AppApiError('Region not found.', 404, 'NOT_FOUND');
    const stats = this.computeRegionStats(region.id);
    const countries = mockUniCountries
      .filter((c) => c.region_id === region.id && c.is_active && c.public_visible)
      .sort((a, b) => a.display_order - b.display_order)
      .map((c) => ({ ...c, ...this.computeCountryStats(c.id) }));
    return { ...region, ...stats, countries };
  }

  async getPublicCountry(regionSlug: string, countrySlug: string) {
    await simulateLatency();
    const region = mockUniRegions.find((r) => r.slug === regionSlug && r.is_active && r.public_visible);
    if (!region) throw new AppApiError('Region not found.', 404, 'NOT_FOUND');
    const country = mockUniCountries.find(
      (c) => c.region_id === region.id && c.slug === countrySlug && c.is_active && c.public_visible
    );
    if (!country) throw new AppApiError('Country not found.', 404, 'NOT_FOUND');
    const stats = this.computeCountryStats(country.id);
    const universities = mockUniUniversities
      .filter((u) => u.country_id === country.id && u.is_active && u.public_visible)
      .sort((a, b) => a.display_order - b.display_order);
    return { ...country, ...stats, universities, region_name: region.name, region_slug: region.slug };
  }

  async getAdminRegions() {
    await simulateLatency();
    return [...mockUniRegions]
      .sort((a, b) => a.display_order - b.display_order || a.name.localeCompare(b.name))
      .map((r) => ({ ...r, ...this.computeRegionStats(r.id) }));
  }

  async getAdminCountries(regionId?: number) {
    await simulateLatency();
    let list = [...mockUniCountries];
    if (regionId) list = list.filter((c) => c.region_id === regionId);
    return list.sort((a, b) => a.display_order - b.display_order || a.name.localeCompare(b.name))
      .map((c) => ({ ...c, ...this.computeCountryStats(c.id) }));
  }

  async getAdminUniversities(countryId?: number) {
    await simulateLatency();
    let list = [...mockUniUniversities];
    if (countryId) list = list.filter((u) => u.country_id === countryId);
    return list.sort((a, b) => a.display_order - b.display_order || a.name.localeCompare(b.name));
  }

  async createUniRegion(data: Record<string, unknown>) {
    await simulateLatency();
    const id = mockUniRegions.length > 0 ? Math.max(...mockUniRegions.map((r) => r.id)) + 1 : 1;
    const slug = (data.name as string).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const now = new Date().toISOString();
    const region = { id, slug, country_count: 0, university_count: 0, student_count: 0, display_order: 0, is_active: true, public_visible: true, created_at: now, updated_at: now, ...data, name: (data.name as string).trim(), description: (data.description as string) || null };
    mockUniRegions.push(region);
    return region;
  }

  async updateUniRegion(id: number, data: Record<string, unknown>) {
    await simulateLatency();
    const idx = mockUniRegions.findIndex((r) => r.id === id);
    if (idx === -1) throw new AppApiError('Region not found.', 404, 'NOT_FOUND');
    mockUniRegions[idx] = { ...mockUniRegions[idx], ...data, updated_at: new Date().toISOString() };
    return mockUniRegions[idx];
  }

  async createUniCountry(data: Record<string, unknown>) {
    await simulateLatency();
    const id = mockUniCountries.length > 0 ? Math.max(...mockUniCountries.map((c) => c.id)) + 1 : 1;
    const slug = (data.name as string).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const region = mockUniRegions.find((r) => r.id === data.region_id);
    const now = new Date().toISOString();
    const country = { id, region_id: data.region_id as number, region_name: region?.name || null, region_slug: region?.slug || null, university_count: 0, student_count: 0, display_order: 0, is_active: true, public_visible: true, created_at: now, updated_at: now, ...data, name: (data.name as string).trim(), description: (data.description as string) || null, iso2: (data.iso2 as string)?.toUpperCase() || null, iso3: (data.iso3 as string)?.toUpperCase() || null } as UniversityCountry;
    mockUniCountries.push(country);
    return country;
  }

  async updateUniCountry(id: number, data: Record<string, unknown>) {
    await simulateLatency();
    const idx = mockUniCountries.findIndex((c) => c.id === id);
    if (idx === -1) throw new AppApiError('Country not found.', 404, 'NOT_FOUND');
    mockUniCountries[idx] = { ...mockUniCountries[idx], ...data, updated_at: new Date().toISOString() };
    return mockUniCountries[idx];
  }

  async createUniPartner(data: Record<string, unknown>) {
    await simulateLatency();
    const id = mockUniUniversities.length > 0 ? Math.max(...mockUniUniversities.map((u) => u.id)) + 1 : 1;
    const slug = (data.name as string).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const country = mockUniCountries.find((c) => c.id === data.country_id);
    const now = new Date().toISOString();
    const uni = {
      id, slug, country_id: data.country_id as number, country_name: country?.name || null, country_slug: country?.slug || null,
      region_name: country?.region_name || null, region_slug: country?.region_slug || null,
      student_count: (data.student_count as number) ?? null, partnership_status: (data.partnership_status as string) || 'active',
      partnership_start_date: (data.partnership_start_date as string) || null, partnership_end_date: (data.partnership_end_date as string) || null,
      display_order: 0, is_active: true, public_visible: true, created_at: now, updated_at: now, ...data,
      name: (data.name as string).trim(), description: (data.description as string) || null,
      logo_url: (data.logo_url as string) || null, website_url: (data.website_url as string) || null,
      external_id: null, source_system: null,
    } as UniversityPartner;
    mockUniUniversities.push(uni);
    return uni;
  }

  async updateUniPartner(id: number, data: Record<string, unknown>) {
    await simulateLatency();
    const idx = mockUniUniversities.findIndex((u) => u.id === id);
    if (idx === -1) throw new AppApiError('University not found.', 404, 'NOT_FOUND');
    mockUniUniversities[idx] = { ...mockUniUniversities[idx], ...data, updated_at: new Date().toISOString() };
    return mockUniUniversities[idx];
  }
}

export const mockApiAdapter = new MockApiAdapter();
