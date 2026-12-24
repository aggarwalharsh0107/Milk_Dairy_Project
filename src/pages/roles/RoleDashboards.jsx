import { useState } from 'react'
import { Milk, CalendarDays, IndianRupee, Wallet, Clock, BookOpen, Volume2, Truck, CheckCircle2, SkipForward, Pause, Play, Download, MapPin } from 'lucide-react'
import { DashboardCard, PageHeading, Panel, DataTable, StatusBadge, Modal, FormInput, useT } from '../../components/common/UI'
import { useDemo } from '../../context/DemoContext'
import { money } from '../../data/demo'

export function SupplierDashboard() {
  const { language, notify } = useDemo()
  const t = useT()
  const [detail, setDetail] = useState(false)
  const cards = [[Milk, 'Today’s supply', '40 L'], [CalendarDays, 'Monthly supply', '920 L'], [IndianRupee, 'Total money', money(38640)], [Wallet, 'Money received', money(30000)], [Clock, 'Money pending', money(8640)]]
  function speak() {
    if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) { notify(t('Demo only') + ' · Speech is unavailable in this browser.'); return }
    const utterance = new SpeechSynthesisUtterance(t('Supplier speech'))
    utterance.lang = language === 'hi' ? 'hi-IN' : 'en-IN'
    utterance.onerror = () => notify('Speech is unavailable in this browser.')
    window.speechSynthesis.cancel()
    window.speechSynthesis.speak(utterance)
  }
  return <>
    <PageHeading title="Dashboard" subtitle="Supplier summary"/>
    <div className="simple-grid supplier-grid">{cards.map(([icon, label, value], i) => <DashboardCard key={label} {...{icon, value}} label={t(label)} tone={i === 4 ? 'orange' : 'green'}/>)}</div>
    <div className="large-actions"><button className="primary-button" onClick={() => setDetail(true)}><BookOpen size={21}/>{t('My account')}</button>
      <button className="secondary-button" onClick={speak}><Volume2 size={21}/>{t('Listen to my account')}</button></div>
    {detail && <Modal title={t('My account')} onClose={() => setDetail(false)}>
      <div className="balance-row"><span>{t('Total amount')}</span><strong>{money(38640)}</strong></div>
      <div className="balance-row"><span>{t('Amount paid')}</span><strong>{money(30000)}</strong></div>
      <div className="balance-row"><span>{t('Pending balance')}</span><strong>{money(8640)}</strong></div>
      <button className="secondary-button" onClick={() => setDetail(false)}>{t('Close')}</button>
    </Modal>}
  </>
}

export function CustomerDashboard() {
  const { paused, setPaused, notify } = useDemo()
  const t = useT()
  const [holiday, setHoliday] = useState(false)
  const [khata, setKhata] = useState(false)
  const [holidayDate, setHolidayDate] = useState('')
  const [savedHoliday, setSavedHoliday] = useState('')
  const cards = [[Milk, 'Today’s milk', '2 L'], [CalendarDays, 'Monthly consumption', '46 L'], [IndianRupee, 'Monthly bill', money(2944)], [Wallet, 'Pending balance', money(640)]]
  function download() {
    const blob = new Blob(['DairyFlow — DEMO BILL PREVIEW\nCustomer: Ananya Sharma\nMonth: December 2026\nMilk: 46 L\nCharges: INR 2,944\nPending: INR 640\n'], {type:'text/plain'})
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url; a.download = 'dairyflow-demo-bill.txt'; a.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    notify('Demo bill downloaded.')
  }
  return <>
    <PageHeading title="Customer dashboard" subtitle="Ananya Sharma · Demo account"/>
    <div className="simple-grid">{cards.map(([icon, label, value]) => <DashboardCard key={label} {...{icon, value}} label={t(label)}/>)}</div>
    <div className="delivery-banner"><Truck size={22}/><span>{t('Today’s delivery')}</span><StatusBadge status={paused ? 'Skipped' : 'Delivered'}/></div>
    <Panel title="Delivery controls" subtitle="Changes stay in this demo session."><div className="large-actions">
      <button className="secondary-button" onClick={() => { setPaused(true); notify('Demo delivery paused.') }}><Pause size={17}/>{t('Pause milk delivery')}</button>
      <button className="secondary-button" onClick={() => { setPaused(false); notify('Demo delivery resumed.') }}><Play size={17}/>{t('Resume milk delivery')}</button>
      <button className="secondary-button" onClick={() => setKhata(true)}><BookOpen size={17}/>{t('View my khata')}</button>
      <button className="secondary-button" onClick={download}><Download size={17}/>{t('Download monthly bill')}</button>
    </div></Panel>
    <div className="dashboard-charts">
      <Panel title="Delivery history"><DataTable rows={[{date:'23 Dec', quantity:'2 L', status:'Delivered'}, {date:'22 Dec', quantity:'2 L', status:'Delivered'}, {date:'21 Dec', quantity:'2 L', status:'Delivered'}]} columns={[{key:'date',label:'Date'}, {key:'quantity',label:'Milk'}, {key:'status',label:'Status',render:r => <StatusBadge status={r.status}/>} ]}/></Panel>
      <Panel title="Milk calendar" subtitle="December 2026"><div className="calendar-grid">
        {['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(day => <span className="calendar-day" key={day}>{day}</span>)}
        <span/>
        {Array.from({length:31}, (_,i) => i+1).map(d => <div key={d} className={d === 23 ? 'today' : ''}>
          <strong>{d}</strong><small>{d < 23 || (d === 23 && !paused) ? '2 L' : '—'}</small></div>)}
      </div></Panel>
    </div>
    <Panel title="Payment history"><DataTable rows={[{date:'15 Dec 2026', amount:2304, status:'Paid'}]} columns={[{key:'date',label:'Date'}, {key:'amount',label:'Amount',render:r => money(r.amount)}, {key:'status',label:'Status',render:r => <StatusBadge status={r.status}/>} ]}/></Panel>
    <Panel title="Milk holiday request" subtitle="Preview a holiday request in this demo."><button className="secondary-button" onClick={() => setHoliday(true)}><CalendarDays size={18}/>{t('Request holiday')}</button>
      {savedHoliday && <p className="muted-text">Demo request saved for {savedHoliday}</p>}</Panel>
    {holiday && <Modal title="Milk holiday request" onClose={() => setHoliday(false)}><form onSubmit={e => { e.preventDefault(); setSavedHoliday(holidayDate); setHoliday(false); notify('Demo holiday request saved for ' + holidayDate) }}>
      <FormInput label="Holiday date" type="date" value={holidayDate} onChange={e => setHolidayDate(e.target.value)} required/>
      <button className="primary-button" type="submit">Save demo request</button></form></Modal>}
    {khata && <Modal title="My khata · Demo" onClose={() => setKhata(false)}><div className="balance-row"><span>Monthly bill</span><strong>{money(2944)}</strong></div>
      <div className="balance-row"><span>Payments received</span><strong>{money(2304)}</strong></div><div className="balance-row"><span>Pending balance</span><strong>{money(640)}</strong></div></Modal>}
  </>
}

export function StaffDashboard() {
  const { customers, deliveries, setDeliveries, notify } = useDemo()
  const t = useT()
  const metrics = [[Truck,'Total deliveries',deliveries.length], [CheckCircle2,'Completed deliveries',deliveries.filter(d => d.status === 'Delivered').length], [Clock,'Pending deliveries',deliveries.filter(d => d.status === 'Pending').length], [SkipForward,'Skipped deliveries',deliveries.filter(d => d.status === 'Skipped').length]]
  function update(id, status) {
    setDeliveries(old => old.map(d => d.id === id ? {...d, status} : d))
    notify('Demo delivery marked ' + status.toLowerCase() + '.')
  }
  return <>
    <PageHeading title="Delivery dashboard" subtitle="Today’s route · Demo data"/>
    <div className="simple-grid">{metrics.map(([icon,label,value]) => <DashboardCard key={label} {...{icon,value}} label={t(label)}/>)}</div>
    <div className="section-heading"><h2>{t('Today’s deliveries')}</h2></div>
    <div className="delivery-list">{deliveries.map(d => {
      const c = customers.find(x => x.id === d.customerId)
      if (!c) return null
      return <article className="delivery-card" key={d.id}><div className="delivery-card-head"><h3>{c.name}</h3><StatusBadge status={d.status}/></div>
        <p><MapPin size={16}/>{c.address}</p><p><Milk size={16}/>{c.quantity} L · {t(c.shift)}</p>
        <div className="large-actions"><button className="primary-button" onClick={() => update(d.id,'Delivered')}>{t('Mark delivered')}</button>
          <button className="secondary-button" onClick={() => update(d.id,'Skipped')}>{t('Mark skipped')}</button></div>
      </article>
    })}</div>
  </>
}
