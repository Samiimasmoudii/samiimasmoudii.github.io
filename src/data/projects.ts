export interface Project {
  name: string;
  period: string;
  summary: string;
  tech: string[];
  link?: string;
}

export const projects: Project[] = [
  {
    name: 'Two-Way HR Time-Off Sync',
    period: '2026',
    summary:
      'A reconciliation engine that keeps employee leave in step across two HR platforms, replacing double data entry.',
    tech: ['Retool Workflows', 'Webhooks', 'JavaScript', 'PostgreSQL', 'REST APIs', 'Event Sourcing'],
  },
  {
    name: 'Job-Cache: Job Search & Assisted Apply',
    period: '2026 to Present',
    summary:
      'A free local tool that collects live job postings, ranks them against your CV and drafts cover letters. You stay the one who applies.',
    tech: ['Python', 'SQLite', 'Claude Code', 'JavaScript'],
    link: 'https://github.com/Samiimasmoudii/job-cache-oss',
  },
  {
    name: 'Flaky-Test Auto-Repair (Research)',
    period: 'Mar 2025 to Jul 2025',
    summary:
      "LLM-based classification and repair of flaky tests, benchmarked on 400 Maven projects at Concordia's DAS Lab. Graded Excellent.",
    tech: ['Python', 'Docker', 'Maven', 'LLM APIs'],
    link: 'https://github.com/Samiimasmoudii/FlakyTest-ML-LLM-Evaluation',
  },
  {
    name: 'Big-Data Real-Time Analytics Pipeline',
    period: 'Feb 2025 to Apr 2025',
    summary:
      'A Lambda architecture for real-time and batch cryptocurrency analytics, with Kafka, Spark Streaming and Cassandra.',
    tech: ['Java', 'Spark', 'Kafka', 'Cassandra'],
  },
  {
    name: 'Secure Cloud Storage with Facial Recognition',
    period: 'Dec 2023 to Apr 2024',
    summary:
      'Encrypted file storage with AES per file and facial-recognition access, over 95% accurate on 5,000 images.',
    tech: ['Python', 'TensorFlow', 'OpenCV'],
  },
];
