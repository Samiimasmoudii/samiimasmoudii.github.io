import type { Project } from './projects';

export const blogs: Project[] = [
  {
    name: 'I build faster than I can remember why',
    period: '2026 — Present',
    summary:
      'An open experiment: a home server, a few local AI models and a coding agent, all trying to record why my projects change.',
    tech: ['Local LLMs', 'llama.cpp', 'Qwen', 'Claude Code'],
    link: '/blogs/build-with-a-spine/',
  },
  {
    name: 'EdTech Fraud Risk-Scoring System',
    period: '2026',
    summary:
      'A daily risk-scoring engine that replaced manual, disconnected fraud review for an edtech platform — correlating signals from billing, payments, fraud-detection, and ticketing systems across ~10,000 accounts into a ranked, explainable risk list, with admin-tunable weighting and a simulation mode, on an ETL pipeline feeding analyst and admin dashboards. (Engineering write-up.)',
    tech: ['Retool', 'ETL', 'Amazon Redshift', 'Stripe', 'Chargebee', 'SIFT'],
    link: 'https://stackdrop.co/engineeringnotes/edtech-platform-fraud-risk-scoring-system',
  },
];
