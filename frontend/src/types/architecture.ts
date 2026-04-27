// ─────────────────────────────────────────────────────────────────
// DOMAIN TREE TYPES
// ─────────────────────────────────────────────────────────────────

export interface CompareTable {
  headers: string[];
  rows: string[][];
}

export interface ServiceNode {
  id: string;
  label: string;
  icon: string;
  desc: string;
  when: string[];
  not: string[];
  tips: string[];
  compare?: CompareTable;
  caseId?: string;
  topicId: string;
  domainId: string;
  // Extended detail fields
  features?: string[];      // Key capabilities / what the service does
  useCases?: string[];      // Real-world use cases
  limits?: string[];        // Limitations & constraints
  scope?: string;           // e.g. "Regional", "Global", "Regional + Global edge"
  scopeNotes?: string[];    // Scope / availability details
  quotas?: string[];        // Service quotas and hard limits
  tradeoffs?: string[];     // Key trade-offs to be aware of
}

export interface TopicNode {
  id: string;
  label: string;
  icon: string;
  serviceIds: string[];
  domainId: string;
}

export interface Domain {
  id: string;
  number: number;
  label: string;
  shortLabel: string;
  percentage: number;
  color: string;
  colorDim: string;
  icon: string;
  topics: TopicNode[];
}

// ─────────────────────────────────────────────────────────────────
// CASE STUDY TYPES
// ─────────────────────────────────────────────────────────────────

export interface OptionItem {
  label: string;
  correct: boolean;
  explanation: string;
}

export interface Scenario {
  context: string;
  question: string;
  options: OptionItem[];
  why?: string[];
  tip?: string;
  services?: string[];
}

export interface Architecture {
  diagram: string;
  summary: string;
  services: string[];
}

export interface CaseStudy {
  id: string;
  name: string;
  emoji: string;
  tagline: string;
  color: string;
  tags: string[];
  domainId: string;
  scenarios: Scenario[];
  architecture: Architecture;
}

// ─────────────────────────────────────────────────────────────────
// EXAM TRACKS
// ─────────────────────────────────────────────────────────────────

export interface ExamTrack {
  id: string;
  name: string;
  description: string;
  domainId: string;
  caseIds: string[];
  estimatedMinutes: number;
  difficultyLabel: 'Foundational' | 'Intermediate' | 'Advanced';
}

export interface FlatScenarioEntry {
  caseId: string;
  caseName: string;
  caseEmoji: string;
  scenarioIndex: number;
  totalInCase: number;
  scenario: Scenario;
}

export interface TrackSession {
  trackId: string;
  trackName: string;
  flatScenarios: FlatScenarioEntry[];
}

// ─────────────────────────────────────────────────────────────────
// QUICK REFERENCE
// ─────────────────────────────────────────────────────────────────

export interface QuickRefSection {
  title: string;
  rows: [string, string][];
}

// ─────────────────────────────────────────────────────────────────
// VIEW / NAVIGATION
// ─────────────────────────────────────────────────────────────────

export type ArchView = 'architecture' | 'tree' | 'cases' | 'quickref';
export type CasesSubView = 'grid' | 'player' | 'track-player';

// ─────────────────────────────────────────────────────────────────
// ARCHITECTURE VIEW DATA STRUCTURES
// ─────────────────────────────────────────────────────────────────

export interface ZoneDef {
  id: string;
  label: string;
  icon: string;
  accentVar: string;  // CSS variable name e.g. '--blue'
  dimVar: string;     // CSS variable name for dim version e.g. '--b-dim'
  serviceIds: string[];
}

export interface RowDef {
  id: string;
  spans?: number[];   // flex-grow per zone (defaults to 1 each)
  zones: ZoneDef[];
}

export interface DomainStat {
  label: string;
  color: string;
  pct: string;
}

// ─────────────────────────────────────────────────────────────────
// COMPLETE CERTIFICATION DATA
// ─────────────────────────────────────────────────────────────────

export interface CertificationData {
  id: string;
  name: string;
  provider: 'AWS' | 'Azure' | 'Google';
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  
  // Arch Diagram
  archRows: RowDef[];
  domainStats: DomainStat[];
  
  // Services & Domains
  services: Record<string, ServiceNode>;
  domains: Domain[];
  
  // Case Studies
  caseStudies: CaseStudy[];
  examTracks: ExamTrack[];
  
  // Quick Reference
  quickRefCards: QuickRefSection[];
}
