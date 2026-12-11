import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

function validCedula(value) {
  if (!/^[0-9]{10}$/.test(value)) return false
  const province = Number(value.slice(0, 2))
  if (province < 1 || province > 24 || Number(value[2]) > 5) return false

  const digits = Array.from(value, Number)
  const sum = digits.slice(0, 9).reduce((total, digit, index) => {
    const weighted = index % 2 === 0 ? digit * 2 : digit
    return total + (weighted > 9 ? weighted - 9 : weighted)
  }, 0)
  return (10 - sum % 10) % 10 === digits[9]
}

const schema = z.object({
  cedula: z.string().trim().min(1, 'La cédula es obligatoria')
    .refine(validCedula, 'Introduce una cédula ecuatoriana válida'),
  nombreCompleto: z.string().trim().min(1, 'El nombre completo es obligatorio')
    .max(120, 'El nombre completo no puede superar 120 caracteres'),
  correo: z.string().trim().min(1, 'El correo es obligatorio')
    .max(120, 'El correo no puede superar 120 caracteres')
    .pipe(z.email({ pattern: z.regexes.html5Email, error: 'Introduce un correo válido' })),
})

const fields = [
  { name: 'cedula', label: 'Cédula', inputMode: 'numeric' },
  { name: 'nombreCompleto', label: 'Nombre completo', autoComplete: 'name' },
  { name: 'correo', label: 'Correo electrónico', type: 'email', autoComplete: 'email' },
]

function ClientForm({ client, save, onSaved, onClose }) {
  const { register, handleSubmit, setError, clearErrors, formState } = useForm({
    resolver: zodResolver(schema),
    mode: 'onChange',
    defaultValues: {
      cedula: client?.cedula ?? '',
      nombreCompleto: client?.nombreCompleto ?? '',
      correo: client?.correo ?? '',
    },
  })
  const { errors, isValid, isSubmitting } = formState
  const submit = handleSubmit(async (values) => {
    clearErrors('root')
    try {
      await save(values)
      onSaved()
    } catch (error) {
      let hasFieldError = false
      for (const { name } of fields) {
        if (error.campos?.[name]) {
          setError(name, { type: 'server', message: error.campos[name] })
          hasFieldError = true
        }
      }
      if (!hasFieldError) setError('root', { type: 'server', message: error.message })
    }
  })

  return <form className="stack-form" onSubmit={submit} noValidate>
    {fields.map(({ name, label, ...inputProps }) => (
      <label className="field" key={name}>
        <span>{label}</span>
        <input {...inputProps} {...register(name)} required readOnly={isSubmitting}
          aria-invalid={Boolean(errors[name])}
          aria-describedby={errors[name] ? `client-error-${name}` : undefined} />
        {errors[name] && <span id={`client-error-${name}`} className="client-field-error" role="alert">
          {errors[name].message}
        </span>}
      </label>
    ))}
    {errors.root && <div className="error-box" role="alert">{errors.root.message}</div>}
    <div className="modal-actions">
      <button type="button" className="button subtle" onClick={onClose} disabled={isSubmitting}>Cancelar</button>
      <button className="button primary" disabled={!isValid || isSubmitting || fields.some(({ name }) => errors[name])}>
        {isSubmitting ? 'Guardando…' : 'Guardar cliente'}
      </button>
    </div>
  </form>
}

export function ClientDialog({ mode, id, request, endpoint, Modal, onClose, onSaved }) {
  const [client, setClient] = useState(null)
  const [error, setError] = useState('')
  const saving = useRef(false)
  const creating = mode === 'create'
  const viewing = mode === 'view'
  const url = creating ? endpoint : `${endpoint}/${id}`

  useEffect(() => {
    if (creating) return
    const controller = new AbortController()
    request(url, { signal: controller.signal })
      .then((data) => { if (!controller.signal.aborted) setClient(data) })
      .catch((exception) => { if (!controller.signal.aborted) setError(exception.message) })
    return () => controller.abort()
  }, [creating, request, url])

  const save = async (values) => {
    saving.current = true
    try {
      await request(url, {
        method: creating ? 'POST' : 'PUT',
        body: JSON.stringify(values),
      })
    } finally {
      saving.current = false
    }
  }
  const close = () => { if (!saving.current) onClose() }

  return <Modal title={creating ? 'Nuevo cliente' : viewing ? 'Datos del cliente' : 'Editar cliente'} onClose={close}>
    {error && <p className="error-box" role="alert">{error}</p>}
    {!creating && !client && !error && <p role="status">Cargando cliente…</p>}
    {viewing && client && <dl className="client-details">
      <dt>ID</dt><dd>{client.id}</dd>
      <dt>Nombre completo</dt><dd>{client.nombreCompleto}</dd>
      <dt>Cédula</dt><dd>{client.cedula}</dd>
      <dt>Correo electrónico</dt><dd>{client.correo}</dd>
      <dt>Fecha de registro</dt><dd>{client.fechaRegistro ? new Date(client.fechaRegistro).toLocaleString() : '—'}</dd>
    </dl>}
    {!viewing && (creating || client) && <ClientForm client={client} save={save} onSaved={onSaved} onClose={close} />}
  </Modal>
}
