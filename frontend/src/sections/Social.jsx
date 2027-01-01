import content from '../content/content.json'
import { Ext, Icon } from '../ui'

export default function Social() {
  return (
    <ul className="social">
      {content.socials.map((s) => (
        <li key={s.platform}>
          <Ext href={s.url}><Icon name={s.icon} />{s.platform}<small>{s.handle}</small></Ext>
        </li>
      ))}
      <li><a className="long" href={`mailto:${content.contact.email}`}><Icon name="mail" />{content.contact.email}</a></li>
    </ul>
  )
}
