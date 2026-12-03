export interface Project {
  id: string;
  name: string;
  description: string;
  techStack: string;
  currentVersion: string;
  status: string;
  storagePath?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectFile {
  id: string;
  projectId: string;
  relativePath: string;
  fileName: string;
  extension: string;
  sizeBytes: number;
  isDirectory: boolean;
  content: string;
  language: string;
  updatedAt: string;
}

export interface Requirement {
  id: string;
  projectId: string;
  code: string;
  title: string;
  description: string;
  acceptanceCriteria: string;
  priority: string;
  status: string;
  source: string;
  createdAt: string;
  updatedAt: string;
  mappings?: RequirementMapping[];
}

export interface RequirementMapping {
  id: string;
  projectId: string;
  requirementId: string;
  targetType: string;
  targetIdentifier: string;
  targetName: string;
  confidenceScore: number;
  evidenceText: string;
}

export interface TestCase {
  id: string;
  projectId: string;
  requirementId?: string;
  code: string;
  title: string;
  category: string;
  prerequisites: string;
  stepsJson: string;
  expectedResult: string;
  evidenceRequired: string;
  priority: string;
  reviewStatus: string;
  createdAt: string;
}

export interface TestRun {
  id: string;
  projectId: string;
  runNumber: number;
  triggeredBy: string;
  status: string;
  totalTests: number;
  passedTests: number;
  failedTests: number;
  blockedTests: number;
  skippedTests: number;
  startTime: string;
  endTime?: string;
  environmentInfo: string;
  logOutput: string;
  results?: TestResult[];
}

export interface TestResult {
  id: string;
  testRunId: string;
  testCaseId: string;
  testCaseCode: string;
  testCaseTitle: string;
  status: string;
  durationMs: number;
  expectedOutput: string;
  actualOutput: string;
  errorStackTrace?: string;
  sourceReference: string;
}

export interface Defect {
  id: string;
  projectId: string;
  testResultId?: string;
  code: string;
  title: string;
  severity: string;
  priority: string;
  reproductionSteps: string;
  actualResult: string;
  expectedResult: string;
  sourceLocation: string;
  retestStatus: string;
  isAiSuspicion: boolean;
  rootCauseAnalysis: string;
  createdAt: string;
}

export interface CodePatch {
  id: string;
  projectId: string;
  defectId?: string;
  changeSummary: string;
  affectedFilesJson: string;
  originalCode: string;
  proposedCode: string;
  unifiedDiff: string;
  riskImpactSummary: string;
  requiredTestsJson: string;
  status: string;
  approvedBy?: string;
  createdAt: string;
  appliedAt?: string;
}

export interface AiSuggestion {
  id: string;
  projectId: string;
  code: string;
  title: string;
  description: string;
  benefit: string;
  riskScore: number;
  effortScore: string;
  affectedRequirementsJson: string;
  suggestedAcceptanceCriteria: string;
  lifecycleStatus: string;
  createdAt: string;
}

export interface ReportArtifact {
  id: string;
  projectId: string;
  reportName: string;
  version: string;
  reportType: string;
  artifactFileName: string;
  artifactPath: string;
  fileSizeBytes: number;
  checksumSha256: string;
  status: string;
  verificationLimitations: string;
  createdAt: string;
}

export interface CreditLedger {
  id: string;
  userId: string;
  changeAmount: number;
  balanceAfter: number;
  transactionType: string;
  description: string;
  referenceId: string;
  createdAt: string;
}

export interface PaymentInvoice {
  id: string;
  userId: string;
  invoiceNumber: string;
  planTier: string;
  amountInr: number;
  taxAmountInr: number;
  totalAmountInr: number;
  paymentMethod: string;
  paymentStatus: string;
  paymentReference: string;
  gstNumber: string;
  createdAt: string;
}

export interface ExternalTransferAuth {
  id: string;
  projectId: string;
  providerName: string;
  modelName: string;
  purpose: string;
  dataCategories: string;
  codeScope: string;
  destination: string;
  retentionInfo: string;
  status: string;
  authorizedBy?: string;
  authorizedAt?: string;
  revokedAt?: string;
  createdAt: string;
}

export interface DashboardOverview {
  totalProjects: number;
  totalConfirmedRequirements: number;
  totalTestCases: number;
  testExecutionRate: number;
  openDefects: number;
  availableAiCredits: number;
  testResultsSummary: {
    totalPlanned: number;
    totalExecuted: number;
    passed: number;
    failed: number;
    blocked: number;
    notTested: number;
    cancelled: number;
  };
  defectsBySeverity: Array<{ severity: string; count: number }>;
  pendingActions: {
    pendingCodeChanges: number;
    pendingAiSuggestions: number;
    pendingRequirementReviews: number;
    pendingTestPlanApprovals: number;
  };
  recentProjects: Array<{
    id: string;
    name: string;
    techStack: string;
    currentVersion: string;
    lastModified: string;
    status: string;
  }>;
  recentReports: Array<{
    id: string;
    reportName: string;
    projectName: string;
    version: string;
    generatedAt: string;
    status: string;
    artifactExists: boolean;
    fileSizeBytes: number;
  }>;
  systemHealth: Array<{
    component: string;
    status: string;
    latency: string;
    details: string;
    lastCheckedAt: string;
  }>;
  privacyStatus: {
    mode: string;
    code: string;
    description: string;
    pendingAuthorizations: number;
    localExecutionAvailable: boolean;
  };
  recentActivity: Array<{
    id: string;
    actionType: string;
    title: string;
    description: string;
    status: string;
    entityId: string;
    projectId: string;
    timestamp: string;
  }>;
}
