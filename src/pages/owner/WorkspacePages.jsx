import { useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { Plus, Milk, ChartNoAxesCombined } from 'lucide-react'
import { PageHeading, Panel, DataTable, FormInput, Modal, LanguageToggle, DashboardCard } from '../../components/common/UI'
import { useDemo } from '../../context/DemoContext'
import { money, formatDate, salesSeries } from '../../data/demo'

export function SupplyPage() {
  const { suppliers, transactions, setTransactions, notify } = useDemo()
  const [params, setParams] = useSearchParams()
  const [open, setOpen] = useState(params.has('add'))
  function close() { setOpen(false); if (params.has('add')) { params.delete('add'); setParams(params,{replace:true}) } }
  function save(e) {
    e.preventDefault()
    const data = Object.fromEntries(new FormData(e.currentTarget))
    setTransactions(old => [{id:Date.now(), name:data.name, type:'Supplier', kind:'Milk supply', litres:Number(data.litres), rate:Number(data.rate), amount:Number(data.litres) * Number(data.rate), date:data.date}, ...old])
    close(); notify('Demo milk supply recorded.')
  }
  return <><PageHeading title="Milk supply" subtitle="Supplier milk collection · Demo records">
    <button className="primary-button" onClick={() => setOpen(true)}><Plus size={18}/>Record milk supply</button></PageHeading>
    <Panel title="Supply records"><DataTable rows={transactions.filter(r => r.kind === 'Milk supply')} columns={[{key:'name',label:'Supplier'}, {key:'litres',label:'Quantity',render:r => r.litres + ' L'}, {key:'rate',label:'Rate',render:r => money(r.rate)}, {key:'date',label:'Date',render:r => formatDate(r.date)}, {key:'amount',label:'Value',render:r => money(r.amount)}]}/></Panel>
    {open && <Modal title="Record demo milk supply" onClose={close}><form onSubmit={save}>
      <FormInput label="Supplier"><select name="name" required>{suppliers.map(s => <option key={s.id}>{s.name}</option>)}</select></FormInput>
      <FormInput label="Quantity (L)" name="litres" type="number" min="0.1" step="0.1" required/>
      <FormInput label="Rate (₹ / L)" name="rate" type="number" min="1" step="0.01" required/>
      <FormInput label="Date" name="date" type="date" defaultValue="2026-12-23" required/>
      <button className="primary-button" type="submit">Save demo supply</button></form></Modal>}
  </>
}
export function DeliveriesPage() {
  const { customers, deliveries } = useDemo()
  return <><PageHeading title="Deliveries" subtitle="Today’s delivery route · Demo data"/>
    <Panel title="Delivery route"><DataTable rows={deliveries.map(d => ({...customers.find(c => c.id === d.customerId), ...d}))} columns={[
      {key:'name',label:'Customer'}, {key:'address',label:'Address'}, {key:'quantity',label:'Milk',render:r => r.quantity + ' L'},
      {key:'shift',label:'Shift'}, {key:'status',label:'Status'},
    ]}/></Panel><Link className="text-link" to="/staff">Open delivery staff preview</Link></>
}
export function ReportsPage() {
  return <><PageHeading title="Reports" subtitle="Weekly overview · Demo data"/>
    <div className="simple-grid"><DashboardCard icon={Milk} label="Milk delivered this week" value={salesSeries.reduce((n,r) => n+r.delivery,0)} unit="L"/>
      <DashboardCard icon={ChartNoAxesCombined} label="Weekly sales" value={money(salesSeries.reduce((n,r) => n+r.sales,0))}/></div>
    <Panel title="Daily breakdown"><DataTable rows={salesSeries} columns={[{key:'day',label:'Day'}, {key:'delivery',label:'Delivered (L)'}, {key:'sales',label:'Sales',render:r => money(r.sales)}]}/></Panel></>
}
export function ExpensesPage() {
  const [rows, setRows] = useState([{id:1, name:'Delivery fuel', amount:850, date:'2026-12-22'}])
  const [open, setOpen] = useState(false)
  function save(e) {
    e.preventDefault()
    const data = Object.fromEntries(new FormData(e.currentTarget))
    setRows(old => [...old, {...data, id:Date.now(), amount:Number(data.amount)}]); setOpen(false)
  }
  return <><PageHeading title="Expenses" subtitle="Demo expense records"><button className="primary-button" onClick={() => setOpen(true)}><Plus size={18}/>Add expense</button></PageHeading>
    <Panel title="Expense records"><DataTable rows={rows} columns={[{key:'name',label:'Description'}, {key:'amount',label:'Amount',render:r => money(r.amount)}, {key:'date',label:'Date',render:r => formatDate(r.date)}]}/></Panel>
    {open && <Modal title="Add demo expense" onClose={() => setOpen(false)}><form onSubmit={save}>
      <FormInput label="Description" name="name" required maxLength={80}/><FormInput label="Amount (₹)" name="amount" type="number" min="1" required/>
      <FormInput label="Date" name="date" type="date" defaultValue="2026-12-23" required/><button className="primary-button">Save expense</button></form></Modal>}
  </>
}
export function SettingsPage() {
  return <><PageHeading title="Settings" subtitle="Workspace preferences · Demo mode"/>
    <Panel title="Language" subtitle="Choose the display language for supported screens."><LanguageToggle/></Panel>
    <Panel title="Workspace information"><div className="balance-row"><span>Business</span><strong>DairyFlow demo dairy</strong></div>
      <div className="balance-row"><span>Currency</span><strong>INR · ₹</strong></div><div className="balance-row"><span>Data storage</span><strong>Local PostgreSQL database</strong></div></Panel></>
}

