import { createContext, useContext, useState, useCallback } from 'react'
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
