import { MdArrowBack } from 'react-icons/md'
import ThemeToggle from './ThemeToggle.jsx'
import './shell.css'

export default function DetailAppBar({ title, backLabel, onBack }) {
  return (
    <header className="detail-appbar">
      <button type="button" className="detail-appbar__back" aria-label={backLabel} title={backLabel} onClick={onBack}>
        <MdArrowBack size={24} />
      </button>
      <span className="detail-appbar__title">{title}</span>
      <div className="detail-appbar__action"><ThemeToggle /></div>
    </header>
  )
}
