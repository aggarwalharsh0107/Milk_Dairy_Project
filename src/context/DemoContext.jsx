import { createContext, useContext, useState, useCallback, useEffect } from 'react'
import { initialCustomers, initialSuppliers, initialDeliveries, initialTransactions } from '../data/demo'

const DemoContext = createContext(null)
export function DemoProvider({ children }) {
  const [role, setRoleState] = useState('Owner')
  const [language, setLanguage] = useState('en')
  const [customers, setCustomers] = useState(initialCustomers)
  const [suppliers, setSuppliers] = useState(initialSuppliers)
  const [deliveries, setDeliveries] = useState(initialDeliveries)
  const [transactions, setTransactions] = useState(initialTransactions)
  const [paused, setPaused] = useState(false)
  const [notice, setNotice] = useState('')
  const [loaded, setLoaded] = useState(false)
  useEffect(() => {
    let active = true
    fetch('/api/state')
      .then(response => {
        if (!response.ok) throw new Error('Could not load saved data')
        return response.json()
      })
      .then(({ state }) => {
        if (!active || !state) return
        setCustomers(Array.isArray(state.customers) ? state.customers : initialCustomers)
        setSuppliers(Array.isArray(state.suppliers) ? state.suppliers : initialSuppliers)
        setDeliveries(Array.isArray(state.deliveries) ? state.deliveries : initialDeliveries)
        setTransactions(Array.isArray(state.transactions) ? state.transactions : initialTransactions)
      })
      .catch(error => console.error('DairyFlow could not load PostgreSQL data:', error))
      .finally(() => { if (active) setLoaded(true) })
    return () => { active = false }
  }, [])
  useEffect(() => {
    if (!loaded) return
    const timer = window.setTimeout(() => {
      fetch('/api/state', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customers, suppliers, deliveries, transactions }),
      }).then(response => {
        if (!response.ok) throw new Error('Could not save app data')
      }).catch(error => console.error('DairyFlow could not save PostgreSQL data:', error))
    }, 200)
    return () => window.clearTimeout(timer)
  }, [loaded, customers, suppliers, deliveries, transactions])
  const setRole = useCallback(next => {
    setRoleState(next)
    setLanguage(next === 'Supplier' ? 'hi' : 'en')
    setNotice('')
  }, [])
  function notify(message) {
    setNotice(message)
    window.clearTimeout(window.__dairyNoticeTimer)
    window.__dairyNoticeTimer = window.setTimeout(() => setNotice(''), 3500)
  }
  return <DemoContext.Provider value={{ role, setRole, language, setLanguage, customers, setCustomers, suppliers, setSuppliers, deliveries, setDeliveries, transactions, setTransactions, paused, setPaused, notice, notify }}>{children}</DemoContext.Provider>
}
export const useDemo = () => useContext(DemoContext)
