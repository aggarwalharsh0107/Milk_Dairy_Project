import { Milk, Truck, Droplet, IndianRupee, TrendingUp, Clock, HandCoins, Users, Tractor, Plus, ClipboardPlus, BookOpen, ChartNoAxesCombined, ArrowUpRight, ArrowRight, ReceiptText } from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts'
import { Link, useNavigate } from 'react-router-dom'
import { DashboardCard, Panel, DataTable, useT } from '../../components/common/UI'
import { HeroArt } from '../../components/dashboard/HeroArt'
import { salesSeries, money, formatDate, accountBalance } from '../../data/demo'
import { useDemo } from '../../context/DemoContext'

const actions = [
  ['Add customer', Users, '/customers?add=1'], ['Add supplier', Tractor, '/suppliers?add=1'],
  ['Record milk supply', ClipboardPlus, '/milk-supply?add=1'], ['Record payment', IndianRupee, '/khata?add=1'],
  ['View khata', BookOpen, '/khata'], ['View reports', ChartNoAxesCombined, '/reports'],
]
export function OwnerDashboard() {
  const t = useT()
  const { customers, suppliers, transactions } = useDemo()
  const navigate = useNavigate()
  const customerPending = customers.reduce((sum, r) => sum + accountBalance(r, 'Customer', transactions).pending, 0)
  const supplierPending = suppliers.reduce((sum, r) => sum + accountBalance(r, 'Supplier', transactions).pending, 0)
  const metrics = [
    [Milk, 'Today’s milk received', '420', 'L', 'green'], [Truck, 'Today’s milk delivered', '368', 'L', 'mint'],
    [Droplet, 'Remaining stock', '52', 'L', 'blue'], [IndianRupee, 'Today’s sales', money(23552), '', 'orange'],
    [TrendingUp, 'Monthly sales', money(684320), '', 'green'], [Clock, 'Customer pending', money(customerPending), '', 'orange'],
    [HandCoins, 'Supplier pending', money(supplierPending), '', 'orange'], [Users, 'Active customers', customers.filter(c => c.status === 'Active').length, '', 'mint'],
    [Tractor, 'Active suppliers', suppliers.filter(c => c.status === 'Active').length, '', 'mint'],
  ]
  return <>
    <section className="welcome">
      <div><div className="welcome-kicker"><span/> {t('Owner')}</div><h1>{t('Dairy dashboard')}</h1>
        <p>{t('Your daily milk operations at a glance.')}</p></div>
      <HeroArt/>
    </section>
    <div className="section-heading"><div><div className="eyebrow">{t('AT A GLANCE')}</div><h2>{t('Business summary')}</h2></div><span className="date-pill">23 Dec 2026 · Demo</span></div>
    <div className="metrics-grid">{metrics.map(([icon, label, value, unit, tone]) =>
      <DashboardCard key={label} {...{ icon, unit, tone }} label={t(label)} value={value}/>)}</div>
    <div className="dashboard-charts">
      <Panel title={t('Daily milk sales')} subtitle="Sales value · last 7 days" action={<span className="chart-chip">7 days</span>}>
        <div className="chart"><ResponsiveContainer width="100%" height="100%"><AreaChart data={salesSeries} margin={{ left: 0, right: 10, top: 12, bottom: 0 }}>
          <defs><linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#3aa36c" stopOpacity=".28"/><stop offset="100%" stopColor="#3aa36c" stopOpacity=".02"/></linearGradient></defs>
          <CartesianGrid strokeDasharray="3 4" vertical={false} stroke="#e6eee8"/><XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fontSize: 11, fill: '#687a70'}}/>
          <YAxis axisLine={false} tickLine={false} tick={{fontSize: 11, fill: '#687a70'}} tickFormatter={v => '₹' + v / 1000 + 'k'} width={43}/>
          <Tooltip formatter={v => [money(v), 'Sales']}/><Area type="monotone" dataKey="sales" stroke="#16754b" strokeWidth={2.5} fill="url(#salesFill)"/>
        </AreaChart></ResponsiveContainer></div>
      </Panel>
      <Panel title={t('Weekly deliveries')} subtitle="Milk delivered · litres">
        <div className="chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={salesSeries} margin={{ left: 0, right: 8, top: 12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 4" vertical={false} stroke="#e6eee8"/><XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fontSize: 11, fill: '#687a70'}}/>
          <YAxis axisLine={false} tickLine={false} tick={{fontSize: 11, fill: '#687a70'}} width={32}/>
          <Tooltip formatter={v => [v + ' L', 'Delivered']}/><Bar dataKey="delivery" fill="#75b891" radius={[5,5,0,0]} maxBarSize={27}/>
        </BarChart></ResponsiveContainer></div>
      </Panel>
    </div>
    <Panel title={t('Quick actions')} subtitle="Common tasks for your dairy"><div className="action-grid">
      {actions.map(([label, Icon, path]) => <button key={label} className="action-tile" onClick={() => navigate(path)}><Icon size={20}/><span>{t(label)}</span><ArrowUpRight size={15}/></button>)}
    </div></Panel>
    <div className="dashboard-charts lower">
      <Panel title={t('Recent transactions')} action={<Link className="text-link" to="/khata">{t('View khata')} <ArrowRight size={15}/></Link>}>
        <DataTable rows={transactions.slice(0, 4)} columns={[
          {key:'name', label:'Name'}, {key:'kind', label:'Type'}, {key:'amount', label:'Amount', render:r => money(r.amount)},
          {key:'date', label:'Date', render:r => formatDate(r.date)},
        ]}/>
      </Panel>
      <Panel title={t('Pending payments')} subtitle="Outstanding demo balances">
        <div className="balance-row"><span><Users size={18}/> {t('Customers')}</span><strong>{money(customerPending)}</strong></div>
        <div className="balance-row"><span><Tractor size={18}/> {t('Suppliers')}</span><strong>{money(supplierPending)}</strong></div>
        <Link className="text-link" to="/khata">{t('Open digital khata')} <ArrowRight size={15}/></Link>
      </Panel>
    </div>
  </>
}
