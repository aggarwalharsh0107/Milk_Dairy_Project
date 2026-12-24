import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Users, Tractor, Milk, Truck, BookOpen, ReceiptText, ChartNoAxesCombined, Wallet, Settings, Menu, X, ChevronDown, PanelLeftClose, Droplets, FlaskConical, CalendarDays } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useDemo } from '../../context/DemoContext'
import { LanguageToggle, useT } from '../common/UI'

const ownerNav = [
  ['Dashboard', '/', LayoutDashboard], ['Customers', '/customers', Users], ['Suppliers', '/suppliers', Tractor],
  ['Milk Supply', '/milk-supply', Milk], ['Deliveries', '/deliveries', Truck], ['Digital Khata', '/khata', BookOpen],
  ['Monthly Bills', '/bills', ReceiptText], ['Reports', '/reports', ChartNoAxesCombined],
  ['Expenses', '/expenses', Wallet], ['Settings', '/settings', Settings],
]
const roleRoutes = { Owner: '/', Supplier: '/supplier', Customer: '/customer', 'Delivery Staff': '/staff' }
export function Shell() {
  const { role, setRole, notice } = useDemo()
  const t = useT()
  const navigate = useNavigate()
  const location = useLocation()
  const [drawer, setDrawer] = useState(false)
  useEffect(() => { setDrawer(false) }, [location.pathname])
  useEffect(() => {
    const routeRole = Object.entries(roleRoutes).find(([name, path]) => name !== 'Owner' && path === location.pathname)?.[0] || 'Owner'
    if (routeRole !== role) setRole(routeRole)
  }, [location.pathname, role, setRole])
  function switchRole(next) { navigate(roleRoutes[next]); setDrawer(false) }
  const nav = role === 'Owner' ? ownerNav : [['Dashboard', roleRoutes[role], LayoutDashboard]]
  const current = nav.find(([, path]) => path === location.pathname)?.[0] || 'Dashboard'
  return <div className="app-shell">
    {drawer && <button className="drawer-scrim" aria-label="Close navigation" onClick={() => setDrawer(false)}/>}
    <aside className={'sidebar ' + (drawer ? 'open' : '')}>
      <div className="brand"><div className="brand-mark"><Droplets size={26} fill="currentColor" strokeWidth={1.5}/></div>
        <div><strong>DairyFlow</strong><small>DAIRY MANAGEMENT</small></div>
        <button className="drawer-close icon-button" onClick={() => setDrawer(false)} aria-label="Close navigation"><X size={20}/></button>
      </div>
      <div className="nav-label">{t('Demo workspace')}</div>
      <nav aria-label="Main navigation">{nav.map(([label, path, Icon]) =>
        <NavLink end key={path} to={path} className={({ isActive }) => 'nav-link ' + (isActive ? 'active' : '')}>
          <Icon size={19} strokeWidth={1.8}/><span>{t(label)}</span>
        </NavLink>)}</nav>
      <div className="sidebar-bottom"><div className="sidebar-demo"><FlaskConical size={18}/><div><strong>{t('Demo workspace')}</strong><small>{t('Phase 1 · Sample data')}</small></div></div></div>
    </aside>
    <div className="main-column">
      <header className="topbar">
        <div className="breadcrumb"><button className="menu-button icon-button" aria-label="Open navigation" onClick={() => setDrawer(true)}><Menu size={22}/></button>
          <span>{t('Workspace')}</span><span className="crumb-divider">/</span><strong>{t(current)}</strong></div>
        <div className="header-controls">
          <LanguageToggle/>
          <label className="role-select"><span className="role-caption">{t('Demo role')}</span>
            <select aria-label="Demo role" value={role} onChange={e => switchRole(e.target.value)}>
              {Object.keys(roleRoutes).map(r => <option key={r} value={r}>{t(r)}</option>)}
            </select><ChevronDown size={15}/></label>
          <div className="avatar" aria-hidden="true">{role === 'Owner' ? 'DO' : role.slice(0, 2).toUpperCase()}</div>
        </div>
      </header>
      <main className="content"><Outlet/></main>
    </div>
    {notice && <div className="toast" role="status">{notice}</div>}
  </div>
}
