import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import {
  Project,
  ProjectFile,
  Requirement,
  TestCase,
  TestRun,
  Defect,
  CodePatch,
  AiSuggestion,
  ReportArtifact,
  CreditLedger,
  PaymentInvoice,
  ExternalTransferAuth,
  DashboardOverview
} from '../models/models';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  // Use port 5000 or fallback relative path
  private baseUrl = 'http://localhost:5000/api';

  constructor(private http: HttpClient) {}

  // Dashboard Overview
  getDashboardOverview(projectId?: string): Observable<DashboardOverview> {
    let params = new HttpParams();
    if (projectId) params = params.set('projectId', projectId);
    return this.http.get<DashboardOverview>(`${this.baseUrl}/dashboard/overview`, { params });
  }

  // Projects
  getProjects(): Observable<Project[]> {
    return this.http.get<Project[]>(`${this.baseUrl}/projects`);
  }

  getProject(id: string): Observable<Project> {
    return this.http.get<Project>(`${this.baseUrl}/projects/${id}`);
  }

  createProject(name: string, description: string, techStack?: string): Observable<Project> {
    return this.http.post<Project>(`${this.baseUrl}/projects`, { name, description, techStack });
  }

  uploadZip(formData: FormData): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/projects/upload-zip`, formData);
  }

  getProjectFiles(projectId: string): Observable<ProjectFile[]> {
    return this.http.get<ProjectFile[]>(`${this.baseUrl}/projects/${projectId}/files`);
  }

  getFileContent(projectId: string, fileId: string): Observable<ProjectFile> {
    return this.http.get<ProjectFile>(`${this.baseUrl}/projects/${projectId}/files/${fileId}`);
  }

  // Requirements
  getRequirements(projectId?: string): Observable<Requirement[]> {
    let params = new HttpParams();
    if (projectId) params = params.set('projectId', projectId);
    return this.http.get<Requirement[]>(`${this.baseUrl}/requirements`, { params });
  }

  createRequirement(req: Partial<Requirement>): Observable<Requirement> {
    return this.http.post<Requirement>(`${this.baseUrl}/requirements`, req);
  }

  confirmRequirement(id: string): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/requirements/${id}/confirm`, {});
  }

  // Mapping Traceability
  getTraceabilityMatrix(projectId: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/mapping/${projectId}`);
  }

  // Test Plans
  getTestCases(projectId: string): Observable<TestCase[]> {
    return this.http.get<TestCase[]>(`${this.baseUrl}/testplans/${projectId}`);
  }

  createTestCase(tc: Partial<TestCase>): Observable<TestCase> {
    return this.http.post<TestCase>(`${this.baseUrl}/testplans`, tc);
  }

  approveTestCase(id: string): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/testplans/${id}/approve`, {});
  }

  rejectTestCase(id: string): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/testplans/${id}/reject`, {});
  }

  // Test Runs
  getTestRuns(projectId: string): Observable<TestRun[]> {
    return this.http.get<TestRun[]>(`${this.baseUrl}/testruns/${projectId}`);
  }

  getTestRunDetails(runId: string): Observable<TestRun> {
    return this.http.get<TestRun>(`${this.baseUrl}/testruns/run/${runId}`);
  }

  executeTestRun(projectId: string, testCaseIds?: string[]): Observable<TestRun> {
    return this.http.post<TestRun>(`${this.baseUrl}/testruns/execute`, { projectId, testCaseIds });
  }

  // Defects
  getDefects(projectId: string): Observable<Defect[]> {
    return this.http.get<Defect[]>(`${this.baseUrl}/defects/${projectId}`);
  }

  createDefect(defect: Partial<Defect>): Observable<Defect> {
    return this.http.post<Defect>(`${this.baseUrl}/defects`, defect);
  }

  updateRetestStatus(id: string, newStatus: number): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/defects/${id}/retest`, newStatus, {
      headers: { 'Content-Type': 'application/json' }
    });
  }

  // Code Changes (Patches)
  getCodePatches(projectId: string): Observable<CodePatch[]> {
    return this.http.get<CodePatch[]>(`${this.baseUrl}/codechanges/${projectId}`);
  }

  approvePatch(id: string): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/codechanges/${id}/approve`, {});
  }

  rejectPatch(id: string): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/codechanges/${id}/reject`, {});
  }

  rollbackPatch(id: string): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/codechanges/${id}/rollback`, {});
  }

  // AI Suggestions
  getAiSuggestions(projectId: string): Observable<AiSuggestion[]> {
    return this.http.get<AiSuggestion[]>(`${this.baseUrl}/aisuggestions/${projectId}`);
  }

  reviewAiSuggestion(id: string, decision: 'accept' | 'discard' | 'review'): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/aisuggestions/${id}/review?decision=${decision}`, {});
  }

  // Reports
  getReports(projectId: string): Observable<ReportArtifact[]> {
    return this.http.get<ReportArtifact[]>(`${this.baseUrl}/reports/${projectId}`);
  }

  generateReport(projectId: string, reportType?: string): Observable<ReportArtifact> {
    return this.http.post<ReportArtifact>(`${this.baseUrl}/reports/generate?projectId=${projectId}&reportType=${reportType || 'FullVerification'}`, {});
  }

  downloadReportUrl(id: string): string {
    return `${this.baseUrl}/reports/${id}/download`;
  }

  // Billing
  getBillingSummary(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/billing/summary`);
  }

  getCreditHistory(): Observable<CreditLedger[]> {
    return this.http.get<CreditLedger[]>(`${this.baseUrl}/billing/credits`);
  }

  getInvoices(): Observable<PaymentInvoice[]> {
    return this.http.get<PaymentInvoice[]>(`${this.baseUrl}/billing/invoices`);
  }

  purchaseCredits(amountInr: number, planTier?: string, paymentMethod = 'UPI'): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/billing/recharge`, { amountInr, planTier, paymentMethod });
  }

  // Security & Privacy
  getPrivacyMode(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/security/privacy-mode`);
  }

  getExternalTransfers(): Observable<ExternalTransferAuth[]> {
    return this.http.get<ExternalTransferAuth[]>(`${this.baseUrl}/security/transfers`);
  }

  authorizeTransfer(id: string): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/security/transfers/${id}/authorize`, {});
  }

  revokeTransfer(id: string): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/security/transfers/${id}/revoke`, {});
  }

  getSecurityAuditLogs(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/security/audit-logs`);
  }

  getAccessGrants(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/security/grants`);
  }

  // System Health
  getHealth(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/health`);
  }
}
