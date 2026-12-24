import React, { lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { DemoProvider } from './context/DemoContext'
import { Shell } from './components/layout/Shell'
import { LoadingState } from './components/common/UI'
import { Management } from './pages/owner/Management'
import { KhataPage, BillsPage } from './pages/owner/Ledgers'
import { SupplyPage, DeliveriesPage, ReportsPage, ExpensesPage, SettingsPage } from './pages/owner/WorkspacePages'
import { SupplierDashboard, CustomerDashboard, StaffDashboard } from './pages/roles/RoleDashboards'
import './styles/app.css'

const OwnerDashboard = lazy(() => import('./pages/owner/Dashboard').then(module => ({default:module.OwnerDashboard})))

createRoot(document.getElementById('root')).render(
  <BrowserRouter><DemoProvider><Suspense fallback={<LoadingState/>}><Routes><Route element={<Shell/>}>
    <Route index element={<OwnerDashboard/>}/>
    <Route path="customers" element={<Management type="Customer"/>}/>
    <Route path="suppliers" element={<Management type="Supplier"/>}/>
    <Route path="milk-supply" element={<SupplyPage/>}/>
    <Route path="deliveries" element={<DeliveriesPage/>}/>
    <Route path="khata" element={<KhataPage/>}/>
    <Route path="bills" element={<BillsPage/>}/>
    <Route path="reports" element={<ReportsPage/>}/>
    <Route path="expenses" element={<ExpensesPage/>}/>
    <Route path="settings" element={<SettingsPage/>}/>
    <Route path="supplier" element={<SupplierDashboard/>}/>
    <Route path="customer" element={<CustomerDashboard/>}/>
    <Route path="staff" element={<StaffDashboard/>}/>
    <Route path="*" element={<Navigate to="/" replace/>}/>
  </Route></Routes></Suspense></DemoProvider></BrowserRouter>
)
