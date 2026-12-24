import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Plus, ReceiptText } from 'lucide-react'
import { PageHeading, Panel, DataTable, StatusBadge, Modal, FormInput, useT } from '../../components/common/UI'
import { useDemo } from '../../context/DemoContext'
import { money, formatDate, accountBalance } from '../../data/demo'

export function KhataPage() {
  const t = useT()
  const { customers, suppliers, transactions, setTransactions, notify } = useDemo()
  const [params, setParams] = useSearchParams()
  const [tab, setTab] = useState('Customer')
  const [modal, setModal] = useState(params.get('add') ? 'payment' : '')
  const [selected, setSelected] = useState(null)
  const rows = (tab === 'Customer' ? customers : suppliers).map(r => ({...r, ...accountBalance(r, tab, transactions)}))
  function close() { setModal(''); if (params.has('add')) { params.delete('add'); setParams(params,{replace:true}) } }
  function save(e) {
    e.preventDefault()
    const data = Object.fromEntries(new FormData(e.currentTarget))
    setTransactions(old => [{id:Date.now(), name:data.name, type:tab, kind:'Demo payment', amount:Number(data.amount), date:'2026-12-23'}, ...old])
    close(); notify('Demo payment recorded.')
  }
  return <>
    <PageHeading title="Digital khata" subtitle="Demo ledger · Amounts are illustrative."><button className="primary-button" onClick={() => setModal('payment')}><Plus size={18}/>{t('Record payment')}</button></PageHeading>
    <Panel title="Ledger accounts"><div className="tabs">{['Customer','Supplier'].map(x => <button key={x} className={tab === x ? 'selected' : ''} onClick={() => setTab(x)}>{t(x + ' khata')}</button>)}</div>
      <DataTable rows={rows} columns={[{key:'name',label:'Name'}, ...[['total','Total amount'],['paid','Amount paid'],['pending','Pending balance']].map(([key,label]) => ({key,label,render:r => money(r[key])})),
        {key:'view',label:'',render:r => <button className="text-link" onClick={() => {setSelected(r);setModal('history')}}>{t('History')}</button>}]}/>
    </Panel>
    <Panel title="Transaction history"><DataTable rows={transactions.filter(r => r.type === tab)} columns={[{key:'name',label:'Name'}, {key:'kind',label:'Type'}, {key:'amount',label:'Amount',render:r => money(r.amount)}, {key:'date',label:'Date',render:r => formatDate(r.date)}]}/></Panel>
    {modal === 'payment' && <Modal title="Record demo payment" onClose={close}><form onSubmit={save}>
      <FormInput label="Account type"><select value={tab} onChange={e => setTab(e.target.value)}><option value="Customer">{t('Customer')}</option><option value="Supplier">{t('Supplier')}</option></select></FormInput>
      <FormInput label="Account"><select name="name">{(tab === 'Customer' ? customers : suppliers).map(r => <option key={r.id}>{r.name}</option>)}</select></FormInput>
      <FormInput label="Amount (₹)" name="amount" type="number" min="1" step="1" required/>
      <button className="primary-button" type="submit">{t('Save demo payment')}</button></form></Modal>}
    {modal === 'history' && selected && <Modal title={selected.name + ' · Khata'} onClose={close}>
      <div className="balance-row"><span>Total</span><strong>{money(selected.total)}</strong></div><div className="balance-row"><span>Paid</span><strong>{money(selected.paid)}</strong></div><div className="balance-row"><span>Pending</span><strong>{money(selected.pending)}</strong></div>
      <h3>Transaction history</h3>{transactions.filter(r => r.type === tab && r.name === selected.name).map(r => <div className="balance-row" key={r.id}><span>{r.kind} · {formatDate(r.date)}</span><strong>{money(r.amount)}</strong></div>)}
      {!transactions.some(r => r.type === tab && r.name === selected.name) && <p className="muted-text">No demo transactions yet.</p>}
    </Modal>}
  </>
}

export function BillsPage() {
  const t = useT()
  const { customers, notify } = useDemo()
  const [preview, setPreview] = useState(null)
  const rows = customers.filter(c => c.status === 'Active').map(c => {
    const litres = c.quantity * 23, charges = litres * c.rate, paid = Math.round(charges * .7), previous = 320
    return {...c, litres, charges, paid, previous, outstanding:charges + previous - paid}
  })
  return <>
    <PageHeading title="Monthly bills" subtitle="December 2026 · Preview calculations only. No bills are issued."/>
    <Panel title="Billing preview" action={<button className="primary-button" onClick={() => {setPreview(rows[0] || null); if (!rows.length) notify('No active customers.')}}><ReceiptText size={18}/>{t('Generate bill')}</button>}>
      <DataTable rows={rows} columns={[{key:'name',label:'Customer'}, {key:'month',label:'Month',render:() => 'Dec 2026'}, {key:'litres',label:'Milk',render:r => r.litres + ' L'},
        ...[['charges','Milk charges'],['paid','Payments'],['previous','Previous balance'],['outstanding','Outstanding']].map(([key,label]) => ({key,label,render:r => money(r[key])})),
        {key:'status',label:'Status',render:() => <StatusBadge status="Partial"/>}, {key:'preview',label:'',render:r => <button className="text-link" onClick={() => setPreview(r)}>{t('Preview')}</button>}]}/>
    </Panel>
    {preview && <Modal title="Demo bill preview" onClose={() => setPreview(null)}><h3>{preview.name}</h3>
      {[['Billing month','December 2026'],['Milk delivered',preview.litres + ' L'],['Milk charges',money(preview.charges)],['Payments received',money(preview.paid)],['Previous balance',money(preview.previous)],['Outstanding',money(preview.outstanding)]].map(([k,v]) => <div className="balance-row" key={k}><span>{k}</span><strong>{v}</strong></div>)}
      <p className="muted-text">Preview only. No bill has been issued.</p></Modal>}
  </>
}
