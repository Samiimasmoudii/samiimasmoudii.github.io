export interface SkillGroup {
  group: string;
  items: string[];
}

export const skills: SkillGroup[] = [
  {
    group: 'Programming',
    items: ['JavaScript', 'TypeScript', 'React', 'Node.js', 'Python', 'Java', 'PHP', 'SQL', 'PostgreSQL', 'REST APIs', 'Bash'],
  },
  {
    group: 'AI & Data',
    items: ['LLMs', 'Prompt Engineering', 'TensorFlow', 'Agentic Workflows', 'Spark', 'Kafka', 'Redshift', 'ETL Pipelines'],
  },
  {
    group: 'Infrastructure & Tools',
    items: ['Software Architecture', 'Retool', 'Docker', 'MCP Servers', 'Kubernetes', 'AWS', 'Git', 'Linux', 'Databricks'],
  },
];
