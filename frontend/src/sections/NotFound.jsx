import { Link } from '../ui'

export default function NotFound() {
  return (
    <div className="lost">
      <h1>Nothing is plugged in here.</h1>
      <p>This page doesn’t exist. It may have moved, or the link has a typo.</p>
      <Link to="/">Go home</Link>
    </div>
  )
}
