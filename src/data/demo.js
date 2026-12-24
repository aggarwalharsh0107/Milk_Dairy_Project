export const initialCustomers = [
  { id: 1, name: 'Ananya Sharma', phone: '9000000001', address: '12, Shanti Nagar, Pune', quantity: 2, rate: 64, shift: 'Morning', status: 'Active' },
  { id: 2, name: 'Rohit Patil', phone: '9000000002', address: '8, Ganesh Colony, Pune', quantity: 1.5, rate: 64, shift: 'Morning', status: 'Active' },
  { id: 3, name: 'Meera Kulkarni', phone: '9000000003', address: '24, Anand Park, Pune', quantity: 1, rate: 68, shift: 'Evening', status: 'Active' },
  { id: 4, name: 'Aarav Deshmukh', phone: '9000000004', address: '6, Lake View, Pune', quantity: 2, rate: 64, shift: 'Morning', status: 'Active' },
  { id: 5, name: 'Pooja Joshi', phone: '9000000005', address: '19, Green Enclave, Pune', quantity: 1, rate: 68, shift: 'Morning', status: 'Inactive' },
]
export const initialSuppliers = [
  { id: 1, name: 'Suresh Jadhav', phone: '9000000011', rate: 42, status: 'Active' },
  { id: 2, name: 'Kavita Pawar', phone: '9000000012', rate: 44, status: 'Active' },
  { id: 3, name: 'Mahesh More', phone: '9000000013', rate: 43, status: 'Active' },
]
export const initialDeliveries = [
  { id: 1, customerId: 1, status: 'Delivered' },
  { id: 2, customerId: 2, status: 'Pending' },
  { id: 3, customerId: 3, status: 'Pending' },
  { id: 4, customerId: 4, status: 'Skipped' },
]
export const initialTransactions = [
  { id: 1, name: 'Ananya Sharma', type: 'Customer', kind: 'Payment', amount: 2304, date: '2026-12-23' },
  { id: 2, name: 'Suresh Jadhav', type: 'Supplier', kind: 'Milk supply', amount: 5040, litres:120, rate:42, date: '2026-12-23' },
  { id: 3, name: 'Rohit Patil', type: 'Customer', kind: 'Payment', amount: 2880, date: '2026-12-22' },
  { id: 4, name: 'Kavita Pawar', type: 'Supplier', kind: 'Milk supply', amount: 3960, litres:90, rate:44, date: '2026-12-22' },
]
const balances = {
  Customer: [[2944,2304], [22080,9600], [15640,8020], [29400,16000], [0,0]],
  Supplier: [[38640,30000], [32000,26000], [18000,14440]],
}
export function accountBalance(record, type, transactions = []) {
  const [total, basePaid] = balances[type][record.id - 1] || [0,0]
  const extra = transactions.filter(t => t.type === type && t.name === record.name && t.kind === 'Demo payment').reduce((sum,t) => sum + t.amount, 0)
  const paid = basePaid + extra
  return { total, paid, pending:Math.max(0,total - paid) }
}
export const salesSeries = [
  { day: 'Mon', sales: 11200, delivery: 168 }, { day: 'Tue', sales: 12800, delivery: 182 },
  { day: 'Wed', sales: 11900, delivery: 175 }, { day: 'Thu', sales: 14200, delivery: 198 },
  { day: 'Fri', sales: 13500, delivery: 188 }, { day: 'Sat', sales: 15100, delivery: 210 },
  { day: 'Sun', sales: 12800, delivery: 184 },
]
export const money = value => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(value || 0)
export const formatDate = value => new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(value + 'T12:00:00'))
