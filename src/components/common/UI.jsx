import { X, Inbox } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useDemo } from '../../context/DemoContext'
import { translate } from '../../translations/dictionary'

export function useT() {
  const { language } = useDemo()
  return key => translate(language, key)
}
export function DashboardCard({ icon: Icon, label, value, unit, tone = 'green', note }) {
  return <div className="metric-card">
    <span className={'metric-icon ' + tone}><Icon size={21} strokeWidth={1.8} /></span>
    <div className="metric-label">{label}</div>
    <div className="metric-value">{value}<span className="metric-unit">{unit}</span></div>
    {note && <div className="metric-note">{note}</div>}
  </div>
}
export function StatusBadge({ status }) {
  const t = useT()
  const tone = ['Active', 'Delivered', 'Paid'].includes(status) ? 'good' : ['Pending', 'Partial'].includes(status) ? 'warm' : 'muted'
  return <span className={'badge ' + tone}><i />{t(status)}</span>
}
export function Modal({ title, onClose, children }) {
  const t = useT()
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return <dialog ref={ref} className="modal" onCancel={onClose} onClick={e => { if (e.target === e.currentTarget) onClose() }}>
    <div className="modal-heading"><h2>{t(title)}</h2><button className="icon-button" aria-label={t('Close dialog')} onClick={onClose}><X size={20}/></button></div>
    {children}
  </dialog>
}
export function FormInput({ label, children, ...props }) {
  const t = useT()
  return <label className="field"><span>{t(label)}</span>{children || <input {...props}/>}</label>
}
export function EmptyState({ children }) {
  const t = useT()
  return <div className="empty"><Inbox size={26}/><p>{t(children)}</p></div>
}
export function DataTable({ columns, rows }) {
  const t = useT()
  if (!rows.length) return <EmptyState>No matching records.</EmptyState>
  return <div className="table-wrap"><table><thead><tr>{columns.map(c => <th key={c.key}>{t(c.label)}</th>)}</tr></thead>
    <tbody>{rows.map((row, i) => <tr key={row.id ?? i}>{columns.map(c => <td key={c.key} data-label={t(c.label)}>{c.render ? c.render(row) : row[c.key]}</td>)}</tr>)}</tbody>
  </table></div>
}
export function PageHeading({ title, subtitle, children }) {
  const t = useT()
  return <div className="page-heading"><div><div className="eyebrow">{t('Workspace')}</div><h1>{t(title)}</h1>{subtitle && <p>{t(subtitle)}</p>}</div>{children}</div>
}
export function Panel({ title, subtitle, action, children, className = '' }) {
  const t = useT()
  return <section className={'panel ' + className}><div className="panel-heading"><div><h2>{t(title)}</h2>{subtitle && <p>{t(subtitle)}</p>}</div>{action}</div>{children}</section>
}
export function LoadingState() { return <div className="empty" role="status">Loading…</div> }
export function LanguageToggle() {
  const { language, setLanguage } = useDemo()
  return <div className="language-toggle" aria-label="Language">
    <button className={language === 'en' ? 'selected' : ''} onClick={() => setLanguage('en')}>EN</button>
    <button className={language === 'hi' ? 'selected' : ''} onClick={() => setLanguage('hi')}>हिं</button>
  </div>
}
