export class ConceptLinksService {
  async getLinks(certificationId: string) {
    // The user can later update these links to actual portal links or query from a DB.
    // We return a static set for now.
    return [
      { id: 'guide', title: 'Official Exam Guide', description: 'Review the complete breakdown of the exam syllabus, boundaries, and domains.', url: 'https://example.com/guide' },
      { id: 'arch', title: 'Architecture Deep Dive', description: 'In-depth portal covering best practices, network flows, and design principles.', url: 'https://example.com/arch' },
      { id: 'papers', title: 'Key Whitepapers', description: 'Curated list of technical whitepapers heavily referenced in standard exams.', url: 'https://example.com/papers' },
      { id: 'hands-on', title: 'Hands-on Sandbox', description: 'Access the live test environment to run experiments safely.', url: 'https://example.com/sandbox' }
    ];
  }
}
export const conceptLinksService = new ConceptLinksService();
