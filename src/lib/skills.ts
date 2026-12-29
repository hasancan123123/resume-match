export interface Skill {
  name: string
  /** Matched as whole words, ignoring case. */
  aliases?: string[]
  /** For names that are also ordinary words ("Go", "REST"): matched with exact case. */
  exact?: RegExp
}

/** Shorthand for skills whose only spelling is their name. */
const plain = (...names: string[]): Skill[] => names.map((name) => ({ name, aliases: [name] }))

export const SKILLS: Skill[] = [
  // Languages
  ...plain('Python', 'Kotlin', 'PHP', 'Scala', 'Dart', 'Elixir', 'MATLAB', 'Bash', 'Solidity'),
  { name: 'JavaScript', aliases: ['JavaScript', 'ES6'], exact: /JS/ },
  { name: 'TypeScript', aliases: ['TypeScript'] },
  { name: 'Java', aliases: ['Java'] },
  { name: 'C++', aliases: ['C++', 'cpp'] },
  { name: 'C#', aliases: ['C#', 'csharp'] },
  { name: 'C', exact: /C(?![-\s](?:level|suite))(?!\.)/ },
  { name: 'Go', aliases: ['Golang'], exact: /Go(?![-\s](?:to|live|beyond|above|ahead|the|for|further)\b)/ },
  { name: 'R', exact: /R(?![&.'’])/ },
  { name: 'Rust', exact: /Rust/ },
  { name: 'Ruby', aliases: ['Ruby', 'Ruby on Rails'] },
  { name: 'Swift', aliases: ['SwiftUI'], exact: /Swift/ },
  { name: 'SQL', aliases: ['SQL', 'T-SQL', 'PL/SQL'] },
  { name: 'HTML', aliases: ['HTML', 'HTML5'] },
  { name: 'CSS', aliases: ['CSS', 'CSS3'] },
  { name: 'Sass', aliases: ['SCSS'], exact: /Sass|SASS/ },

  // Frontend and mobile
  ...plain('React Native', 'Redux', 'Webpack', 'jQuery', 'Bootstrap', 'Flutter', 'Storybook', 'Svelte', 'GraphQL'),
  { name: 'React', aliases: ['React.js', 'ReactJS'], exact: /React/ },
  { name: 'Next.js', aliases: ['Next.js', 'NextJS'] },
  { name: 'Vue', aliases: ['Vue', 'Vue.js', 'VueJS'] },
  { name: 'Angular', aliases: ['Angular', 'AngularJS'] },
  { name: 'Tailwind CSS', aliases: ['Tailwind', 'Tailwind CSS', 'TailwindCSS'] },
  { name: 'Vite', exact: /Vite/ },
  { name: 'Accessibility', aliases: ['accessibility', 'a11y', 'WCAG', 'erişilebilirlik'] },
  { name: 'Responsive design', aliases: ['responsive design', 'responsive'] },

  // Backend and data stores
  ...plain('Django', 'Flask', 'FastAPI', 'Laravel', 'NestJS', 'Redis', 'MySQL', 'SQLite', 'Elasticsearch', 'Firebase', 'Supabase', 'RabbitMQ', 'gRPC'),
  { name: 'Node.js', aliases: ['Node.js', 'NodeJS'], exact: /Node/ },
  { name: 'Express', aliases: ['Express.js', 'ExpressJS'], exact: /Express/ },
  { name: 'Spring', aliases: ['Spring Boot'], exact: /Spring(?!\s\d)/ },
  { name: '.NET', aliases: ['.NET', 'ASP.NET', '.NET Core', 'ASP.NET Core', 'dotnet'] },
  { name: 'REST APIs', aliases: ['REST API', 'REST APIs', 'RESTful', 'RESTful API', 'RESTful APIs'], exact: /REST/ },
  { name: 'PostgreSQL', aliases: ['PostgreSQL', 'Postgres'] },
  { name: 'MongoDB', aliases: ['MongoDB', 'Mongo'] },
  { name: 'NoSQL', aliases: ['NoSQL'] },
  { name: 'Kafka', aliases: ['Kafka', 'Apache Kafka'] },
  { name: 'Microservices', aliases: ['microservice', 'microservices', 'mikroservis'] },

  // Cloud, delivery and quality
  ...plain('Docker', 'Terraform', 'Ansible', 'Jenkins', 'Linux', 'Jira', 'Playwright', 'Cypress', 'Selenium', 'Jest', 'Vitest', 'Grafana', 'Prometheus'),
  { name: 'Kubernetes', aliases: ['Kubernetes', 'k8s'] },
  { name: 'AWS', aliases: ['AWS', 'Amazon Web Services'] },
  { name: 'Azure', aliases: ['Azure'] },
  { name: 'Google Cloud', aliases: ['Google Cloud', 'GCP', 'Google Cloud Platform'] },
  { name: 'Git', aliases: ['Git'] },
  { name: 'GitHub', aliases: ['GitHub', 'GitHub Actions'] },
  { name: 'GitLab', aliases: ['GitLab'] },
  { name: 'CI/CD', aliases: ['CI/CD', 'continuous integration', 'continuous delivery', 'continuous deployment'] },
  { name: 'Unit testing', aliases: ['unit test', 'unit tests', 'unit testing', 'automated testing', 'automated tests', 'TDD', 'birim test'] },
  { name: 'Agile', aliases: ['agile', 'çevik'] },
  { name: 'Scrum', aliases: ['scrum'] },

  // Data
  ...plain('Pandas', 'NumPy', 'TensorFlow', 'PyTorch', 'Tableau', 'Power BI', 'Airflow', 'dbt', 'Snowflake', 'BigQuery'),
  { name: 'scikit-learn', aliases: ['scikit-learn', 'sklearn'] },
  { name: 'Spark', aliases: ['PySpark', 'Apache Spark'], exact: /Spark/ },
  { name: 'Machine learning', aliases: ['machine learning', 'makine öğrenmesi', 'makine öğrenimi'], exact: /ML/ },
  { name: 'Data analysis', aliases: ['data analysis', 'data analytics', 'veri analizi'] },
  { name: 'Excel', aliases: ['MS Excel', 'Microsoft Excel'], exact: /Excel/ },
  { name: 'LLMs', aliases: ['LLM', 'LLMs', 'large language models'] },

  // Design and working with people
  ...plain('Figma', 'Photoshop', 'SEO'),
  { name: 'UI/UX', aliases: ['UI/UX', 'UX/UI', 'UX design', 'UI design', 'user experience'] },
  { name: 'Communication', aliases: ['communication', 'communicate', 'iletişim', 'İletişim'] },
  { name: 'Teamwork', aliases: ['teamwork', 'team player', 'collaboration', 'collaborate', 'collaborated', 'takım çalışması', 'ekip çalışması'] },
  { name: 'Problem solving', aliases: ['problem solving', 'problem-solving', 'problem çözme'] },
  { name: 'Leadership', aliases: ['leadership', 'liderlik'] },
  { name: 'Mentoring', aliases: ['mentoring', 'mentored', 'mentorluk'] },
  { name: 'Project management', aliases: ['project management', 'proje yönetimi'] },
  { name: 'English', aliases: ['English', 'İngilizce', 'ingilizce'] },
]
