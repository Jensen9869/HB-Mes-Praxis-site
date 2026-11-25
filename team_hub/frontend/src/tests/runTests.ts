/**
 * BM TeamHub Automated Integration & Contract Verification Test Suite
 */

import { mockApiAdapter } from '../api/mock/mockAdapter';
import { INITIAL_MOCK_TEAMS, INITIAL_MOCK_PEOPLE, INITIAL_MOCK_GROUPS } from '../api/mock/mockData';
import { getInitials } from '../lib/initials';

let passedTests = 0;
let failedTests = 0;

function assert(condition: boolean, testName: string, detail?: string) {
  if (condition) {
    console.log(`PASS: ${testName}`);
    passedTests++;
  } else {
    console.error(`FAIL: ${testName}${detail ? ` - ${detail}` : ''}`);
    failedTests++;
  }
}

async function runTestSuite() {
  console.log('====================================================');
  console.log('Running BM TeamHub Contract & Functionality Tests');
  console.log('====================================================\n');

  // Test 1: Baseline Seed Data Integrity
  assert(INITIAL_MOCK_TEAMS.length >= 9, 'Seed Data: Teams collection has at least 9 operational divisions');
  assert(INITIAL_MOCK_PEOPLE.length >= 10, 'Seed Data: People collection contains full member set');
  assert(INITIAL_MOCK_GROUPS.length >= 6, 'Seed Data: Sub-groups collection exists');

  // Test 2: Teams API Contract
  const teams = await mockApiAdapter.getTeams();
  assert(Array.isArray(teams), 'Teams API: getTeams returns an array');
  assert(teams[0].slug === 'web-development', 'Teams API: First team is Web Development');

  const webDevDetail = await mockApiAdapter.getTeam('web-development');
  assert(webDevDetail.name === 'Web Development', 'Teams API: getTeam(slug) returns detailed team');
  assert(Array.isArray(webDevDetail.groups) && webDevDetail.groups.length > 0, 'Teams API: Team detail includes sub-groups (Group A & Group B)');
  assert(webDevDetail.project_lead?.first_name === 'Tanki', 'Teams API: Team detail resolves Tanki Rapulungoane as Project Lead');

  // Test 3: Groups API Contract
  const groups = await mockApiAdapter.getGroups({ team_id: 'team-webdev' });
  assert(groups.length >= 2, 'Groups API: Web Development team has Group A and Group B');

  // Test 4: People Pagination & Filter Contract
  const paginatedResult = await mockApiAdapter.getPeople({ page: 1, limit: 5 });
  assert(paginatedResult.data.length === 5, 'People API: Returns exactly 5 records when limit=5');
  assert(paginatedResult.total >= 10, 'People API: Returns accurate total count');

  const associates = await mockApiAdapter.getPeople({ category: 'associates' });
  assert(associates.data.every((p) => p.category === 'associates'), 'People API: Filters accurately by category');

  // Test 5: Search Query Matching
  const searchResult = await mockApiAdapter.getPeople({ search: 'Tanki' });
  assert(searchResult.data.some((p) => p.first_name === 'Tanki'), 'Search API: Query "Tanki" matches Tanki Rapulungoane');

  const roleSearchResult = await mockApiAdapter.getPeople({ search: 'Architect' });
  assert(roleSearchResult.data.length > 0, 'Search API: Search by role "Architect" returns results');

  // Test 5b: Live search narrows as the query grows (debounced live-search contract)
  const broadSearchResult = await mockApiAdapter.getPeople({ search: 't' });
  const narrowSearchResult = await mockApiAdapter.getPeople({ search: 'Ts' });
  assert(broadSearchResult.data.some((p) => p.first_name === 'Tanki'), 'Search API: Case-insensitive query "t" matches Tanki Rapulungoane');
  assert(narrowSearchResult.data.length > 0, 'Search API: Narrowed query "Ts" still returns results');
  assert(narrowSearchResult.data.length <= broadSearchResult.data.length, 'Search API: Results narrow as the query grows ("t" has at least as many results as "Ts")');
  assert(narrowSearchResult.data.some((p) => p.first_name === 'Tsireletso'), 'Search API: Narrowed query "Ts" surfaces Tsireletso Thatho');
  const sameCaseSearch = await mockApiAdapter.getPeople({ search: 'Tanki' });
  assert(
    sameCaseSearch.data.length === (await mockApiAdapter.getPeople({ search: 'tanki' })).data.length,
    'Search API: Search is case-insensitive',
  );

  // Test 5c: A query for one member surfaces that member alone (not the full list)
  const lineoResult = await mockApiAdapter.getPeople({ search: 'Lineo' });
  assert(lineoResult.data.length === 1, 'Search API: "Lineo" returns exactly one result');
  assert(lineoResult.data[0]?.first_name === 'Lineo', 'Search API: "Lineo" surfaces Lineo M. alone');
  assert(
    (await mockApiAdapter.getPeople({ search: 'lineo' })).data.length === 1 &&
      (await mockApiAdapter.getPeople({ search: 'LINEo' })).data.length === 1,
    'Search API: Any casing of "lineo" returns the same single result',
  );

  // Test 5d: Team and group names are searchable, case-insensitively
  const teamNameSearch = await mockApiAdapter.getPeople({ search: 'web development' });
  assert(teamNameSearch.data.length > 0, 'Search API: Searching a team name ("web development") returns its members');
  assert(
    teamNameSearch.data.every((p) => p.team_name === 'Web Development'),
    'Search API: Team-name search only returns members of that team',
  );
  const groupNameSearch = await mockApiAdapter.getPeople({ search: 'group a' });
  assert(groupNameSearch.data.length > 0, 'Search API: Searching a group name ("group a") returns its members');
  assert(
    groupNameSearch.data.every((p) => p.group_name === 'Group A'),
    'Search API: Group-name search only returns members of that group',
  );

  // Test 6: Media Upload Contract
  const dummyFile = new File(['test image data'], 'sample.jpg', { type: 'image/jpeg' });
  const mediaResult = await mockApiAdapter.uploadMedia(dummyFile);
  assert(Boolean(mediaResult.url && mediaResult.id), 'Media API: uploadMedia returns valid media ID and URL');
  assert(
    mediaResult.url === `data:image/jpeg;base64,${btoa('test image data')}`,
    'Media API: uploadMedia returns the selected file contents rather than a placeholder image',
  );
  const savedMedia = await mockApiAdapter.getMedia(mediaResult.id);
  assert(savedMedia.url === mediaResult.url, 'Media API: uploaded image can be retrieved in the same session');

  // Test 7: Dashboard Statistics Contract
  const stats = await mockApiAdapter.getStats();
  assert(stats.totalTeams > 0, 'Dashboard API: Returns totalTeams count');
  assert(stats.totalPeople > 0, 'Dashboard API: Returns totalPeople count');
  assert(stats.activeMembers > 0, 'Dashboard API: Returns activeMembers count');

  // Test 8: Authentication Contract
  const authResult = await mockApiAdapter.login({ email: 'admin@birthdaymessaging.com' });
  const isMfaRequiredResponse = (r: typeof authResult): r is Extract<typeof authResult, { requiresMfa: true }> =>
    'requiresMfa' in r && r.requiresMfa === true;
  if (isMfaRequiredResponse(authResult)) {
    assert(false, 'Auth API: Mock admin does not require MFA by default');
  } else {
    assert(Boolean(authResult.token && authResult.user), 'Auth API: Login returns valid JWT token and user profile');
    assert(authResult.user.role === 'admin', 'Auth API: Returned user has admin privileges');
  }

  // Test 9: Initials Placeholder Contract (production spec section 23)
  assert(getInitials('Alex Dalley') === 'AD', 'Initials: Alex Dalley -> AD');
  assert(getInitials('Tsireletso Thatho') === 'TT', 'Initials: Tsireletso Thatho -> TT');
  assert(getInitials('Tanki') === 'TA', 'Initials: single word uses its first two letters');
  assert(getInitials('  jane   doe  ') === 'JD', 'Initials: extra whitespace is normalized');
  assert(getInitials('mary jane watson') === 'MW', 'Initials: middle names are ignored');
  assert(getInitials('') === '', 'Initials: empty name yields empty string');
  assert(getInitials(undefined) === '', 'Initials: undefined name yields empty string');

  // Alumni grouped directory contract (mock derivation, spec sections 8/10)
  const alumniDirectory = await mockApiAdapter.getAlumniGrouped();
  assert(
    Array.isArray(alumniDirectory.teams) && Array.isArray(alumniDirectory.unassigned),
    'Alumni API: grouped directory returns teams and unassigned collections',
  );
  assert(
    alumniDirectory.total === alumniDirectory.teams.reduce((n, g) => n + g.members.length, 0) + alumniDirectory.unassigned.length,
    'Alumni API: total equals members across all groups',
  );

  console.log('\n====================================================');
  console.log(`Test Execution Summary: ${passedTests} passed, ${failedTests} failed.`);
  console.log('====================================================');

  if (failedTests > 0) {
    process.exit(1);
  }
}

runTestSuite().catch((err) => {
  console.error('Fatal test runner error:', err);
  process.exit(1);
});
