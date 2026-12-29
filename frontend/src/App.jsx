import React, { useEffect, useMemo, useRef, useState } from 'react'
import { toPng } from 'html-to-image'
import {
  LayoutDashboard, Users, ReceiptText, CreditCard, ChartNoAxesCombined,
  LogOut, Search, Plus, Bell, ChevronDown, ArrowUpRight, ArrowDownRight,
  CircleCheck, Clock3, AlertCircle, MoreHorizontal, Download, MessageCircle,
  CalendarDays, Filter, Menu, X, Wallet, TrendingUp, FileImage, Eye,
  Pencil, Trash2, Check, Smartphone, Store, Sparkles, ArrowRight, Send,
  Banknote, CalendarClock, BadgeCheck, CircleDollarSign
} from 'lucide-react'
import { apiRequest, loginApi, logoutApi } from './services/api'

const money = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(n || 0))
const dateID = (v) => new Date(v + 'T00:00:00').toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
const today = new Date().toISOString().slice(0, 10)
const seedCustomers = [
  { id: 1, name: 'Dina Maharani', phone: '6281212345678', address: 'Bogor, Jawa Barat' },
  { id: 2, name: 'Raka Pratama', phone: '6281398765432', address: 'Cibinong, Bogor' },
  { id: 3, name: 'Kedai Kopi Pojok', phone: '6285776543210', address: 'Depok, Jawa Barat' },
  { id: 4, name: 'Nadia Putri', phone: '6282211122233', address: 'Tanah Sareal, Bogor' },
]
const seedInvoices = [
  { id: 'INV-2609-001', customerId: 1, customer: 'Dina Maharani', phone: '6281212345678', note: 'Pesanan Rujak Cireng Original', qty: 10, price: 15000, total: 150000, paid: 150000, date: '2026-10-27', due: '2026-10-29', status: 'Lunas', payments: [{ amount: 150000, date: '2026-10-27', method: 'Transfer bank' }] },
  { id: 'INV-2609-002', customerId: 2, customer: 'Raka Pratama', phone: '6281398765432', note: 'Rujak Cireng Mix Pedas', qty: 8, price: 18000, total: 144000, paid: 50000, date: '2026-10-28', due: '2026-10-31', status: 'Dibayar sebagian', payments: [{ amount: 50000, date: '2026-10-28', method: 'QRIS' }] },
  { id: 'INV-2609-003', customerId: 3, customer: 'Kedai Kopi Pojok', phone: '6285776543210', note: 'Paket frozen cireng (isi 20)', qty: 15, price: 32000, total: 480000, paid: 0, date: '2026-10-29', due: '2026-11-02', status: 'Belum dibayar', payments: [] },
  { id: 'INV-2609-004', customerId: 4, customer: 'Nadia Putri', phone: '6282211122233', note: 'Rujak Cireng Original + sambal', qty: 5, price: 20000, total: 100000, paid: 0, date: '2026-10-30', due: '2026-10-30', status: 'Belum dibayar', payments: [] },
  { id: 'INV-2609-005', customerId: 1, customer: 'Dina Maharani', phone: '6281212345678', note: 'Pesanan acara keluarga', qty: 20, price: 15000, total: 300000, paid: 300000, date: '2026-10-20', due: '2026-10-23', status: 'Lunas', payments: [{ amount: 300000, date: '2026-10-20', method: 'Tunai' }] },
]

const navItems = [
  ['Dashboard', LayoutDashboard], ['Pelanggan', Users], ['Tagihan', ReceiptText],
  ['Pembayaran', CreditCard], ['Laporan', ChartNoAxesCombined],
]

const statusStyle = {
  'Lunas': 'bg-[#e3f3e7] text-[#287348]',
  'Belum dibayar': 'bg-[#fff0df] text-[#a9681e]',
  'Dibayar sebagian': 'bg-[#e9efff] text-[#536db5]',
  'Terlambat': 'bg-[#ffe8e6] text-[#bd5148]',
}

function getStatus(inv) {
  if (inv.paid >= inv.total) return 'Lunas'
  if (inv.paid > 0) return 'Dibayar sebagian'
  if (inv.due < today) return 'Terlambat'
  return 'Belum dibayar'
}

function Status({ value }) {
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold ${statusStyle[value] || statusStyle['Belum dibayar']}`}><span className="h-1.5 w-1.5 rounded-full bg-current" />{value}</span>
}

function Field({ label, children }) {
  return <label className="block"><span className="mb-1.5 block text-xs font-semibold text-[#718579]">{label}</span>{children}</label>
}

const inputClass = 'w-full rounded-xl border border-[#e1ebe2] bg-white px-3.5 py-3 text-sm text-[#234333] outline-none transition focus:border-[#75ad85] focus:ring-4 focus:ring-[#e3f1e6]'

function Modal({ title, subtitle, onClose, children, wide = false }) {
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#10291d]/40 p-4 backdrop-blur-sm" onMouseDown={e => e.target === e.currentTarget && onClose()}>
    <div className={`max-h-[92vh] w-full ${wide ? 'max-w-2xl' : 'max-w-lg'} overflow-y-auto rounded-[26px] bg-white p-6 shadow-2xl`}>
      <div className="mb-5 flex items-start justify-between gap-4"><div><h2 className="text-xl font-bold text-[#234333]">{title}</h2>{subtitle && <p className="mt-1 text-sm text-[#84958a]">{subtitle}</p>}</div><button onClick={onClose} className="rounded-xl bg-[#f1f6f1] p-2 text-[#557361] hover:bg-[#e7f0e8]"><X size={18} /></button></div>
      {children}
    </div>
  </div>
}

function Button({ children, onClick, variant = 'primary', className = '' }) {
  const styles = variant === 'secondary' ? 'border border-[#dce9de] bg-white text-[#315d43] hover:bg-[#f5faf5]' : variant === 'ghost' ? 'text-[#63806d] hover:bg-[#f0f6f1]' : 'bg-[#285d43] text-white shadow-sm hover:bg-[#1f4e37]'
  return <button onClick={onClick} className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${styles} ${className}`}>{children}</button>
}

function StatCard({ label, value, helper, icon: Icon, tone = 'green', trend }) {
  const tones = { green: 'bg-[#e5f2e7] text-[#35724b]', amber: 'bg-[#fff1df] text-[#b87931]', blue: 'bg-[#e9efff] text-[#6078b8]', dark: 'bg-[#e2eee5] text-[#285d43]' }
  return <div className="rounded-[22px] border border-[#e7eee7] bg-white p-5 shadow-[0_8px_28px_rgba(35,75,50,.035)]">
    <div className="flex items-center justify-between"><span className="text-sm font-medium text-[#75877b]">{label}</span><span className={`rounded-xl p-2.5 ${tones[tone]}`}><Icon size={19} /></span></div>
    <div className="mt-4 text-[25px] font-bold tracking-tight text-[#234333]">{value}</div>
    <div className="mt-2 flex items-center gap-1.5 text-xs text-[#92a096]">{trend && <span className="flex items-center text-[#4a9464]"><ArrowUpRight size={13} />{trend}</span>}{helper}</div>
  </div>
}

/* FORM LOGIN */
function LoginScreen({ onLogin }) {
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      await loginApi(identifier, password)
      onLogin()
    } catch (err) {
      setError(err.message || 'Login gagal. Periksa username dan password.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f4f8f3] p-4">
      <div className="w-full max-w-sm rounded-[28px] bg-white p-8 shadow-xl">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#285d43] text-white">
          <Store />
        </div>

        <h1 className="text-center text-2xl font-bold text-[#234333]">CirengFlow</h1>
        <p className="my-2 text-center text-sm text-[#829187]">
          Masuk ke akun pengelolaan invoice
        </p>

        <form onSubmit={submit} className="mt-6 space-y-4">
          <Field label="Username">
            <input
              required
              className={inputClass}
              value={identifier}
              onChange={e => setIdentifier(e.target.value)}
              placeholder="Masukkan username"
            />
          </Field>

          <Field label="Password">
            <input
              required
              type="password"
              className={inputClass}
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Masukkan password"
            />
          </Field>

          {error && (
            <p className="rounded-xl bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#285d43] px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"
          >
            {loading ? 'Memeriksa akun...' : 'Masuk'}
          </button>
        </form>
      </div>
    </div>
  )
}

/* APLIKASI UTAMA */
function App() {
  const [page, setPage] = useState('Dashboard')
  const [customers, setCustomers] = useState(() => JSON.parse(localStorage.getItem('rc_customers') || 'null') || seedCustomers)
  const [invoices, setInvoices] = useState(() => JSON.parse(localStorage.getItem('rc_invoices') || 'null') || seedInvoices)
  const [query, setQuery] = useState('')
  const [filterStatus, setFilterStatus] = useState('Semua status')
  const [modal, setModal] = useState(null)
  const [selected, setSelected] = useState(null)
  const [mobileNav, setMobileNav] = useState(false)
  const [toast, setToast] = useState('')
  const [loggedIn, setLoggedIn] = useState(false)
  const [checkingAuth, setCheckingAuth] = useState(true)
  const [period, setPeriod] = useState('Semua periode')
  const [reportInvoices, setReportInvoices] = useState([])
  const [reportSummary, setReportSummary] = useState(null)
  const receiptRef = useRef(null)

  useEffect(() => {
    const checkLogin = async () => {
      if (!localStorage.getItem('cirengflow_token')) {
        setCheckingAuth(false)
        return
      }

      try {
        await apiRequest('/auth/me')
        setLoggedIn(true)
      } catch {
        logoutApi()
        setLoggedIn(false)
      } finally {
        setCheckingAuth(false)
      }
    }

    checkLogin()
  }, [])

  useEffect(() => {
    if (!loggedIn) return

    const loadCustomers = async () => {
      try {
        const result = await apiRequest('/customers')
        setCustomers(result.data)
      } catch (error) {
        notify(error.message || 'Gagal memuat data pelanggan')
      }
    }

    loadCustomers()
  }, [loggedIn])

  useEffect(() => {
    if (!loggedIn) return

    const loadInvoices = async () => {
      try {
        const result = await apiRequest('/invoices')
        setInvoices(result.data)
      } catch (error) {
        notify(error.message || 'Gagal memuat data tagihan')
      }
    }

    loadInvoices()
  }, [loggedIn])

  useEffect(() => {
    if (!loggedIn) return

    const loadReport = async () => {
      try {
        const result = await apiRequest('/reports/summary?period=all')
        setReportInvoices(result.data.invoices)
        setReportSummary(result.data.summary)
      } catch (error) {
        notify(error.message || 'Gagal memuat laporan')
      }
    }

    loadReport()
  }, [loggedIn])

  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(''), 2600)
      return () => clearTimeout(t)
    }
  }, [toast])

  const total = invoices.reduce((s, i) => s + i.total, 0)
  const paid = invoices.reduce((s, i) => s + i.paid, 0)
  const remaining = total - paid
  const unpaid = invoices.filter(i => i.paid < i.total)
  const overdue = invoices.filter(i => i.paid < i.total && i.due < today)

  const filteredInvoices = useMemo(() => invoices.filter(i => {
    const q = query.toLowerCase()
    const match = i.id.toLowerCase().includes(q) || i.customer.toLowerCase().includes(q)
    const status = getStatus(i)
    return match && (filterStatus === 'Semua status' || status === filterStatus)
  }), [invoices, query, filterStatus])

  const notify = (s) => setToast(s)

  const saveCustomer = async (data) => {
    try {
      if (data.id) {
        const result = await apiRequest(`/customers/${data.id}`, {
          method: 'PUT',
          body: JSON.stringify(data),
        })

        setCustomers(old =>
          old.map(c => c.id === data.id ? result.data : c)
        )
      } else {
        const result = await apiRequest('/customers', {
          method: 'POST',
          body: JSON.stringify(data),
        })

        setCustomers(old => [...old, result.data])
      }

      setModal(null)
      notify('Data pelanggan berhasil disimpan')
    } catch (error) {
      notify(error.message || 'Gagal menyimpan data pelanggan')
    }
  }
  const saveInvoice = async (data) => {
    try {
      const result = await apiRequest('/invoices', {
        method: 'POST',
        body: JSON.stringify(data),
      })

      const inv = result.data

      setInvoices(old => [inv, ...old])
      setSelected(inv)
      setModal('receipt')
      notify('Tagihan berhasil dibuat')
    } catch (error) {
      notify(error.message || 'Gagal membuat tagihan')
    }
  }
  const addPayment = async (data) => {
    try {
      await apiRequest(`/invoices/${selected.id}/payments`, {
        method: 'POST',
        body: JSON.stringify({
          amount: Number(data.amount),
          date: data.date,
          method: data.method,
        }),
      })

      const result = await apiRequest('/invoices')
      const updated = result.data

      setInvoices(updated)
      setSelected(updated.find(i => String(i.id) === String(selected.id)) || null)
      setModal(null)
      notify('Pembayaran berhasil dicatat')
    } catch (error) {
      notify(error.message || 'Gagal mencatat pembayaran')
    }
  }

  const downloadReceipt = async (inv) => {
    const node = receiptRef.current
    if (!node) return

    try {
      const dataUrl = await toPng(node, { cacheBust: true, pixelRatio: 2, backgroundColor: '#ffffff' })
      const a = document.createElement('a')
      a.download = `${inv.id}.png`
      a.href = dataUrl
      a.click()
      notify('Struk PNG berhasil diunduh')
    } catch {
      notify('Gagal membuat gambar. Coba lagi.')
    }
  }

  const sendWhatsApp = (inv) => {
    const msg = `Halo ${inv.customer}, berikut tagihan Rujak Cireng.\nNomor: ${inv.id}\nTotal: ${money(inv.total)}\nSisa tagihan: ${money(inv.total - inv.paid)}\nJatuh tempo: ${dateID(inv.due)}.\nTerima kasih!`
    window.open(`https://wa.me/${(inv.phone || '').replace(/\D/g, '')}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer')
    notify('WhatsApp dibuka. Lampirkan gambar struk PNG secara manual.')
  }

  const openReceipt = (inv) => {
    setSelected(inv)
    setModal('receipt')
  }

  const openPayment = (inv) => {
    setSelected(inv)
    setModal('payment')
  }

  const nav = <div className="flex h-full flex-col">
    <div className="flex items-center gap-3 px-6 pb-9 pt-7">
      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#285d43] text-white shadow-lg shadow-[#285d43]/15"><Store size={22} /></div>
      <div>
        <div className="text-[17px] font-extrabold tracking-tight text-[#234333]">cireng<span className="text-[#78a982]">flow.</span></div>
        <div className="text-[10px] font-semibold uppercase tracking-[.18em] text-[#9aaa9e]">invoice workspace</div>
      </div>
    </div>

    <div className="px-4 text-[10px] font-bold uppercase tracking-[.16em] text-[#a1afa5]">Workspace</div>

    <nav className="mt-3 flex-1 space-y-1 px-3">
      {navItems.map(([label, Icon]) => (
        <button key={label} onClick={() => { setPage(label); setMobileNav(false) }} className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition ${page === label ? 'bg-[#e5f1e7] text-[#285d43]' : 'text-[#829187] hover:bg-[#f1f6f1] hover:text-[#315d43]'}`}>
          <Icon size={18} />{label}
          {label === 'Tagihan' && <span className="ml-auto rounded-full bg-white px-2 py-0.5 text-[10px] text-[#60836a]">{invoices.length}</span>}
        </button>
      ))}
    </nav>

    <div className="m-4 rounded-2xl bg-[#e8f2e9] p-4">
      <div className="mb-2 flex items-center gap-2 text-[#3b754e]"><Sparkles size={16} /><span className="text-xs font-bold">Ruang usaha</span></div>
      <p className="text-xs leading-relaxed text-[#668271]">Kelola tagihan dan pembayaran dalam satu tempat.</p>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white"><div className="h-full w-[72%] rounded-full bg-[#79aa83]" /></div>
      <div className="mt-1.5 text-[10px] text-[#82998a]">Workspace aktif</div>
    </div>

    <button
      onClick={() => {
        logoutApi()
        setLoggedIn(false)
      }}
      className="mx-4 mb-5 flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-[#87958b] hover:bg-[#f1f6f1]"
    >
      <LogOut size={17} />Keluar
    </button>
  </div>

  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f4f8f3]">
        <p className="text-sm text-[#63806d]">Memeriksa sesi login...</p>
      </div>
    )
  }

  if (!loggedIn) {
    return <LoginScreen onLogin={() => setLoggedIn(true)} />
  }

  return <div className="min-h-screen bg-[#f5f8f4]">
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] border-r border-[#e8eee8] bg-[#fbfdfb] lg:block">{nav}</aside>

    {mobileNav && <div className="fixed inset-0 z-40 lg:hidden">
      <div className="absolute inset-0 bg-black/30" onClick={() => setMobileNav(false)} />
      <aside className="absolute inset-y-0 left-0 w-[270px] bg-[#fbfdfb]">{nav}</aside>
    </div>}

    <main className="min-h-screen lg:pl-[248px]">
      <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-[#e8eee8] bg-[#fbfdfb]/90 px-5 backdrop-blur-xl sm:px-8">
        <div className="flex items-center gap-3">
          <button onClick={() => setMobileNav(true)} className="rounded-lg p-2 text-[#557361] lg:hidden"><Menu size={20} /></button>
          <div>
            <div className="text-[11px] font-medium text-[#9aaa9e]">Workspace / {page}</div>
            <h1 className="mt-0.5 text-lg font-bold text-[#234333]">{page}</h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 rounded-full border border-[#e6eee6] bg-white px-3 py-2 text-xs text-[#819186] sm:flex">
            <span className="h-2 w-2 rounded-full bg-[#75b184]" />
            {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </div>
          <button className="relative rounded-xl border border-[#e8eee8] bg-white p-2.5 text-[#668071]"><Bell size={17} /><span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#e99b58]" /></button>
          <div className="flex items-center gap-2 border-l border-[#e8eee8] pl-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#dcecdf] text-xs font-bold text-[#3a704c]">AD</div>
            <div className="hidden sm:block"><div className="text-xs font-bold text-[#365642]">Admin Rujak</div><div className="text-[10px] text-[#9aaa9e]">Pemilik usaha</div></div>
            <ChevronDown size={14} className="text-[#9aaa9e]" />
          </div>
        </div>
      </header>

      ```jsx

      <div className="mx-auto max-w-[1440px] p-5 sm:p-8">
        {page === 'Dashboard' && <Dashboard invoices={invoices} total={total} paid={paid} remaining={remaining} unpaid={unpaid} overdue={overdue} onCreate={() => setModal('invoice')} onReceipt={openReceipt} onPayment={openPayment} setPage={setPage} />}

        {page === 'Pelanggan' && <Customers customers={customers} invoices={invoices} onAdd={() => { setSelected(null); setModal('customer') }} onEdit={c => { setSelected(c); setModal('customer') }} onHistory={c => { setSelected(c); setPage('Riwayat pelanggan') }} query={query} setQuery={setQuery} />}

        {page === 'Riwayat pelanggan' && <CustomerHistory customer={selected} invoices={invoices} onBack={() => setPage('Pelanggan')} onReceipt={openReceipt} />}

        {page === 'Tagihan' && <Invoices invoices={filteredInvoices} query={query} setQuery={setQuery} filterStatus={filterStatus} setFilterStatus={setFilterStatus} onCreate={() => setModal('invoice')} onReceipt={openReceipt} onPayment={openPayment} onSend={sendWhatsApp} />}

        {page === 'Pembayaran' && <Payments invoices={invoices} onPayment={openPayment} onReceipt={openReceipt} />}

        {page === 'Laporan' && <Reports invoices={reportInvoices} total={reportSummary?.totalAmount || 0} paid={reportSummary?.totalPaid || 0} remaining={reportSummary?.totalRemaining || 0} overdue={reportInvoices.filter(i => i.status === 'Terlambat')} period={period} setPeriod={setPeriod} />}
      </div>
    </main>


    {modal === 'customer' && <CustomerModal customer={selected} onClose={() => setModal(null)} onSave={saveCustomer} />}
    {modal === 'invoice' && <InvoiceModal customers={customers} onClose={() => setModal(null)} onSave={saveInvoice} />}
    {modal === 'payment' && selected && <PaymentModal invoice={selected} onClose={() => setModal(null)} onSave={addPayment} />}
    {modal === 'receipt' && selected && <ReceiptModal invoice={invoices.find(i => i.id === selected.id) || selected} receiptRef={receiptRef} onClose={() => setModal(null)} onDownload={() => downloadReceipt(invoices.find(i => i.id === selected.id) || selected)} onSend={() => sendWhatsApp(invoices.find(i => i.id === selected.id) || selected)} />}
    {toast && <div className="fixed bottom-5 right-5 z-[70] flex items-center gap-2 rounded-xl bg-[#234c37] px-4 py-3 text-sm font-medium text-white shadow-xl"><CircleCheck size={17} />{toast}</div>}
  </div>
}

/* DASHBOARD */
function Dashboard({ invoices, total, paid, remaining, unpaid, overdue, onCreate, onReceipt, onPayment, setPage }) {
  const recent = [...invoices].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5)

  return <div className="space-y-7">
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-[#e7f2e8] px-3 py-1.5 text-[11px] font-bold text-[#568063]"><span className="h-1.5 w-1.5 rounded-full bg-[#75ae81]" />RINGKASAN USAHA</div>
        <h2 className="text-2xl font-extrabold tracking-tight text-[#234333] sm:text-[30px]">Selamat datang kembali 👋</h2>
        <p className="mt-1 text-sm text-[#84958a]">Pantau tagihan dan arus pembayaran Rujak Cireng hari ini.</p>
      </div>
      <Button onClick={onCreate}><Plus size={17} />Buat tagihan baru</Button>
    </div>

    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard label="Seluruh tagihan" value={invoices.length} helper="Invoice tercatat" icon={ReceiptText} tone="dark" />
      <StatCard label="Belum lunas" value={unpaid.length} helper="Perlu ditindaklanjuti" icon={Clock3} tone="amber" />
      <StatCard label="Sudah lunas" value={invoices.filter(i => i.paid >= i.total).length} helper="Tagihan terselesaikan" icon={CircleCheck} tone="green" />
      <StatCard label="Total pembayaran" value={money(paid)} helper="Dana telah diterima" icon={Wallet} tone="blue" />
    </div>

    <div className="grid gap-4 lg:grid-cols-[1.55fr_1fr]">
      <div className="rounded-[24px] bg-[#285d43] p-6 text-white shadow-[0_14px_35px_rgba(35,85,58,.15)] sm:p-7">
        <div className="flex items-start justify-between">
          <div>
            <div className="text-sm font-medium text-[#c1dac8]">Total sisa piutang</div>
            <div className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">{money(remaining)}</div>
            <div className="mt-2 text-xs text-[#c1dac8]">Akumulasi tagihan yang belum diterima</div>
          </div>
          <div className="rounded-2xl bg-white/10 p-3"><CircleDollarSign size={23} /></div>
        </div>
        <div className="mt-7 flex items-end justify-between border-t border-white/15 pt-4">
          <div><div className="text-xs text-[#c1dac8]">Nilai seluruh tagihan</div><div className="mt-1 text-lg font-bold">{money(total)}</div></div>
          <div className="text-right"><div className="text-xs text-[#c1dac8]">Pembayaran masuk</div><div className="mt-1 text-lg font-bold">{money(paid)}</div></div>
        </div>
      </div>

      <div className="rounded-[24px] border border-[#e7eee7] bg-white p-6">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-[#315641]">Perlu perhatian</h3>
          <span className="rounded-full bg-[#fff0df] px-2.5 py-1 text-[10px] font-bold text-[#a9681e]">{overdue.length} terlambat</span>
        </div>
        <div className="mt-5 space-y-4">
          {overdue.length ? overdue.slice(0, 3).map(i => (
            <div key={i.id} className="flex items-center justify-between gap-3">
              <div className="min-w-0"><div className="truncate text-sm font-semibold text-[#3c5a47]">{i.customer}</div><div className="mt-0.5 text-xs text-[#99a69d]">{i.id} · Jatuh tempo {dateID(i.due)}</div></div>
              <div className="shrink-0 text-right text-sm font-bold text-[#b56d35]">{money(i.total - i.paid)}</div>
            </div>
          )) : <div className="rounded-xl bg-[#f3f8f3] p-4 text-sm text-[#82958a]">Belum ada tagihan yang terlambat. Pertahankan!</div>}
        </div>
        <button onClick={() => setPage('Tagihan')} className="mt-5 flex items-center gap-1 text-xs font-bold text-[#4b815d]">Lihat semua tagihan <ArrowUpRight size={14} /></button>
      </div>
    </div>

    <div className="overflow-hidden rounded-[24px] border border-[#e7eee7] bg-white">
      <div className="flex items-center justify-between px-5 py-5 sm:px-6">
        <div><h3 className="font-bold text-[#315641]">Tagihan terbaru</h3><p className="mt-1 text-xs text-[#9aaa9e]">Aktivitas invoice yang baru dibuat</p></div>
        <button onClick={() => setPage('Tagihan')} className="text-xs font-bold text-[#4b815d]">Lihat semua <ArrowRight size={13} className="ml-1 inline" /></button>
      </div>
      <InvoiceTable invoices={recent} onReceipt={onReceipt} onPayment={onPayment} />
    </div>
  </div>
}

/* TABEL INVOICE */
function InvoiceTable({ invoices, onReceipt, onPayment }) {
  return <div className="overflow-x-auto">
    <table className="w-full min-w-[700px] text-left">
      <thead className="bg-[#f7faf7] text-[10px] font-bold uppercase tracking-wider text-[#9aaa9e]">
        <tr><th className="px-6 py-3">Nomor tagihan</th><th className="px-4 py-3">Pelanggan</th><th className="px-4 py-3">Tanggal</th><th className="px-4 py-3">Total</th><th className="px-4 py-3">Status</th><th className="px-6 py-3 text-right">Aksi</th></tr>
      </thead>
      <tbody className="divide-y divide-[#eff3ef]">
        {invoices.map(i => (
          <tr key={i.id} className="hover:bg-[#fbfdfb]">
            <td className="px-6 py-4"><div className="text-xs font-bold text-[#42644e]">{i.id}</div><div className="mt-1 text-[10px] text-[#a2aea5]">{i.note}</div></td>
            <td className="px-4 py-4 text-sm font-medium text-[#587060]">{i.customer}</td>
            <td className="px-4 py-4 text-xs text-[#84958a]">{dateID(i.date)}</td>
            <td className="px-4 py-4 text-sm font-bold text-[#3c5b46]">{money(i.total)}</td>
            <td className="px-4 py-4"><Status value={getStatus(i)} /></td>
            <td className="px-6 py-4"><div className="flex justify-end gap-1"><button title="Lihat struk" onClick={() => onReceipt(i)} className="rounded-lg p-2 text-[#72917b] hover:bg-[#edf5ee]"><Eye size={16} /></button>{i.paid < i.total && <button title="Catat pembayaran" onClick={() => onPayment(i)} className="rounded-lg p-2 text-[#72917b] hover:bg-[#edf5ee]"><CreditCard size={16} /></button>}</div></td>
          </tr>
        ))}
      </tbody>
    </table>
    {!invoices.length && <div className="p-10 text-center text-sm text-[#91a096]">Belum ada data tagihan.</div>}
  </div>
}

/* PELANGGAN */
function Customers({ customers, invoices, onAdd, onEdit, onHistory, query, setQuery }) {
  const rows = customers.filter(c => c.name.toLowerCase().includes(query.toLowerCase()) || c.phone.includes(query))

  return <div className="space-y-6">
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div><h2 className="text-2xl font-extrabold text-[#234333]">Data pelanggan</h2><p className="mt-1 text-sm text-[#84958a]">Simpan kontak pelanggan agar pengiriman tagihan tepat sasaran.</p></div>
      <Button onClick={onAdd}><Plus size={17} />Tambah pelanggan</Button>
    </div>

    <div className="rounded-[24px] border border-[#e7eee7] bg-white p-5">
      <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="relative w-full max-w-sm"><Search size={16} className="absolute left-3.5 top-3.5 text-[#9aaa9e]" /><input className={`${inputClass} pl-10`} placeholder="Cari nama atau WhatsApp..." value={query} onChange={e => setQuery(e.target.value)} /></div>
        <div className="text-xs text-[#94a298]">{rows.length} pelanggan terdaftar</div>
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {rows.map(c => {
          const count = invoices.filter(i => i.customerId === c.id).length
          return <div key={c.id} className="rounded-2xl border border-[#edf2ed] p-4 transition hover:border-[#c9dfcd] hover:shadow-sm">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e8f2e9] text-sm font-bold text-[#4b805b]">{c.name.split(' ').map(x => x[0]).slice(0, 2).join('')}</div>
                <div><div className="text-sm font-bold text-[#3a5b45]">{c.name}</div><div className="mt-0.5 text-xs text-[#94a298]">{c.phone}</div></div>
              </div>
              <button onClick={() => onEdit(c)} className="rounded-lg p-2 text-[#8ca092] hover:bg-[#f1f6f1]"><Pencil size={15} /></button>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-[#eff3ef] pt-3">
              <span className="text-xs text-[#94a298]">{count} invoice</span>
              <button onClick={() => onHistory(c)} className="text-xs font-bold text-[#4c805b]">Riwayat tagihan <ArrowUpRight size={13} className="inline" /></button>
            </div>
          </div>
        })}
      </div>
      {!rows.length && <p className="py-10 text-center text-sm text-[#91a096]">Pelanggan tidak ditemukan.</p>}
    </div>
  </div>
}

/* TAGIHAN */
function Invoices({ invoices, query, setQuery, filterStatus, setFilterStatus, onCreate, onReceipt, onPayment, onSend }) {
  return <div className="space-y-6">
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div><h2 className="text-2xl font-extrabold text-[#234333]">Semua tagihan</h2><p className="mt-1 text-sm text-[#84958a]">Kelola invoice, pantau status, dan kirim struk ke pelanggan.</p></div>
      <Button onClick={onCreate}><Plus size={17} />Buat tagihan</Button>
    </div>

    <div className="rounded-[24px] border border-[#e7eee7] bg-white p-5">
      <div className="mb-5 flex flex-col gap-3 md:flex-row">
        <div className="relative flex-1"><Search size={16} className="absolute left-3.5 top-3.5 text-[#9aaa9e]" /><input className={`${inputClass} pl-10`} placeholder="Cari nomor tagihan atau pelanggan..." value={query} onChange={e => setQuery(e.target.value)} /></div>
        <select className={`${inputClass} md:w-52`} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>{['Semua status', 'Belum dibayar', 'Dibayar sebagian', 'Lunas', 'Terlambat'].map(x => <option key={x}>{x}</option>)}</select>
      </div>
      <InvoiceTable invoices={invoices} onReceipt={onReceipt} onPayment={onPayment} />
      <div className="mt-4 flex items-center justify-between text-xs text-[#9aaa9e]"><span>Menampilkan {invoices.length} tagihan</span><span>Data tersimpan di perangkat ini</span></div>
    </div>
  </div>
}

/* PEMBAYARAN */
function Payments({ invoices, onPayment, onReceipt }) {
  const entries = invoices.flatMap(i => (i.payments || []).map(p => ({ ...p, invoice: i.id, customer: i.customer }))).sort((a, b) => b.date.localeCompare(a.date))

  return <div className="space-y-6">
    <div><h2 className="text-2xl font-extrabold text-[#234333]">Pembayaran</h2><p className="mt-1 text-sm text-[#84958a]">Catat pembayaran sebagian maupun pelunasan tagihan.</p></div>

    <div className="grid gap-4 sm:grid-cols-3">
      <StatCard label="Transaksi pembayaran" value={entries.length} helper="Catatan pembayaran masuk" icon={CreditCard} />
      <StatCard label="Total diterima" value={money(entries.reduce((s, p) => s + p.amount, 0))} helper="Akumulasi pembayaran" icon={Wallet} tone="green" />
      <StatCard label="Menunggu pembayaran" value={invoices.filter(i => i.paid < i.total).length} helper="Invoice belum lunas" icon={Clock3} tone="amber" />
    </div>

    <div className="rounded-[24px] border border-[#e7eee7] bg-white p-5">
      <h3 className="mb-4 font-bold text-[#315641]">Tagihan yang masih memiliki sisa</h3>
      <div className="divide-y divide-[#eff3ef]">
        {invoices.filter(i => i.paid < i.total).map(i => (
          <div key={i.id} className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center">
            <div><div className="text-sm font-bold text-[#42644e]">{i.customer}</div><div className="mt-1 text-xs text-[#9aaa9e]">{i.id} · Total {money(i.total)} · Terbayar {money(i.paid)}</div></div>
            <div className="flex items-center gap-3">
              <div className="text-right"><div className="text-sm font-bold text-[#b77937]">{money(i.total - i.paid)}</div><div className="text-[10px] text-[#9aaa9e]">Sisa tagihan</div></div>
              <Button variant="secondary" onClick={() => onPayment(i)}>Catat bayar</Button>
            </div>
          </div>
        ))}
      </div>
    </div>

    <div className="rounded-[24px] border border-[#e7eee7] bg-white p-5">
      <h3 className="mb-4 font-bold text-[#315641]">Riwayat pembayaran</h3>
      {entries.length ? <div className="overflow-x-auto">
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead className="bg-[#f7faf7] text-[10px] uppercase tracking-wider text-[#9aaa9e]"><tr><th className="p-3">Tanggal</th><th className="p-3">Pelanggan</th><th className="p-3">Invoice</th><th className="p-3">Metode</th><th className="p-3 text-right">Nominal</th></tr></thead>
          <tbody className="divide-y divide-[#eff3ef]">
            {entries.map((p, k) => <tr key={k}><td className="p-3 text-xs text-[#84958a]">{dateID(p.date)}</td><td className="p-3 font-medium text-[#587060]">{p.customer}</td><td className="p-3 text-xs font-semibold text-[#66816e]">{p.invoice}</td><td className="p-3 text-xs text-[#84958a]">{p.method}</td><td className="p-3 text-right font-bold text-[#3d6549]">{money(p.amount)}</td></tr>)}
          </tbody>
        </table>
      </div> : <p className="py-8 text-center text-sm text-[#91a096]">Belum ada pembayaran tercatat.</p>}
    </div>
  </div>
}

/* LAPORAN */
function Reports({ invoices, total, paid, remaining, overdue, period, setPeriod }) {
  const [start, setStart] = useState('2026-10-01')
  const [end, setEnd] = useState('2026-10-31')
  const rows = invoices.filter(i => period === 'Semua periode' || (i.date >= start && i.date <= end))
  const sum = rows.reduce((s, i) => s + i.total, 0)
  const received = rows.reduce((s, i) => s + i.paid, 0)

  const exportCsv = () => {
    const csv = [
      'Nomor Invoice,Pelanggan,Tanggal,Jatuh Tempo,Total,Dibayar,Sisa,Status',
      ...rows.map(i => [
        i.id,
        i.customer,
        i.date,
        i.due,
        i.total,
        i.paid,
        i.total - i.paid,
        getStatus(i)
      ].join(','))
    ].join('\n')

    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    a.download = 'laporan-tagihan.csv'
    a.click()
    URL.revokeObjectURL(a.href)
  }

  return <div className="space-y-6">
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div><h2 className="text-2xl font-extrabold text-[#234333]">Laporan usaha</h2><p className="mt-1 text-sm text-[#84958a]">Ringkasan tagihan, penerimaan, dan piutang.</p></div>
      <Button variant="secondary" onClick={exportCsv}><Download size={16} />Ekspor CSV</Button>
    </div>

    <div className="rounded-[22px] border border-[#e7eee7] bg-white p-5">
      <div className="mb-3 flex items-center gap-2 text-sm font-bold text-[#496a53]"><CalendarDays size={17} />Periode laporan</div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <select className={`${inputClass} sm:w-48`} value={period} onChange={e => setPeriod(e.target.value)}><option>Semua periode</option><option>Rentang tanggal</option></select>
        {period === 'Rentang tanggal' && <><input type="date" className={inputClass} value={start} onChange={e => setStart(e.target.value)} /><span className="text-xs text-[#9aaa9e]">sampai</span><input type="date" className={inputClass} value={end} onChange={e => setEnd(e.target.value)} /></>}
      </div>
    </div>

    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard label="Total tagihan" value={money(sum)} helper={`${rows.length} invoice`} icon={ReceiptText} />
      <StatCard label="Pembayaran diterima" value={money(received)} helper="Dana masuk" icon={Wallet} tone="green" />
      <StatCard label="Sisa piutang" value={money(sum - received)} helper="Belum diterima" icon={CircleDollarSign} tone="amber" />
      <StatCard label="Tagihan terlambat" value={overdue.filter(i => rows.some(r => r.id === i.id)).length} helper="Perlu ditindaklanjuti" icon={AlertCircle} tone="blue" />
    </div>

    <div className="rounded-[24px] border border-[#e7eee7] bg-white p-5">
      <h3 className="mb-4 font-bold text-[#315641]">Rincian laporan</h3>
      <InvoiceTable invoices={rows} onReceipt={() => { }} onPayment={() => { }} />
    </div>
  </div>
}

/* RIWAYAT PELANGGAN */
function CustomerHistory({ customer, invoices, onBack, onReceipt }) {
  const rows = invoices.filter(i => i.customerId === customer?.id)

  return <div className="space-y-5">
    <button onClick={onBack} className="text-sm font-semibold text-[#5d8067]">← Kembali ke pelanggan</button>
    <div className="rounded-[22px] border border-[#e7eee7] bg-white p-6">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e8f2e9] font-bold text-[#4b805b]">{customer?.name?.slice(0, 2).toUpperCase()}</div>
        <div><h2 className="text-xl font-bold text-[#315641]">{customer?.name}</h2><p className="text-sm text-[#8a9a8f]">{customer?.phone}</p></div>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-[#f4f8f3] p-4"><div className="text-xs text-[#84958a]">Jumlah invoice</div><div className="mt-1 text-xl font-bold text-[#315641]">{rows.length}</div></div>
        <div className="rounded-xl bg-[#f4f8f3] p-4"><div className="text-xs text-[#84958a]">Total transaksi</div><div className="mt-1 text-xl font-bold text-[#315641]">{money(rows.reduce((s, i) => s + i.total, 0))}</div></div>
      </div>
    </div>
    <div className="rounded-[22px] border border-[#e7eee7] bg-white p-5"><h3 className="mb-4 font-bold text-[#315641]">Riwayat tagihan</h3><InvoiceTable invoices={rows} onReceipt={onReceipt} onPayment={() => { }} /></div>
  </div>
}

/* MODAL PELANGGAN */
function CustomerModal({ customer, onClose, onSave }) {
  const [name, setName] = useState(customer?.name || '')
  const [phone, setPhone] = useState(customer?.phone || '')
  const [address, setAddress] = useState(customer?.address || '')

  return <Modal title={customer ? 'Ubah pelanggan' : 'Tambah pelanggan'} subtitle="Informasi kontak untuk pengiriman invoice." onClose={onClose}>
    <form onSubmit={e => { e.preventDefault(); onSave({ id: customer?.id, name, phone: phone.replace(/\D/g, ''), address }) }} className="space-y-4">
      <Field label="Nama pelanggan"><input required className={inputClass} value={name} onChange={e => setName(e.target.value)} placeholder="Contoh: Dina Maharani" /></Field>
      <Field label="Nomor WhatsApp"><input required className={inputClass} value={phone} onChange={e => setPhone(e.target.value)} placeholder="62812xxxxxxxx" /></Field>
      <Field label="Alamat (opsional)"><input className={inputClass} value={address} onChange={e => setAddress(e.target.value)} placeholder="Kota / alamat pelanggan" /></Field>
      <div className="flex justify-end gap-2 pt-2"><Button variant="secondary" onClick={onClose}>Batal</Button><button className="rounded-xl bg-[#285d43] px-5 py-2.5 text-sm font-semibold text-white">Simpan pelanggan</button></div>
    </form>
  </Modal>
}

/* MODAL INVOICE */
function InvoiceModal({ customers, onClose, onSave }) {
  const [customerId, setCustomerId] = useState(customers[0]?.id || '')
  const [manualName, setManualName] = useState('')
  const [manualPhone, setManualPhone] = useState('')
  const [note, setNote] = useState('')
  const [qty, setQty] = useState(1)
  const [price, setPrice] = useState(15000)
  const [date, setDate] = useState(today)
  const [due, setDue] = useState(today)
  const total = Number(qty || 0) * Number(price || 0)

  return <Modal title="Buat tagihan baru" subtitle="Isi detail pesanan untuk membuat invoice digital." onClose={onClose}>
    <form onSubmit={e => { e.preventDefault(); onSave({ customerId: customerId || null, customer: manualName, phone: manualPhone, note, qty: Number(qty), price: Number(price), total, date, due }) }} className="space-y-4">
      <Field label="Pilih pelanggan">
        <select className={inputClass} value={customerId} onChange={e => setCustomerId(e.target.value)}>
          <option value="">Input pelanggan manual</option>
          {customers.map(c => <option key={c.id} value={c.id}>{c.name} · {c.phone}</option>)}
        </select>
      </Field>
      {!customerId && <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Nama pelanggan"><input required className={inputClass} value={manualName} onChange={e => setManualName(e.target.value)} placeholder="Nama pelanggan" /></Field>
        <Field label="Nomor WhatsApp"><input className={inputClass} value={manualPhone} onChange={e => setManualPhone(e.target.value)} placeholder="62812xxxxxxxx" /></Field>
      </div>}
      <Field label="Keterangan pesanan / tagihan"><textarea required rows="2" className={inputClass} value={note} onChange={e => setNote(e.target.value)} placeholder="Contoh: Rujak Cireng original, level pedas sedang" /></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Jumlah"><input required min="1" type="number" className={inputClass} value={qty} onChange={e => setQty(e.target.value)} /></Field>
        <Field label="Harga satuan (Rp)"><input required min="0" type="number" className={inputClass} value={price} onChange={e => setPrice(e.target.value)} /></Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Tanggal tagihan"><input required type="date" className={inputClass} value={date} onChange={e => setDate(e.target.value)} /></Field>
        <Field label="Jatuh tempo"><input required type="date" min={date} className={inputClass} value={due} onChange={e => setDue(e.target.value)} /></Field>
      </div>
      <div className="rounded-2xl bg-[#edf5ee] p-4"><div className="text-xs font-semibold text-[#6b8b73]">Total tagihan</div><div className="mt-1 text-2xl font-extrabold text-[#285d43]">{money(total)}</div></div>
      <div className="flex justify-end gap-2 pt-1"><Button variant="secondary" onClick={onClose}>Batal</Button><button className="rounded-xl bg-[#285d43] px-5 py-2.5 text-sm font-semibold text-white">Simpan & buat struk</button></div>
    </form>
  </Modal>
}

/* MODAL PEMBAYARAN */
function PaymentModal({ invoice, onClose, onSave }) {
  const [amount, setAmount] = useState(invoice.total - invoice.paid)
  const [date, setDate] = useState(today)
  const [method, setMethod] = useState('Transfer bank')

  return <Modal title="Catat pembayaran" subtitle={`${invoice.id} · ${invoice.customer}`} onClose={onClose}>
    <div className="mb-4 rounded-2xl bg-[#f1f7f1] p-4">
      <div className="flex justify-between text-xs text-[#82958a]"><span>Total tagihan</span><b className="text-[#47644f]">{money(invoice.total)}</b></div>
      <div className="mt-2 flex justify-between text-xs text-[#82958a]"><span>Sudah dibayar</span><b className="text-[#47644f]">{money(invoice.paid)}</b></div>
      <div className="mt-3 flex justify-between border-t border-[#dfece1] pt-3 text-sm font-bold text-[#315641]"><span>Sisa tagihan</span><span>{money(invoice.total - invoice.paid)}</span></div>
    </div>
    <form onSubmit={e => { e.preventDefault(); onSave({ amount, date, method }) }} className="space-y-4">
      <Field label="Nominal pembayaran (Rp)"><input type="number" min="1" max={invoice.total - invoice.paid} required className={inputClass} value={amount} onChange={e => setAmount(e.target.value)} /></Field>
      <Field label="Tanggal pembayaran"><input type="date" required className={inputClass} value={date} onChange={e => setDate(e.target.value)} /></Field>
      <Field label="Metode pembayaran"><select className={inputClass} value={method} onChange={e => setMethod(e.target.value)}>{['Transfer bank', 'QRIS', 'Tunai', 'E-wallet', 'Lainnya'].map(x => <option key={x}>{x}</option>)}</select></Field>
      <div className="flex justify-end gap-2 pt-2"><Button variant="secondary" onClick={onClose}>Batal</Button><button className="rounded-xl bg-[#285d43] px-5 py-2.5 text-sm font-semibold text-white">Simpan pembayaran</button></div>
    </form>
  </Modal>
}

/* MODAL STRUK */
function ReceiptModal({ invoice, receiptRef, onClose, onDownload, onSend }) {
  return <Modal title="Pratinjau struk digital" subtitle="Struk siap disimpan sebagai gambar PNG." onClose={onClose} wide>
    <div className="grid gap-5 md:grid-cols-[1fr_220px]">
      <div className="rounded-2xl bg-[#f1f5f1] p-3 sm:p-5">
        <div ref={receiptRef} className="receipt-paper mx-auto max-w-[390px] rounded-xl p-6 shadow-sm">
          <div className="text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#285d43] text-white"><Store size={21} /></div>
            <h3 className="mt-3 text-lg font-extrabold tracking-tight">RUJAK CIRENG</h3>
            <p className="text-[10px] tracking-[.16em] text-[#8a9a8f]">INVOICE DIGITAL</p>
          </div>
          <div className="my-5 border-t border-dashed border-[#cbd8cd]" />
          <div className="flex justify-between text-xs"><span className="text-[#84958a]">Nomor tagihan</span><b>{invoice.id}</b></div>
          <div className="mt-2 flex justify-between text-xs"><span className="text-[#84958a]">Tanggal</span><b>{dateID(invoice.date)}</b></div>
          <div className="mt-2 flex justify-between text-xs"><span className="text-[#84958a]">Jatuh tempo</span><b>{dateID(invoice.due)}</b></div>
          <div className="mt-2 flex justify-between text-xs"><span className="text-[#84958a]">Pelanggan</span><b>{invoice.customer}</b></div>
          <div className="my-5 border-t border-dashed border-[#cbd8cd]" />
          <div className="mb-2 text-[10px] font-bold uppercase tracking-wider text-[#91a096]">Rincian pesanan</div>
          <div className="flex justify-between gap-3 text-xs"><div><b>{invoice.note}</b><div className="mt-1 text-[#84958a]">{invoice.qty} × {money(invoice.price)}</div></div><b>{money(invoice.total)}</b></div>
          <div className="my-5 border-t border-dashed border-[#cbd8cd]" />
          <div className="flex justify-between text-xs text-[#84958a]"><span>Total tagihan</span><b className="text-[#315641]">{money(invoice.total)}</b></div>
          <div className="mt-2 flex justify-between text-xs text-[#84958a]"><span>Sudah dibayar</span><b>{money(invoice.paid)}</b></div>
          <div className="mt-3 flex justify-between text-sm font-extrabold"><span>Sisa pembayaran</span><span className="text-[#285d43]">{money(invoice.total - invoice.paid)}</span></div>
          <div className="mt-4 text-center"><Status value={getStatus(invoice)} /></div>
          <div className="mt-5 border-t border-dashed border-[#cbd8cd] pt-4 text-center text-[10px] leading-relaxed text-[#8a9a8f]">Terima kasih telah berbelanja di Rujak Cireng.<br />Simpan struk ini sebagai bukti tagihan Anda.</div>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <div className="rounded-2xl border border-[#e7eee7] p-4">
          <div className="flex items-center gap-2 text-sm font-bold text-[#3d6248]"><FileImage size={17} />Format PNG</div>
          <p className="mt-2 text-xs leading-relaxed text-[#84958a]">Gambar resolusi tinggi, cocok untuk disimpan dan dilampirkan melalui WhatsApp.</p>
        </div>
        <Button onClick={onDownload} className="w-full"><Download size={16} />Unduh gambar</Button>
        <Button variant="secondary" onClick={onSend} className="w-full"><MessageCircle size={16} />Kirim via WhatsApp</Button>
        <p className="text-[10px] leading-relaxed text-[#9aaa9e]">WhatsApp akan dibuka dengan pesan siap kirim. Lampirkan file PNG yang telah diunduh secara manual.</p>
      </div>
    </div>
  </Modal>
}

export default App
