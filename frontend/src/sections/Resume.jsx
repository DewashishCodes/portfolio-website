import content from '../content/content.json'

const { resumeUrl, name } = content.profile

export default function Resume() {
  return (
    // Phones often can't show a PDF inside a page; the link inside <object> covers them.
    <object data={`${resumeUrl}#view=FitH&toolbar=0`} type="application/pdf" aria-label={`${name}'s resume`} className="resume">
      <a href={resumeUrl}>Open my resume</a>
    </object>
  )
}
