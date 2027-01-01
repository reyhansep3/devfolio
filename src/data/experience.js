import raw from './experience.json'

export const experience = raw.experience.map((item) => ({
  id: item.id,
  jobTitle: item.job_title,
  jobName: item.job_name,
  date: item.date,
  status: item.status,
  jobExperience: item.job_experience,
  tools: item.tools,
}))
