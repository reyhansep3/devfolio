import { seeCv } from '../lib/cv.js'

export default function ResumeButton({ compact = false, lightBackground = false }) {
  const classes = ['resume-btn', compact && 'resume-btn--compact', lightBackground && 'resume-btn--on-light']
    .filter(Boolean)
    .join(' ')
  return (
    <button type="button" className={classes} onClick={seeCv}>
      RESUME
    </button>
  )
}
