import { useCallback, useEffect, useState } from 'react'
import { ClientDialog } from './ClientDialog'
import './App.css'

const API = '/api'
const CHEF = 'CHEF'
const TODAY = new Date().toISOString().slice(0, 10)

async function request(url, options = {}) {
  const response = await fetch(url, {
    credentials: 'same-origin',
    ...options,
    headers: {
      ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...options.headers,
    },
  })
  const body = await response.text()
  let data
  try {
    data = body ? JSON.parse(body) : null
  } catch {
    data = body
  }
  if (!response.ok) {
    const error = new Error(data?.mensaje || data?.message || data?.error || `Error ${response.status}`)
    error.status = response.status
    error.campos = data?.campos
    throw error
  }
  return data
}

function App() {
  const [route, setRoute] = useState(window.location.pathname)
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [menuOpen, setMenuOpen] = useState(false)
  const [notice, setNotice] = useState('')

  const navigate = useCallback((path, replace = false) => {
    if (replace) window.history.replaceState({}, '', path)
    else window.history.pushState({}, '', path)
    setRoute(path)
    setMenuOpen(false)
  }, [])

  useEffect(() => {
    const onPopState = () => setRoute(window.location.pathname)
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  useEffect(() => {
    let active = true
    request(`${API}/v1/auth/me`)
      .then((currentUser) => {
        if (active) setUser(currentUser)
      })
      .catch(() => {
        if (active) setUser(null)
      })
      .finally(() => {
        if (active) setAuthLoading(false)
      })
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (authLoading) return
    const protectedRoute = ['/chef', '/mesero', '/clientes', '/ventas', '/usuarios'].includes(route)
    if (!user && protectedRoute) navigate('/login', true)
    else if (user && (route === '/' || route === '/login' || route === '/registro')) {
      navigate(user.rol === CHEF ? '/chef' : '/mesero', true)
    } else if (user && user.rol !== CHEF && ['/chef', '/clientes', '/usuarios'].includes(route)) {
      navigate('/mesero', true)
    } else if (user && user.rol === CHEF && route === '/mesero') {
      navigate('/chef', true)
    } else if (route === '/') navigate('/login', true)
  }, [authLoading, navigate, route, user])

  useEffect(() => {
    if (!notice) return undefined
    const timer = window.setTimeout(() => setNotice(''), 4500)
    return () => window.clearTimeout(timer)
  }, [notice])

  const logout = async () => {
    try {
      await request(`${API}/v1/auth/logout`, { method: 'POST' })
      setUser(null)
      navigate('/login', true)
    } catch (exception) {
      setNotice(`No se pudo cerrar la sesión: ${exception.message}`)
    }
  }

  const signIn = async (credentials) => {
    const currentUser = await request(`${API}/v1/auth/login`, {
      method: 'POST',
      body: JSON.stringify(credentials),
    })
    setUser(currentUser)
    navigate(currentUser.rol === CHEF ? '/chef' : '/mesero', true)
  }

  const signUp = async (values) => {
    await request(`${API}/v1/auth/register`, { method: 'POST', body: JSON.stringify(values) })
    setNotice('Cuenta creada. Ya puedes iniciar sesión.')
    navigate('/login')
  }

  if (authLoading) return <div className="loading-screen"><span className="spinner" />Cargando Sazón…</div>

  if (route === '/login' || route === '/registro') {
    return (
      <>
        <AuthPage
          mode={route === '/registro' ? 'register' : 'login'}
          onLogin={signIn}
          onRegister={signUp}
          navigate={navigate}
          notice={notice}
        />
        {notice && <Toast message={notice} />}
      </>
    )
  }

  if (!user) return <AuthPage mode="login" onLogin={signIn} onRegister={signUp} navigate={navigate} />

  if (route === '/clientes' && user.rol === CHEF) {
    return <Shell user={user} active="clientes" navigate={navigate} logout={logout} menuOpen={menuOpen} setMenuOpen={setMenuOpen} notice={notice}>
      <ClientsPage notify={setNotice} />
    </Shell>
  }
  if (route === '/ventas') {
    return <Shell user={user} active="ventas" navigate={navigate} logout={logout} menuOpen={menuOpen} setMenuOpen={setMenuOpen} notice={notice}>
      <SalesPage notify={setNotice} />
    </Shell>
  }
  if (route === '/usuarios' && user.rol === CHEF) {
    return <Shell user={user} active="usuarios" navigate={navigate} logout={logout} menuOpen={menuOpen} setMenuOpen={setMenuOpen} notice={notice}>
      <UsersPage notify={setNotice} />
    </Shell>
  }
  const active = route === '/mesero' ? 'mesero' : 'chef'
  return (
    <Shell user={user} active={active} navigate={navigate} logout={logout} menuOpen={menuOpen} setMenuOpen={setMenuOpen} notice={notice}>
      <MenuPage role={user.rol} notify={setNotice} />
    </Shell>
  )
}

function Toast({ message }) {
  return <div className="toast" role="status">{message}</div>
}

function AuthPage({ mode, onLogin, onRegister, navigate, notice }) {
  const isRegister = mode === 'register'
  const [form, setForm] = useState({ username: '', password: '', nombreCompleto: '', correo: '', cedula: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value })
  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      if (isRegister) await onRegister(form)
      else await onLogin({ username: form.username, password: form.password })
    } catch (exception) {
      setError(exception.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <main className="auth-page">
      <div className="auth-image" />
      <section className="auth-card glass">
        <Brand />
        <p className="eyebrow">SABORES QUE NOS REÚNEN</p>
        <h1>{isRegister ? 'Crea tu cuenta' : 'Bienvenido de vuelta'}</h1>
        <p className="muted">{isRegister ? 'Únete a la mesa de Sazón.' : 'Ingresa para continuar a tu espacio de trabajo.'}</p>
        {notice && <div className="inline-notice">{notice}</div>}
        {error && <div className="error-box" role="alert">{error}</div>}
        <form className="stack-form" onSubmit={submit}>
          <Field label="Usuario" name="username" value={form.username} onChange={update} required autoComplete="username" />
          {isRegister && <>
            <Field label="Nombre completo" name="nombreCompleto" value={form.nombreCompleto} onChange={update} required />
            <Field label="Correo electrónico" name="correo" type="email" value={form.correo} onChange={update} required />
            <Field label="Cédula" name="cedula" value={form.cedula} onChange={update} required />
          </>}
          <Field label="Contraseña" name="password" type="password" value={form.password} onChange={update} required autoComplete={isRegister ? 'new-password' : 'current-password'} />
          <button className="button primary wide" disabled={busy}>{busy ? 'Un momento…' : isRegister ? 'Crear cuenta' : 'Iniciar sesión'}</button>
        </form>
        <p className="auth-switch">
          {isRegister ? '¿Ya tienes una cuenta?' : '¿Primera vez en Sazón?'}{' '}
          <button className="text-button" onClick={() => navigate(isRegister ? '/login' : '/registro')}>
            {isRegister ? 'Inicia sesión' : 'Crear cuenta'}
          </button>
        </p>
      </section>
    </main>
  )
}

function Brand() {
  return <div className="brand"><img src="/favicon.svg" alt="" /><span>Sazón<small>RESTAURANTE</small></span></div>
}

function Shell({ children, user, active, navigate, logout, menuOpen, setMenuOpen, notice }) {
  const links = user.rol === CHEF
    ? [['chef', '◈', 'Menú', '/chef'], ['clientes', '♧', 'Clientes', '/clientes'], ['ventas', '↗', 'Ventas', '/ventas'], ['usuarios', '♙', 'Usuarios', '/usuarios']]
    : [['mesero', '◈', 'Menú', '/mesero'], ['ventas', '↗', 'Ventas', '/ventas']]
  return (
    <div className="app-shell">
      {menuOpen && <button className="sidebar-backdrop" aria-label="Cerrar menú" onClick={() => setMenuOpen(false)} />}
      <aside className={`sidebar glass ${menuOpen ? 'open' : ''}`}>
        <Brand />
        <span className="sidebar-label">ESPACIO DE TRABAJO</span>
        <nav>{links.map(([key, icon, label, path]) =>
          <button key={key} className={`nav-link ${active === key ? 'selected' : ''}`} onClick={() => navigate(path)}>
            <span className="nav-icon">{icon}</span>{label}
          </button>,
        )}</nav>
        <div className="sidebar-bottom">
          <div className="user-chip"><span className="avatar">{(user.nombre || user.username || 'S').slice(0, 1).toUpperCase()}</span><div><b>{user.nombre || user.username}</b><small>{user.rol === CHEF ? 'Administrador' : 'Mesero'}</small></div></div>
          <button className="nav-link logout" onClick={logout}><span className="nav-icon">↪</span>Cerrar sesión</button>
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <button className="hamburger" aria-label="Abrir menú" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}><span /><span /><span /></button>
          <span className="topbar-caption">Sazón <span>/</span> {links.find(([key]) => key === active)?.[2] || 'Inicio'}</span>
          <div className="topbar-right"><span className="open-indicator" /> Servicio activo</div>
        </header>
        <section className="page-content">{children}</section>
      </main>
      {notice && <Toast message={notice} />}
    </div>
  )
}

function PageTitle({ eyebrow, title, description, action }) {
  return <div className="page-title"><div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p className="muted">{description}</p></div>{action}</div>
}

function Field({ label, ...props }) {
  return <label className="field"><span>{label}</span><input {...props} /></label>
}

function MenuPage({ role, notify }) {
  const [dishes, setDishes] = useState([])
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [error, setError] = useState('')
  const [form, setForm] = useState({ nombre: '', categoria: '', tiempo_preparacion_min: 20, precio: '', fecha_creacion: TODAY, disponible: true })
  const isChef = role === CHEF
  const load = useCallback(async () => {
    try { setDishes(await request(`${API}/platos`)) }
    catch (exception) { setError(exception.message) }
    finally { setLoading(false) }
  }, [])
  useEffect(() => { load() }, [load])
  const openForm = (dish = null) => {
    setEditing(dish?.id ?? null)
    setForm(dish ? {
      nombre: dish.nombre, categoria: dish.categoria, tiempo_preparacion_min: dish.tiempo_preparacion_min,
      precio: dish.precio, fecha_creacion: dish.fecha_creacion, disponible: dish.disponible,
    } : { nombre: '', categoria: '', tiempo_preparacion_min: 20, precio: '', fecha_creacion: TODAY, disponible: true })
    setFormOpen(true)
  }
  const save = async (event) => {
    event.preventDefault()
    setError('')
    try {
      await request(`${API}/platos${editing ? `/${editing}` : ''}`, { method: editing ? 'PUT' : 'POST', body: JSON.stringify({ ...form, tiempo_preparacion_min: Number(form.tiempo_preparacion_min), precio: Number(form.precio) }) })
      setFormOpen(false)
      notify(editing ? 'Plato actualizado.' : 'Plato agregado al menú.')
      await load()
    } catch (exception) { setError(exception.message) }
  }
  const remove = async (id) => {
    if (!window.confirm('¿Eliminar este plato del menú?')) return
    try {
      await request(`${API}/platos/${id}`, { method: 'DELETE' })
      notify('Plato eliminado.')
      await load()
    } catch (exception) { setError(exception.message) }
  }
  return <>
    <PageTitle eyebrow={isChef ? 'GESTIÓN DEL RESTAURANTE' : 'SERVICIO'} title={isChef ? 'Nuestro menú' : 'Carta disponible'} description={isChef ? 'Administra los platos y disponibilidad de la carta.' : 'Consulta los platos disponibles para atender a tus clientes.'} action={isChef && <button className="button primary" onClick={() => openForm()}>＋ Añadir plato</button>} />
    {error && <div className="error-box">{error}</div>}
    {loading ? <Loading /> : dishes.length === 0 ? <EmptyState title="Aún no hay platos" text="Cuando agregues opciones, aparecerán aquí." /> :
      <div className="dish-grid">{dishes.map((dish, index) => <article className="dish-card glass" key={dish.id}>
        <div className={`dish-art art-${index % 4}`}><span>{dish.categoria || 'ESPECIALIDAD'}</span><b>{dish.nombre?.slice(0, 1)}</b></div>
        <div className="dish-info"><div className="dish-heading"><h2>{dish.nombre}</h2><strong>${Number(dish.precio).toFixed(2)}</strong></div>
          <p>{dish.tiempo_preparacion_min} min <span>·</span> {dish.disponible ? 'Disponible' : 'Agotado'}</p>
          {isChef && <div className="row-actions"><button className="button subtle" onClick={() => openForm(dish)}>Editar</button><button className="button danger-ghost" onClick={() => remove(dish.id)}>Eliminar</button></div>}
        </div>
      </article>)}</div>}
    {formOpen && <Modal title={editing ? 'Editar plato' : 'Añadir plato'} onClose={() => setFormOpen(false)}>
      <form className="stack-form" onSubmit={save}>
        <Field label="Nombre" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} required />
        <Field label="Categoría" value={form.categoria} onChange={(e) => setForm({ ...form, categoria: e.target.value })} required />
        <div className="form-grid"><Field label="Precio" type="number" min="0.01" step="0.01" value={form.precio} onChange={(e) => setForm({ ...form, precio: e.target.value })} required /><Field label="Preparación (min)" type="number" min="1" value={form.tiempo_preparacion_min} onChange={(e) => setForm({ ...form, tiempo_preparacion_min: e.target.value })} required /></div>
        <Field label="Fecha de creación" type="date" value={form.fecha_creacion} onChange={(e) => setForm({ ...form, fecha_creacion: e.target.value })} required />
        <label className="check-field"><input type="checkbox" checked={form.disponible} onChange={(e) => setForm({ ...form, disponible: e.target.checked })} /> Disponible para pedidos</label>
        {error && <div className="error-box">{error}</div>}
        <div className="modal-actions"><button type="button" className="button subtle" onClick={() => setFormOpen(false)}>Cancelar</button><button className="button primary">Guardar plato</button></div>
      </form>
    </Modal>}
  </>
}

function ClientsPage({ notify }) {
  const [clients, setClients] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [file, setFile] = useState(null)
  const [importState, setImportState] = useState(null)
  const [importing, setImporting] = useState(false)
  const [soapMessage, setSoapMessage] = useState('')
  const [dialog, setDialog] = useState(null)
  const load = useCallback(async () => {
    try { setClients(await request(`${API}/v1/clientes`)) }
    catch (exception) { setError(exception.message) }
    finally { setLoading(false) }
  }, [])
  useEffect(() => { load() }, [load])
  useEffect(() => {
    if (!importState?.id || !importing) return undefined
    let stopped = false
    let timer
    const poll = async () => {
      try {
        const status = await request(`${API}/v1/clientes/importaciones/${encodeURIComponent(importState.id)}`)
        if (stopped) return
        setImportState(status)
        if (status.estado === 'COMPLETADO' || status.estado === 'ERROR') {
          setImporting(false)
          if (status.estado === 'COMPLETADO') await load()
          notify(status.mensaje || (status.estado === 'COMPLETADO' ? 'Importación completada.' : 'La importación falló.'))
        } else timer = window.setTimeout(poll, 500)
      } catch (exception) {
        if (!stopped) { setError(exception.message); setImporting(false) }
      }
    }
    timer = window.setTimeout(poll, 350)
    return () => { stopped = true; window.clearTimeout(timer) }
  }, [importState?.id, importing, load, notify])
  const importCsv = async (event) => {
    event.preventDefault()
    if (!file) return setError('Selecciona un archivo CSV.')
    setError('')
    setImporting(true)
    setImportState(null)
    const data = new FormData()
    data.append('archivo', file)
    try {
      const state = await request(`${API}/v1/clientes/importaciones`, { method: 'POST', body: data })
      setImportState(state)
    } catch (exception) { setError(exception.message); setImporting(false) }
  }
  const remove = async (id) => {
    if (!window.confirm('¿Eliminar este cliente?')) return
    try { await request(`${API}/v1/clientes/${id}`, { method: 'DELETE' }); notify('Cliente eliminado.'); await load() }
    catch (exception) { setError(exception.message) }
  }
  const verifySoap = async () => {
    setSoapMessage('Consultando el servicio SOAP…')
    try {
      const envelope = '<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:clientes="http://org.edu/clientes/soap"><soapenv:Header/><soapenv:Body><clientes:listarClientesRequest/></soapenv:Body></soapenv:Envelope>'
      const response = await fetch('/ws', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'text/xml;charset=UTF-8' }, body: envelope })
      const result = await response.text()
      if (!response.ok) throw new Error('El servicio SOAP respondió con un error.')
      const count = (result.match(/<[^>]*cliente>/g) || []).length
      setSoapMessage(`Servicio SOAP disponible. ${count || clients.length} cliente(s) consultados.`)
    } catch (exception) { setSoapMessage(exception.message) }
  }
  const percent = importState?.filasTotales ? Math.min(100, Math.round(importState.filasProcesadas / importState.filasTotales * 100)) : importState?.estado === 'COMPLETADO' ? 100 : 0
  return <>
    <PageTitle eyebrow="RELACIONES CON CLIENTES" title="Clientes" description="Gestiona los contactos y carga listas de clientes en formato CSV." action={<button className="button primary" onClick={() => setDialog({ mode: 'create' })}>＋ Nuevo cliente</button>} />
    {error && <div className="error-box">{error}</div>}
    <div className="client-tools">
      <section className="panel glass"><div className="panel-title"><span className="panel-icon">⇧</span><div><h2>Importar archivo CSV</h2><p>Se leen cédula, nombre completo y correo; las demás columnas se omiten.</p></div></div>
        <form className="upload-row" onSubmit={importCsv}><input type="file" accept=".csv,text/csv" onChange={(e) => setFile(e.target.files?.[0] || null)} aria-label="Archivo CSV" /><button className="button primary" disabled={importing || !file}>{importing ? 'Importando…' : 'Iniciar importación'}</button></form>
        <div className="panel-footer">UTF-8 · CSV · Máximo 100 MB <a href="/plantilla-clientes.csv" download>Descargar plantilla</a></div>
      </section>
      <section className="panel glass soap-panel"><div className="panel-title"><span className="panel-icon">⌘</span><div><h2>Verificación SOAP</h2><p>Comprueba el servicio y consulta clientes.</p></div></div><button className="button subtle" onClick={verifySoap}>Probar conexión SOAP</button>{soapMessage && <p className="soap-result">{soapMessage}</p>}</section>
    </div>
    {importState && <section className="panel glass progress-panel">
      <div className="progress-head"><div><p className="eyebrow">PROCESO DE IMPORTACIÓN</p><h2>{importState.mensaje || importState.etapa || 'Procesando archivo'}</h2></div><b>{percent}%</b></div>
      <div className="progress-track"><span style={{ width: `${percent}%` }} /></div>
      <div className="progress-metrics"><span><b>{importState.filasProcesadas}</b> / {importState.filasTotales} filas</span><span><b>{importState.clientesImportados}</b> importados</span><span><b>{importState.filasOmitidas}</b> omitidos</span><span><b>{importState.tiempoTranscurridoMs} ms</b> transcurridos</span></div>
      {(importState.estado === 'COMPLETADO' || importState.estado === 'ERROR') && <p className={`import-result ${importState.estado === 'ERROR' ? 'error' : 'success'}`} role="status">
        {importState.estado === 'COMPLETADO'
          ? `Resultado final: ${importState.clientesImportados} clientes importados y ${importState.filasOmitidas} filas omitidas.`
          : `La importación no se completó: ${importState.mensaje}`}
      </p>}
      {importState.problemas?.length > 0 && <div className="problem-list"><strong>Filas con observaciones</strong>{importState.problemas.map((item, index) => <p key={`${item.fila}-${index}`}>Fila {item.fila}: {item.mensaje}</p>)}{importState.problemasAdicionales > 0 && <p>Y {importState.problemasAdicionales} problema(s) adicional(es).</p>}</div>}
    </section>}
    <section className="panel glass table-panel">
      <div className="section-heading"><div><p className="eyebrow">DIRECTORIO</p><h2>Clientes registrados</h2></div><span className="count-pill">{clients.length} clientes</span></div>
      {loading ? <Loading /> : clients.length === 0 ? <EmptyState title="Sin clientes todavía" text="Agrega un cliente o importa un archivo CSV para comenzar." /> :
        <div className="table-scroll"><table>
          <thead><tr><th>Cliente</th><th>Cédula</th><th>Correo electrónico</th><th>Registro</th><th>Acciones</th></tr></thead>
          <tbody>{clients.map((client) => <tr key={client.id}>
            <td><b>{client.nombreCompleto}</b></td>
            <td>{client.cedula}</td>
            <td>{client.correo}</td>
            <td>{client.fechaRegistro ? new Date(client.fechaRegistro).toLocaleDateString() : '—'}</td>
            <td><div className="client-actions">
              <button className="button subtle" onClick={() => setDialog({ mode: 'view', id: client.id })}>Ver</button>
              <button className="button subtle" onClick={() => setDialog({ mode: 'edit', id: client.id })}>Editar</button>
              <button className="icon-button danger-ghost" aria-label={`Eliminar a ${client.nombreCompleto}`} title="Eliminar cliente" onClick={() => remove(client.id)}>×</button>
            </div></td>
          </tr>)}</tbody>
        </table></div>}
    </section>
    {dialog && <ClientDialog
      mode={dialog.mode}
      id={dialog.id}
      request={request}
      endpoint={`${API}/v1/clientes`}
      Modal={Modal}
      onClose={() => setDialog(null)}
      onSaved={() => {
        setDialog(null)
        setError('')
        notify(dialog.mode === 'edit' ? 'Cliente actualizado.' : 'Cliente agregado.')
        void load()
      }}
    />}
  </>
}

function SalesPage({ notify }) {
  const [sales, setSales] = useState([])
  const [dishes, setDishes] = useState([])
  const [clients, setClients] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [clientId, setClientId] = useState('')
  const [dishId, setDishId] = useState('')
  const [quantity, setQuantity] = useState(1)
  const load = useCallback(async () => {
    try {
      const results = await Promise.all([
        request(`${API}/v1/ventas`),
        request(`${API}/platos`),
        request(`${API}/v1/clientes`).catch((exception) => {
          if (exception.status === 403) return []
          throw exception
        }),
      ])
      setSales(results[0]); setDishes(results[1]); setClients(results[2])
    } catch (exception) { setError(exception.message) }
    finally { setLoading(false) }
  }, [])
  useEffect(() => { load() }, [load])
  const saveSale = async (event) => {
    event.preventDefault()
    try {
      await request(`${API}/v1/ventas`, { method: 'POST', body: JSON.stringify({ clienteId: Number(clientId), detalles: [{ platoId: Number(dishId), cantidad: Number(quantity) }] }) })
      notify('Venta registrada.')
      await load()
    } catch (exception) { setError(exception.message) }
  }
  return <>
    <PageTitle eyebrow="OPERACIÓN" title="Ventas" description="Consulta el historial y registra una nueva venta." />
    {error && <div className="error-box">{error}</div>}
    <section className="panel glass sale-create"><div><p className="eyebrow">NUEVA OPERACIÓN</p><h2>Registrar venta</h2></div>
      <form className="sale-form" onSubmit={saveSale}>
        {clients.length > 0
          ? <label className="field"><span>Cliente</span><select required value={clientId} onChange={(e) => setClientId(e.target.value)}><option value="">Selecciona un cliente</option>{clients.map((client) => <option value={client.id} key={client.id}>{client.nombreCompleto} · {client.cedula}</option>)}</select></label>
          : <Field label="ID de cliente" type="number" min="1" value={clientId} onChange={(e) => setClientId(e.target.value)} required />}
        <label className="field"><span>Plato</span><select required value={dishId} onChange={(e) => setDishId(e.target.value)}><option value="">Selecciona un plato</option>{dishes.filter((dish) => dish.disponible).map((dish) => <option value={dish.id} key={dish.id}>{dish.nombre} · ${Number(dish.precio).toFixed(2)}</option>)}</select></label>
        <Field label="Cantidad" type="number" min="1" value={quantity} onChange={(e) => setQuantity(e.target.value)} required />
        <button className="button primary">Registrar</button>
      </form>
    </section>
    <section className="panel glass table-panel"><div className="section-heading"><div><p className="eyebrow">HISTORIAL</p><h2>Ventas recientes</h2></div><span className="count-pill">{sales.length} ventas</span></div>
      {loading ? <Loading /> : sales.length === 0 ? <EmptyState title="No hay ventas" text="Las ventas registradas aparecerán aquí." /> :
        <div className="table-scroll"><table><thead><tr><th>#</th><th>Cliente</th><th>Fecha</th><th>Detalle</th><th>Total</th></tr></thead><tbody>{sales.map((sale) => <tr key={sale.id}><td>#{sale.id}</td><td><b>{sale.nombreCliente || `Cliente ${sale.clienteId}`}</b></td><td>{sale.fechaVenta ? new Date(sale.fechaVenta).toLocaleString() : '—'}</td><td>{sale.detalles?.map((detail) => `${detail.nombrePlato || `Plato ${detail.platoId}`} × ${detail.cantidad}`).join(', ')}</td><td><b>${Number(sale.total).toFixed(2)}</b></td></tr>)}</tbody></table></div>}
    </section>
  </>
}

function UsersPage({ notify }) {
  const [form, setForm] = useState({ username: '', password: '', nombreCompleto: '', correo: '', cedula: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value })
  const submit = async (event) => {
    event.preventDefault()
    setBusy(true); setError('')
    try {
      await request(`${API}/v1/auth/users`, { method: 'POST', body: JSON.stringify(form) })
      setForm({ username: '', password: '', nombreCompleto: '', correo: '', cedula: '' })
      notify('Usuario creado con rol de mesero.')
    } catch (exception) { setError(exception.message) }
    finally { setBusy(false) }
  }
  return <>
    <PageTitle eyebrow="ADMINISTRACIÓN" title="Usuarios" description="Crea cuentas de acceso para el personal del restaurante." />
    <section className="panel glass user-form-panel"><p className="eyebrow">NUEVO PERSONAL</p><h2>Crear cuenta de mesero</h2><p className="muted">Las cuentas creadas desde aquí reciben el rol de mesero.</p>
      <form className="stack-form user-form" onSubmit={submit}>
        <div className="form-grid"><Field label="Nombre de usuario" name="username" value={form.username} onChange={update} required /><Field label="Nombre completo" name="nombreCompleto" value={form.nombreCompleto} onChange={update} required /></div>
        <div className="form-grid"><Field label="Correo electrónico" name="correo" type="email" value={form.correo} onChange={update} required /><Field label="Cédula" name="cedula" value={form.cedula} onChange={update} required /></div>
        <Field label="Contraseña (mínimo 8 caracteres)" name="password" type="password" value={form.password} onChange={update} required minLength="8" />
        {error && <div className="error-box">{error}</div>}<button className="button primary" disabled={busy}>{busy ? 'Creando…' : 'Crear usuario'}</button>
      </form>
    </section>
  </>
}

function Modal({ title, children, onClose }) {
  useEffect(() => {
    const closeOnEscape = (event) => { if (event.key === 'Escape') onClose() }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [onClose])
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><section className="modal glass" role="dialog" aria-modal="true" aria-label={title}><div className="modal-heading"><h2>{title}</h2><button className="icon-button" aria-label="Cerrar" onClick={onClose}>×</button></div>{children}</section></div>
}

function Loading() {
  return <div className="loading-inline"><span className="spinner" /> Cargando…</div>
}

function EmptyState({ title, text }) {
  return <div className="empty-state"><span>✧</span><h3>{title}</h3><p>{text}</p></div>
}

export default App
