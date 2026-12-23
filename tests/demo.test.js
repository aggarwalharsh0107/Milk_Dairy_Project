import test from 'node:test'
import assert from 'node:assert/strict'
import { initialCustomers, initialSuppliers, initialDeliveries, accountBalance, money, formatDate } from '../src/data/demo.js'

test('demo deliveries reference existing customers', () => {
  for (const delivery of initialDeliveries) {
    assert.ok(initialCustomers.some(customer => customer.id === delivery.customerId))
    assert.ok(['Delivered', 'Pending', 'Skipped'].includes(delivery.status))
  }
})
test('demo account balances include local payments', () => {
  const customer = initialCustomers[0]
  assert.deepEqual(accountBalance(customer, 'Customer'), {total:2944, paid:2304, pending:640})
  const payments = [{name:customer.name, type:'Customer', kind:'Demo payment', amount:100}]
  assert.deepEqual(accountBalance(customer, 'Customer', payments), {total:2944, paid:2404, pending:540})
  assert.equal(accountBalance(initialSuppliers[0], 'Supplier', payments).pending, 8640)
})
test('new accounts begin with an empty demo ledger', () => {
  assert.deepEqual(accountBalance({id:99, name:'New customer'}, 'Customer'), {total:0, paid:0, pending:0})
})
test('Indian currency and demo dates are formatted for display', () => {
  assert.equal(money(684320), '₹6,84,320')
  assert.equal(formatDate('2026-12-23'), '23 Dec 2026')
})
