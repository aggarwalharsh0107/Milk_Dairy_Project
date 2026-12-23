import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Plus, Search, Eye, Pencil, BookOpen } from 'lucide-react'
import { PageHeading, Panel, DataTable, StatusBadge, Modal, FormInput, useT } from '../../components/common/UI'
import { useDemo } from '../../context/DemoContext'
import { money, accountBalance } from '../../data/demo'

export function Management({ type }) {
  const customer = type === 'Customer'
  const { customers, setCustomers, suppliers, setSuppliers, transactions, notify } = useDemo()
  const rows = customer ? customers : suppliers
  const setRows = customer ? setCustomers : setSuppliers
  const [params, setParams] = useSearchParams()
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(params.get('add') ? { mode:'add' } : null)
  const t = useT()
  function close() { setModal(null); if (params.has('add')) { params.delete('add'); setParams(params, {replace:true}) } }
  function save(e) {
    e.preventDefault()
    const data = Object.fromEntries(new FormData(e.currentTarget))
    const record = {...data, rate: Number(data.rate), ...(customer ? {quantity:Number(data.quantity)} : {})}
    if (modal.mode === 'edit') setRows(old => old.map(r => r.id === modal.row.id ? {...r, ...record} : r))
    else setRows(old => [...old, {...record, id:Math.max(0, ...old.map(r => r.id)) + 1}])
    close(); notify('Demo ' + type.toLowerCase() + ' saved.')
  }
  const row = modal?.row || {}
  const balance = accountBalance(row, 'Supplier', transactions)
  const filtered = rows.filter(r => (r.name + ' ' + r.phone).toLowerCase().includes(search.toLowerCase()))
  const columns = [
    {key:'name', label:'Name'}, {key:'phone',label:'Phone'},
    ...(customer ? [{key:'quantity', label:'Daily milk', render:r => r.quantity + ' L'}, {key:'shift',label:'Shift'}] : []),
    {key:'rate',label:'Rate / L',render:r => money(r.rate)}, {key:'status',label:'Status',render:r => <StatusBadge status={r.status}/>},
    {key:'actions',label:'Actions',render:r => <div className="inline-actions">
      <button className="icon-button" aria-label={'View ' + r.name} onClick={() => setModal({mode:'view',row:r})}><Eye size={18}/></button>
      <button className="icon-button" aria-label={'Edit ' + r.name} onClick={() => setModal({mode:'edit',row:r})}><Pencil size={17}/></button>
      {!customer && <button className="icon-button" aria-label={'Khata for ' + r.name} onClick={() => setModal({mode:'khata',row:r})}><BookOpen size={17}/></button>}
    </div>},
  ]
  return <>
    <PageHeading title={t(type + 's')} subtitle={'Manage ' + type.toLowerCase() + ' records · Demo data'}>
      <button className="primary-button" onClick={() => setModal({mode:'add'})}><Plus size={18}/>{t('Add ' + type.toLowerCase())}</button>
    </PageHeading>
    <Panel title={type + ' directory'}><div className="search-box"><Search size={18}/><input aria-label={t('Search ' + type.toLowerCase() + 's')} placeholder={t('Search ' + type.toLowerCase() + 's')} value={search} onChange={e => setSearch(e.target.value)}/></div>
      <DataTable rows={filtered} columns={columns}/></Panel>
    {modal && <Modal title={modal.mode === 'add' ? 'Add ' + type.toLowerCase() : modal.mode === 'edit' ? 'Edit ' + type.toLowerCase() : modal.mode === 'khata' ? 'Supplier khata · Demo' : type + ' details'} onClose={close}>
      {['add','edit'].includes(modal.mode) ? <form onSubmit={save} className="form-grid">
        <FormInput label="Name" name="name" defaultValue={row.name || ''} required maxLength={80}/>
        <FormInput label="Phone number" name="phone" type="tel" pattern="[0-9]{10}" title="Enter 10 digits" defaultValue={row.phone || ''} required/>
        {customer && <><FormInput label="Address" name="address" defaultValue={row.address || ''} required maxLength={160}/>
          <FormInput label="Daily milk (L)" name="quantity" type="number" min="0.1" step="0.1" defaultValue={row.quantity ?? 1} required/>
          <FormInput label="Delivery shift"><select name="shift" defaultValue={row.shift || 'Morning'}><option value="Morning">{t('Morning')}</option><option value="Evening">{t('Evening')}</option></select></FormInput></>}
        <FormInput label="Milk rate (₹ / L)" name="rate" type="number" min="1" step="0.01" defaultValue={row.rate ?? ''} required/>
        <FormInput label="Status"><select name="status" defaultValue={row.status || 'Active'}><option value="Active">{t('Active')}</option><option value="Inactive">{t('Inactive')}</option></select></FormInput>
        <div className="form-actions"><button type="button" className="secondary-button" onClick={close}>{t('Cancel')}</button><button className="primary-button" type="submit">{t('Save')}</button></div>
      </form> : modal.mode === 'khata' ? <><h3>{row.name}</h3><p className="muted-text">Illustrative supplier ledger</p>
        <div className="balance-row"><span>Total amount</span><strong>{money(balance.total)}</strong></div><div className="balance-row"><span>Amount paid</span><strong>{money(balance.paid)}</strong></div><div className="balance-row"><span>Pending balance</span><strong>{money(balance.pending)}</strong></div></>
        : <div>{Object.entries(row).filter(([k]) => k !== 'id').map(([k,v]) => <div className="balance-row" key={k}><span>{k[0].toUpperCase() + k.slice(1)}</span><strong>{v}</strong></div>)}</div>}
    </Modal>}
  </>
}
