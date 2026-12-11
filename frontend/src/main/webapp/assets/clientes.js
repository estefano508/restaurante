const importForm = document.querySelector('#cliente-import-form')

if (importForm) {
  const issuesList = document.querySelector('#import-issues')
  const importMessage = document.querySelector('#import-message')
  const clientGrid = document.querySelector('#clientes')
  const clientCount = document.querySelector('#client-count')
  const listMessage = document.querySelector('#client-list-message')
  const soapCheck = document.querySelector('#soap-check')
  const contextPath = document.body.dataset.contextPath || ''
  const progressPanel = document.querySelector('#import-progress')
  const progressBar = document.querySelector('#progress-bar')
  const progressStage = document.querySelector('#progress-stage')
  const progressTime = document.querySelector('#progress-time')
  const progressCount = document.querySelector('#progress-count')
  const progressSummary = document.querySelector('#progress-summary')
  const submitButton = importForm.querySelector('button[type="submit"]')

  const appPath = (path) => `${contextPath}${path}`

  function showStatus(element, message, success = false) {
    element.textContent = message
    element.classList.toggle('success', success)
  }

  async function loadClients() {
    const response = await fetch(appPath('/api/v1/clientes'), {
      headers: { Accept: 'application/json' },
      credentials: 'same-origin',
    })
    if (!response.ok) {
      const error = await response.json().catch(() => ({}))
      throw new Error(error.mensaje || error.message || 'No se pudo cargar la lista de clientes.')
    }
    const clients = await response.json()
    clientGrid.replaceChildren()
    clientCount.textContent = `${clients.length} ${clients.length === 1 ? 'cliente' : 'clientes'}`
    if (clients.length === 0) {
      const empty = document.createElement('p')
      empty.className = 'empty-state'
      empty.textContent = 'Todavía no hay clientes registrados.'
      clientGrid.append(empty)
      return
    }
    for (const client of clients) {
      const card = document.createElement('article')
      card.className = 'dish-card client-card'
      const name = document.createElement('h3')
      name.textContent = client.nombreCompleto
      const id = document.createElement('p')
      id.className = 'dish-category'
      id.textContent = `Cédula · ${client.cedula}`
      const email = document.createElement('p')
      email.className = 'muted'
      email.textContent = client.correo
      card.append(name, id, email)
      clientGrid.append(card)
    }
  }

  function formatElapsed(milliseconds) {
    const seconds = Math.floor(milliseconds / 1000)
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
  }

  function renderProgress(state) {
    progressPanel.classList.remove('hidden')
    progressStage.textContent = state.mensaje
    progressTime.textContent = formatElapsed(state.tiempoTranscurridoMs)
    progressCount.textContent = `${state.filasProcesadas} / ${state.filasTotales} filas`
    progressSummary.textContent = `${state.clientesImportados} importados · ${state.filasOmitidas} omitidos`
    if (state.filasTotales > 0) {
      progressBar.value = Math.round((state.filasProcesadas / state.filasTotales) * 100)
      progressBar.textContent = `${progressBar.value}%`
    } else if (state.estado === 'COMPLETADO') {
      progressBar.value = 100
      progressBar.textContent = '100%'
    } else {
      progressBar.removeAttribute('value')
    }

    const order = ['RECIBIDO', 'VALIDANDO', 'IMPORTANDO', 'COMPLETADO']
    const activeIndex = order.indexOf(state.etapa)
    progressPanel.querySelectorAll('[data-progress-step]').forEach((step) => {
      const stepIndex = order.indexOf(step.dataset.progressStep)
      step.classList.toggle('done', state.estado === 'COMPLETADO' || stepIndex < activeIndex)
      step.classList.toggle('current', state.estado === 'EN_PROCESO' && stepIndex === activeIndex)
    })
  }

  function appendIssues(state, shownIssues) {
    for (const issue of state.problemas.slice(shownIssues)) {
      const item = document.createElement('li')
      item.textContent = `Fila ${issue.fila}: ${issue.mensaje}`
      issuesList.append(item)
    }
    return state.problemas.length
  }

  async function wait(milliseconds) {
    await new Promise((resolve) => window.setTimeout(resolve, milliseconds))
  }

  async function watchImport(jobId) {
    let shownIssues = 0
    while (true) {
      const response = await fetch(appPath(`/api/v1/clientes/importaciones/${encodeURIComponent(jobId)}`), {
        headers: { Accept: 'application/json' },
        credentials: 'same-origin',
      })
      const state = await response.json()
      if (!response.ok) throw new Error(state.mensaje || state.message || 'No se pudo consultar el avance.')
      renderProgress(state)
      shownIssues = appendIssues(state, shownIssues)
      if (state.estado === 'COMPLETADO') {
        showStatus(
          importMessage,
          `Importación completada: ${state.clientesImportados} importados y ${state.filasOmitidas} omitidos de ${state.filasTotales} filas en ${formatElapsed(state.tiempoTranscurridoMs)}.`,
          state.filasOmitidas === 0,
        )
        if (state.problemasAdicionales > 0) {
          const item = document.createElement('li')
          item.textContent = `Hay ${state.problemasAdicionales} filas adicionales con problemas; se muestran como máximo 500 notificaciones.`
          issuesList.append(item)
        }
        importForm.reset()
        try {
          await loadClients()
        } catch (error) {
          showStatus(listMessage, error.message)
        }
        return
      }
      if (state.estado === 'ERROR') throw new Error(state.mensaje)
      await wait(400)
    }
  }

  importForm.addEventListener('submit', async (event) => {
    event.preventDefault()
    issuesList.replaceChildren()
    progressPanel.classList.remove('hidden')
    progressBar.value = 0
    progressCount.textContent = '0 / 0 filas'
    progressSummary.textContent = '0 importados · 0 omitidos'
    progressStage.textContent = 'Subiendo archivo…'
    showStatus(importMessage, 'Preparando importación…')
    submitButton.disabled = true
    const formData = new FormData(importForm)
    try {
      const response = await fetch(appPath('/api/v1/clientes/importaciones'), {
        method: 'POST',
        credentials: 'same-origin',
        body: formData,
      })
      const job = await response.json()
      if (!response.ok) throw new Error(job.mensaje || job.message || 'No se pudo iniciar la importación.')
      renderProgress(job)
      await watchImport(job.id)
    } catch (error) {
      showStatus(importMessage, error.message)
      progressStage.textContent = 'No se pudo completar la importación'
    } finally {
      submitButton.disabled = false
    }
  })

  soapCheck.addEventListener('click', async () => {
    showStatus(importMessage, 'Consultando el servicio SOAP…')
    const namespace = 'http://org.edu/clientes/soap'
    const envelope = `<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:clientes="${namespace}"><soapenv:Header/><soapenv:Body><clientes:listarClientesRequest/></soapenv:Body></soapenv:Envelope>`
    try {
      const response = await fetch(appPath('/ws'), {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'text/xml; charset=utf-8' },
        body: envelope,
      })
      const body = await response.text()
      if (!response.ok) throw new Error('El servicio SOAP no pudo completar la consulta.')
      const xml = new DOMParser().parseFromString(body, 'text/xml')
      if (xml.querySelector('parsererror')) throw new Error('El servicio SOAP devolvió una respuesta inválida.')
      const count = xml.getElementsByTagNameNS(namespace, 'cliente').length
      showStatus(importMessage, `SOAP respondió correctamente: ${count} clientes disponibles.`, true)
    } catch (error) {
      showStatus(importMessage, error.message)
    }
  })

  loadClients().catch((error) => showStatus(listMessage, error.message))
}
