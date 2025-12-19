// lib/data.ts

import { Stream, StreamBlocker, HomeData, DeploymentItem, MilestoneItem, MetricItem, StreamHealth, DeliveryStatus } from '../types';

// Data structure mirroring the original select dropdown options
export const streamVersions: Record<Exclude<Stream, ''>, string[]> = {
  PRD: [
    'PRD 47.1.0 Replicate All',
    'PRD 47.3.0 LRA Logo Update',
    'PRD 47.3.1 PM1299, PM1291, PM1043',
    'PRD 47.2.0 PM Tickets (Batch 2)',
    'PRD 48.1 PM Tickets Batch 3',
    'PRD 48.0.0 Uploading of Deposit Slip',
    'PRD 48.2.0 PM430 + 46.0 Deferred Items (PRD-LIS Integration)',
    'PRD-GIS Integration',
    'PRD 47.0.0 Negative Certification',
    'PRD 47.0.1 Week 15',
    'PRD 47.0.2 Week 14',
  ],
  PCO: [
    'MUT 2.2',
    'PCO 9.10.0 - Auto Assignment SCPAS',
    'PCO 10.0.0 - GIS Upgrade+Enhancements+ PM Tickets',
    'MUT 3.0.0 - GIS Upgrade',
    'PCO 10.1.0 - OLRS + PDIS',
    'PCO PRD - GIS',
  ],
  OSS: ['OSS Project 1', 'OSS Project 2'],
  EIS: [
    'EIS 2.3.2 Day -1 Phase 1',
    'EIS 2.4 INC/TAT/ProcTran',
    'EIS 2.4.1 Log Extract',
    'EIS 2.4.2  Proc Prio with Thread ID',
    'EIS 2.4.3 SQL to DW (via Replication)',
    'EIS Live Support and Monitoring for MVP1, MVP3 Interim',
  ],
  FMIS: [
    'FMIS 3.7.0 Budget and Cashiering Reports', 
    'FMIS 3.8.0 Bug Fixes and Help Facilities',
    'FMIS 3.9.0 Integration with HRMS (Payroll)',
    'FMIS 3.10.0 Generation of List of Deposited Collection Summary (LDC) and Cash Receipts Journal (CRJ) reports under ADVS Module',
    'FMIS 3.11.0 Budget Module Backlogs',
    'FMIS 3.12.0 Accounting + Revenue Modules Backlogs',
  ],
  HRMS: ['HRMS 2.1.0', 'HRMS 2.2.0'],
  PRMS: ['PRMS 1.5.0'],
  PORTAL: ['PORTAL 3.0.0'],
  LIS: ['LIS 3.4.0', 'LIS 3.5.0'],
  OTHERS: ['Other Project 1', 'Other Project 2'],
};

// Data structure for the Blockers Summary (Left Sidebar)
export const streamBlockers: Record<Exclude<Stream, ''>, StreamBlocker> = {
  PRD: {
    total: 9,
    versions: {
      'PRD 47.1.0 Replicate All': 4,
      'PRD 47.3.0 LRA Logo Update': 3,
      'PRD 47.3.1 PM1299, PM1291, PM1043': 2,
    },
  },
  PCO: { total: 1, versions: { 'MUT 2.2': 1 } },
  OSS: { total: 0, versions: {} },
  EIS: {
    total: 3,
    versions: { 'EIS 2.3.2 Day -1 Phase 1': 2, 'EIS 2.4 INC/TAT/ProcTran': 1 },
  },
  FMIS: { total: 1, versions: { 'FMIS 3.9.0': 1 } },
  HRMS: { total: 0, versions: {} },
  PRMS: { total: 1, versions: { 'PRMS 1.5.0': 1 } },
  PORTAL: { total: 2, versions: { 'PORTAL 3.0.0': 2 } },
  LIS: { total: 1, versions: { 'LIS 3.4.0': 1 } },
  OTHERS: { total: 0, versions: {} },
};

// Data structure for the Home View charts
export const homeData: HomeData = {
  buildsPerStream: {
    PRD: { withCAIF: 8, withoutCAIF: 4 },
    PCO: { withCAIF: 5, withoutCAIF: 3 },
    OSS: { withCAIF: 3, withoutCAIF: 2 },
    EIS: { withCAIF: 4, withoutCAIF: 3 },
    FMIS: { withCAIF: 4, withoutCAIF: 2 },
    HRMS: { withCAIF: 3, withoutCAIF: 1 },
    PRMS: { withCAIF: 2, withoutCAIF: 1 },
    PORTAL: { withCAIF: 3, withoutCAIF: 1 },
    LIS: { withCAIF: 3, withoutCAIF: 2 },
    OTHERS: { withCAIF: 1, withoutCAIF: 1 },
  } as Record<Stream, { withCAIF: number; withoutCAIF: number }>,
  streamHealthStatus: {
    PRD: { todo: 15, inProgress: 8, done: 12 },
    PCO: { todo: 10, inProgress: 6, done: 8 },
    OSS: { todo: 5, inProgress: 3, done: 7 },
    EIS: { todo: 8, inProgress: 5, done: 6 },
    FMIS: { todo: 7, inProgress: 4, done: 9 },
    HRMS: { todo: 4, inProgress: 2, done: 5 },
    PRMS: { todo: 3, inProgress: 2, done: 4 },
    PORTAL: { todo: 6, inProgress: 3, done: 5 },
    LIS: { todo: 5, inProgress: 3, done: 6 },
    OTHERS: { todo: 2, inProgress: 1, done: 3 },
  } as Record<Stream, StreamHealth>,
  deliveryStatus: {
    PRD: { onTime: 4, delayed: 1 },
    PCO: { onTime: 2, delayed: 2 },
    OSS: { onTime: 2, delayed: 3 },
    EIS: { onTime: 1, delayed: 1 },
    FMIS: { onTime: 2, delayed: 4 },
    HRMS: { onTime: 4, delayed: 1 },
    PRMS: { onTime: 3, delayed: 2 },
    PORTAL: { onTime: 5, delayed: 1 },
    LIS: { onTime: 2, delayed: 1 },
    OTHERS: { onTime: 1, delayed: 0 },
  } as Record<Stream, DeliveryStatus>,
  blockersByStream: {
    PRD: 12, PCO: 1, OSS: 7, EIS: 3, FMIS: 1, HRMS: 0, PRMS: 1, PORTAL: 2, LIS: 1, OTHERS: 0,
  } as Record<Stream, number>,
};

// Data structure for the Right Sidebar - Upcoming Deployments
export const deploymentData: DeploymentItem[] = [
  { date: '16 Sep 2025', title: 'PHILARIS CO - MUT 2.2', status: 'red' },
  { date: '18 Sep 2025', title: 'CLRP 4.0.0', status: 'orange' },
  { date: '20 Sep 2025', title: 'FMIS 3.9.0', status: 'orange' },
  { date: '22 Sep 2025', title: 'LIS 3.4.0', status: 'green' },
];

// Data structure for the Right Sidebar - Deployed Projects
export const deployedData: DeploymentItem[] = [
  { date: '20 Sep 2025', title: 'PRD 47.3.0', status: 'green' },
  { date: '5 Sep 2025', title: 'PCO 9.9.0', status: 'red', planned: '1 Sep 2025' },
  { date: '1 Sep 2025', title: 'OSS 3.2.0', status: 'red', planned: '28 Aug 2025' },
];

// Data structure for the History View - Milestones
export const projectMilestones: MilestoneItem[] = [
  {
    date: 'Sep 10, 2025',
    title: 'PRD 47.1.0 Deployment',
    desc: 'Successfully deployed to production environment',
  },
  {
    date: 'Sep 5, 2025',
    title: 'PRD 47.1.0 Release',
    desc: 'Completed all testing phases',
  },
  {
    date: 'Sep 1, 2025',
    title: 'PRD 47.1.0 Launch',
    desc: 'System went live with minimal issues',
  },
];

// Data structure for the History View - Metrics
export const projectMetrics: MetricItem[] = [
  { label: 'Total Tasks Completed', value: '247' },
  { label: 'Average Sprint Velocity', value: '38.5' },
  { label: 'On-Time Delivery Rate', value: '87%' },
  { label: 'Bug Rate', value: '2.3%' },
];


// Sample Kanban data for PRD 47.1.0 Replicate All
export const kanbanData: Record<string, KanbanProjectData> = {
  'PRD 47.1.0 Replicate All': {
    teams: {
      QA: {
        todo: [
          {
            id: 'qa-1',
            title: 'Test Case Preparation',
            dates: '09/18/2025 — 09/20/2025',
            description: 'Create comprehensive test cases covering all functional requirements for the current sprint. Includes positive/negative test scenarios, boundary value analysis, and edge cases.',
            startDate: '09/18/2025',
            endDate: '09/20/2025',
            team: 'QA',
            status: 'todo'
          },
          {
            id: 'qa-2',
            title: 'Test Environment Setup',
            dates: '09/21/2025 — 09/22/2025',
            description: 'Set up and configure test environment with required databases, services, and test data.',
            startDate: '09/21/2025',
            endDate: '09/22/2025',
            team: 'QA',
            status: 'todo'
          }
        ],
        inProgress: [
          {
            id: 'qa-3',
            title: 'Regression Testing',
            dates: '09/18/2025 — 09/20/2025',
            description: 'Execute regression test suite to ensure new changes do not break existing functionality.',
            startDate: '09/18/2025',
            endDate: '09/20/2025',
            team: 'QA',
            status: 'inProgress'
          }
        ],
        done: [
          {
            id: 'qa-4',
            title: 'Unit Testing',
            dates: '09/18/2025 — 09/20/2025',
            description: 'Complete unit testing for all developed modules with 90% code coverage.',
            startDate: '09/18/2025',
            endDate: '09/20/2025',
            team: 'QA',
            status: 'done',
          }
        ]
      },
      BA: {
        todo: [
          {
            id: 'ba-1',
            title: 'Requirements Gathering',
            dates: '09/18/2025 — 09/20/2025',
            description: 'Collect and document detailed business requirements from stakeholders.',
            startDate: '09/18/2025',
            endDate: '09/20/2025',
            team: 'BA',
            status: 'to do',
          },
          {
            id: 'ba-2',
            title: 'Documentation',
            dates: '09/18/2025 — 09/20/2025',
            description: 'Prepare comprehensive documentation including functional specs and user stories.',
            startDate: '09/18/2025',
            endDate: '09/20/2025'
          }
        ],
        inProgress: [
          {
            id: 'ba-3',
            title: 'Requirement Analysis',
            dates: '09/18/2025 — 09/20/2025',
            description: 'Analyze gathered requirements for feasibility and technical implications.',
            startDate: '09/18/2025',
            endDate: '09/20/2025'
          }
        ],
        done: [
          {
            id: 'ba-4',
            title: 'Stakeholder Meetings',
            dates: '09/16/2025 — 09/17/2025',
            description: 'Conduct initial stakeholder meetings to understand project scope and objectives.',
            startDate: '09/16/2025',
            endDate: '09/17/2025'
          }
        ]
      },
      DEV: {
        todo: [
          {
            id: 'dev-1',
            title: 'Code Review',
            dates: '09/18/2025 — 09/20/2025',
            description: 'Review peer code submissions for quality, standards compliance, and best practices.',
            startDate: '09/18/2025',
            endDate: '09/20/2025'
          },
          {
            id: 'dev-2',
            title: 'Technical Design',
            dates: '09/21/2025 — 09/22/2025',
            description: 'Create detailed technical design documents and architecture diagrams.',
            startDate: '09/21/2025',
            endDate: '09/22/2025'
          }
        ],
        inProgress: [
          {
            id: 'dev-3',
            title: 'Feature Development',
            dates: '09/18/2025 — 09/20/2025',
            description: 'Develop core features based on requirement specifications.',
            startDate: '09/18/2025',
            endDate: '09/20/2025'
          },
          {
            id: 'dev-4',
            title: 'Bug Fixing',
            dates: '09/18/2025 — 09/20/2025',
            description: 'Address and resolve reported bugs from testing phase.',
            startDate: '09/18/2025',
            endDate: '09/20/2025'
          }
        ],
        done: [
          {
            id: 'dev-5',
            title: 'API Integration',
            dates: '09/18/2025 — 09/20/2025',
            description: 'Integrate with external APIs and third-party services.',
            startDate: '09/18/2025',
            endDate: '09/20/2025'
          }
        ]
      },
      PMO: {
        todo: [
          {
            id: 'pmo-1',
            title: 'Project Planning',
            dates: '09/18/2025 — 09/20/2025',
            description: 'Create detailed project plan with timelines, milestones, and resource allocation.',
            startDate: '09/18/2025',
            endDate: '09/20/2025'
          },
          {
            id: 'pmo-2',
            title: 'Risk Assessment',
            dates: '09/18/2025 — 09/20/2025',
            description: 'Identify potential risks and create mitigation strategies.',
            startDate: '09/18/2025',
            endDate: '09/20/2025'
          }
        ],
        inProgress: [
          {
            id: 'pmo-3',
            title: 'Progress Tracking',
            dates: '09/18/2025 — 09/20/2025',
            description: 'Monitor project progress against established milestones and timelines.',
            startDate: '09/18/2025',
            endDate: '09/20/2025'
          }
        ],
        done: [
          {
            id: 'pmo-4',
            title: 'Status Reporting',
            dates: '09/16/2025 — 09/17/2025',
            description: 'Prepare and distribute weekly status reports to stakeholders.',
            startDate: '09/16/2025',
            endDate: '09/17/2025'
          }
        ]
      }
    },
    issues: [
      {
        department: 'QA',
        blockers: 'Test environment not ready',
        risks: 'Medium - Timeline impact',
        mitigation: 'Using staging environment temporarily',
        helpNeeded: 'Infrastructure team support'
      },
      {
        department: 'QA',
        blockers: 'Staging environment unstable',
        risks: 'Medium - Flaky tests',
        mitigation: 'Running tests multiple times',
        helpNeeded: 'DevOps team assistance'
      },
      {
        department: 'QA', 
        blockers: 'Test data incomplete',
        risks: 'Medium - Coverage gaps',
        mitigation: 'Creating synthetic test data',
        helpNeeded: 'Database admin support'
      },
      {
        department: 'BA',
        blockers: 'Client feedback pending',
        risks: 'Low - Can proceed with assumptions',
        mitigation: 'Documenting assumptions for later validation',
        helpNeeded: 'Client communication'
      },
      {
        department: 'DEV',
        blockers: 'API documentation incomplete',
        risks: 'High - Development blocked',
        mitigation: 'Reverse engineering from existing APIs',
        helpNeeded: 'Technical documentation'
      },
      {
        department: 'PMO',
        blockers: 'Resource allocation issues',
        risks: 'Medium - Timeline impact',
        mitigation: 'Reprioritizing tasks within available resources',
        helpNeeded: 'Resource manager'
      }
    ]
  }
};