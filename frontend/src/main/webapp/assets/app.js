const contextPath = document.body.dataset.contextPath || ''
const appPath = (path) => `${contextPath}${path}`
const api = appPath('/api/v1/auth')

const menuToggle = document.querySelector('.menu-toggle')
const sidebarBackdrop = document.querySelector('.sidebar-backdrop')

function setSidebarOpen(open) {
  document.body.classList.toggle('sidebar-open', open)
  menuToggle?.setAttribute('aria-expanded', String(open))
  menuToggle?.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú')
}

menuToggle?.addEventListener('click', () => {
  setSidebarOpen(!document.body.classList.contains('sidebar-open'))
})
sidebarBackdrop?.addEventListener('click', () => setSidebarOpen(false))
document.querySelectorAll('[data-menu-link]').forEach((link) => {
  link.addEventListener('click', () => setSidebarOpen(false))
})
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') setSidebarOpen(false)
})

async function postJson(url, payload) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    credentials: 'same-origin',
    body: JSON.stringify(payload),
  })
  const result = response.status === 204 ? null : await response.json()
  if (!response.ok) throw new Error(result?.error || result?.mensaje || 'No se pudo completar la solicitud.')
  return result
}

function showMessage(element, message, success = false) {
  if (!element) return
  element.textContent = message
  element.classList.toggle('success', success)
}

function isValidEcuadorianId(value) {
  if (!/^\d{10}$/.test(value)) return false
  const region = Number(value.slice(0, 2))
  if (region < 1 || region > 24 || Number(value[2]) > 5) return false
  const sum = [...value.slice(0, 9)].reduce((total, character, index) => {
    let digit = Number(character)
    if (index % 2 === 0) {
      digit *= 2
      if (digit > 9) digit -= 9
    }
    return total + digit
  }, 0)
  return (10 - (sum % 10)) % 10 === Number(value[9])
}

function enableCedulaValidation(form) {
  const field = form.elements.cedula
  const validate = () => field.setCustomValidity(
    isValidEcuadorianId(field.value) ? '' : 'Ingresa una cédula ecuatoriana válida de 10 dígitos.',
  )
  field.addEventListener('input', validate)
  field.addEventListener('blur', validate)
}

const loginForm = document.querySelector('#login-form')
if (loginForm) {
  loginForm.addEventListener('submit', async (event) => {
    event.preventDefault()
    const data = new FormData(loginForm)
    const message = loginForm.querySelector('.form-message')
    try {
      const user = await postJson(`${api}/login`, {
        username: data.get('username'),
        password: data.get('password'),
      })
      window.location.assign(appPath(user.rol === 'CHEF' ? '/chef' : '/mesero'))
    } catch (error) {
      showMessage(message, error.message)
    }
  })
}

const registerForm = document.querySelector('#register-form')
if (registerForm) {
  enableCedulaValidation(registerForm)
  registerForm.addEventListener('submit', async (event) => {
    event.preventDefault()
    const data = new FormData(registerForm)
    const message = registerForm.querySelector('.form-message')
    try {
      await postJson(`${api}/register`, {
        username: data.get('username'),
        password: data.get('password'),
        nombreCompleto: data.get('nombreCompleto'),
        correo: data.get('correo'),
        cedula: data.get('cedula'),
      })
      window.location.assign(appPath('/login?registrado=1'))
    } catch (error) {
      showMessage(message, error.message)
    }
  })
}

const userForm = document.querySelector('#user-form')
if (userForm) {
  enableCedulaValidation(userForm)
  userForm.addEventListener('submit', async (event) => {
    event.preventDefault()
    const data = new FormData(userForm)
    const message = userForm.querySelector('.form-message')
    try {
      await postJson(`${api}/users`, {
        username: data.get('username'),
        password: data.get('password'),
        nombreCompleto: data.get('nombreCompleto'),
        correo: data.get('correo'),
        cedula: data.get('cedula'),
      })
      userForm.reset()
      showMessage(message, 'Usuario agregado correctamente.', true)
    } catch (error) {
      showMessage(message, error.message)
    }
  })
}

document.querySelectorAll('[data-logout]').forEach((button) => {
  button.addEventListener('click', async () => {
    try {
      await postJson(`${api}/logout`, {})
      window.location.assign(appPath('/login'))
    } catch (error) {
      showMessage(document.querySelector('#menu-message'), error.message)
    }
  })
})

const dishContainer = document.querySelector('#platos')
if (dishContainer) {
  const role = document.body.dataset.role
  const form = document.querySelector('#plato-form')
  const formMessage = form?.querySelector('.form-message')
  const menuMessage = document.querySelector('#menu-message')
  const editDialog = document.querySelector('#edit-dialog')
  const dishCount = document.querySelector('#dish-count')
  let editingId = null
  let dishes = []

  async function request(url, options = {}) {
    const response = await fetch(url, {
      credentials: 'same-origin',
      headers: { Accept: 'application/json', ...(options.body ? { 'Content-Type': 'application/json' } : {}) },
      ...options,
    })
    if (response.status === 401) {
      window.location.assign(appPath('/login'))
      throw new Error('Tu sesión ha caducado.')
    }
    if (!response.ok) {
      const body = await response.json().catch(() => ({}))
      throw new Error(body.mensaje || body.error || 'No se pudo completar la operación.')
    }
    return response.status === 204 ? null : response.json()
  }

  function render() {
    dishContainer.replaceChildren()
    dishCount.textContent = `${dishes.length} ${dishes.length === 1 ? 'plato' : 'platos'}`
    if (dishes.length === 0) {
      const empty = document.createElement('p')
      empty.className = 'empty-state'
      empty.textContent = 'Todavía no hay platos en la carta.'
      dishContainer.append(empty)
      return
    }
    for (const dish of dishes) {
      const card = document.createElement('article')
      card.className = 'dish-card'
      const description = `${dish.nombre} ${dish.categoria}`.toLocaleLowerCase('es')
      const imageUrl = /postre|dulce|torta|helado/.test(description)
        ? 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=900&q=80'
        : /bebida|jugo|café|cafe|limonada/.test(description)
          ? 'https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=900&q=80'
          : /ensalada|vegetal|vegano/.test(description)
            ? 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=80'
            : /pasta|risotto|fideo/.test(description)
              ? 'https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?auto=format&fit=crop&w=900&q=80'
              : 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=80'
      const image = document.createElement('img')
      image.className = 'dish-image'
      image.src = imageUrl
      image.alt = `Presentación de ${dish.nombre}`
      image.loading = 'lazy'
      image.decoding = 'async'
      card.append(image)
      const content = document.createElement('div')
      content.className = 'dish-card-content'
      const header = document.createElement('div')
      header.className = 'dish-card-top'
      const titleWrap = document.createElement('div')
      const title = document.createElement('h3')
      title.textContent = dish.nombre
      const category = document.createElement('span')
      category.className = 'dish-category'
      category.textContent = dish.categoria
      titleWrap.append(title, category)
      const price = document.createElement('span')
      price.className = 'dish-price'
      price.textContent = `$${Number(dish.precio).toFixed(2)}`
      header.append(titleWrap, price)
      const details = document.createElement('div')
      details.className = 'dish-details'
      const time = document.createElement('span')
      time.textContent = `${dish.tiempo_preparacion_min} min`
      const date = document.createElement('span')
      date.textContent = dish.fecha_creacion
      const status = document.createElement('span')
      status.className = `availability${dish.disponible ? '' : ' unavailable'}`
      status.textContent = dish.disponible ? 'Disponible' : 'No disponible'
      details.append(time, date, status)
      const actions = document.createElement('div')
      actions.className = 'dish-actions'
      const edit = document.createElement('button')
      edit.type = 'button'
      edit.className = 'button button-quiet'
      edit.textContent = 'Editar'
      edit.addEventListener('click', () => beginEdit(dish))
      actions.append(edit)
      if (role === 'CHEF') {
        const remove = document.createElement('button')
        remove.type = 'button'
        remove.className = 'button button-danger'
        remove.textContent = 'Eliminar'
        remove.addEventListener('click', () => removeDish(dish.id))
        actions.append(remove)
      }
      content.append(header, details, actions)
      card.append(content)
      dishContainer.append(card)
    }
  }

  async function loadDishes() {
    try {
      dishes = await request(appPath('/api/platos'))
      render()
    } catch (error) {
      showMessage(menuMessage, error.message)
    }
  }

  function beginEdit(dish) {
    editingId = dish.id
    for (const [field, value] of Object.entries({
      nombre: dish.nombre,
      categoria: dish.categoria,
      tiempoPreparacionMin: dish.tiempo_preparacion_min,
      precio: dish.precio,
      fechaCreacion: dish.fecha_creacion,
    })) form.elements[field].value = value
    form.elements.disponible.checked = dish.disponible
    if (role === 'CHEF') {
      document.querySelector('#form-title').textContent = 'Editar plato'
      document.querySelector('#save-plato').innerHTML = 'Guardar cambios <span>→</span>'
      document.querySelector('#cancel-edit').classList.remove('hidden')
      form.scrollIntoView({ behavior: 'smooth', block: 'center' })
    } else {
      editDialog.classList.remove('hidden')
      editDialog.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }

  function resetForm() {
    form.reset()
    editingId = null
    showMessage(formMessage, '')
    if (role === 'CHEF') {
      document.querySelector('#form-title').textContent = 'Añadir un plato'
      document.querySelector('#save-plato').innerHTML = 'Guardar plato <span>→</span>'
      document.querySelector('#cancel-edit').classList.add('hidden')
    } else {
      editDialog.classList.add('hidden')
    }
  }

  form?.addEventListener('submit', async (event) => {
    event.preventDefault()
    const data = new FormData(form)
    const payload = {
      nombre: data.get('nombre'),
      categoria: data.get('categoria'),
      tiempo_preparacion_min: Number(data.get('tiempoPreparacionMin')),
      precio: Number(data.get('precio')),
      fecha_creacion: data.get('fechaCreacion'),
      disponible: data.get('disponible') === 'on',
    }
    try {
      const wasEditing = Boolean(editingId)
      await request(editingId ? appPath(`/api/platos/${editingId}`) : appPath('/api/platos'), {
        method: editingId ? 'PUT' : 'POST',
        body: JSON.stringify(payload),
      })
      resetForm()
      await loadDishes()
      showMessage(menuMessage, wasEditing ? 'Plato actualizado.' : 'Plato guardado.', true)
    } catch (error) {
      showMessage(formMessage, error.message)
    }
  })

  document.querySelector('#cancel-edit')?.addEventListener('click', resetForm)
  document.querySelector('#close-edit')?.addEventListener('click', resetForm)

  async function removeDish(id) {
    if (!window.confirm('¿Eliminar este plato de la carta?')) return
    try {
      await request(appPath(`/api/platos/${id}`), { method: 'DELETE' })
      await loadDishes()
      showMessage(menuMessage, 'Plato eliminado.', true)
    } catch (error) {
      showMessage(menuMessage, error.message)
    }
  }

  loadDishes()
}
