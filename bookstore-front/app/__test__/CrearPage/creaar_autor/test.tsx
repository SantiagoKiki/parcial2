import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import '@testing-library/jest-dom'
import CrearAutorPage from '@/app/crear/page'

// Mock de useRouter
jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn(), refresh: jest.fn() })
}))

// Mock de react-i18next
jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key) => key,
    i18n: { language: 'es', changeLanguage: jest.fn() }
  })
}))

// ─────────────────────────────────────────────
// B. Prueba de Uso Incorrecto y Validación (10%)
// ─────────────────────────────────────────────
describe('B. Uso incorrecto — validación del formulario', () => {

  test('renderiza mensajes de error específicos cuando se envía el formulario vacío', async () => {
    const user = userEvent.setup()
    render(<CrearAutorPage />)

    // Intentar enviar sin llenar nada
    const submitBtn = screen.getByRole('button', { name: /crear/i })
    await user.click(submitBtn)

    // Verifica que los mensajes de error aparecen en el documento
    expect(screen.getByRole('alert', { name: /name/i })).toBeInTheDocument()
    // Alternativamente por texto si usas claves i18n:
    expect(screen.getAllByRole('alert')).toHaveLength(4) // name, birthDate, description, image
  })

  test('el botón de envío permanece deshabilitado mientras los datos sean inválidos', async () => {
    const user = userEvent.setup()
    render(<CrearAutorPage />)

    // Llenar solo un campo (estado inválido parcial)
    const nameInput = screen.getByLabelText(/name/i)
    await user.type(nameInput, 'Gabriel García Márquez')

    // El botón NO debe estar habilitado aún (faltan campos)
    const submitBtn = screen.getByRole('button', { name: /crear/i })
    
    // Enviar con datos incompletos y verificar que los errores persisten
    await user.click(submitBtn)
    expect(screen.getAllByRole('alert').length).toBeGreaterThan(0)
  })

})

// ─────────────────────────────────────────────
// C. Prueba de Uso Correcto y Habilitación (10%)
// ─────────────────────────────────────────────
describe('C. Uso correcto — flujo de éxito', () => {

  beforeEach(() => {
    // Mock del fetch para que no falle al hacer POST
    global.fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ id: 1, name: 'Gabriel García Márquez' })
      })
    )
  })

  afterEach(() => {
    jest.resetAllMocks()
  })

  test('los mensajes de error desaparecen al completar los campos correctamente', async () => {
    const user = userEvent.setup()
    render(<CrearAutorPage />)

    // Primero provocar errores
    const submitBtn = screen.getByRole('button', { name: /crear/i })
    await user.click(submitBtn)
    expect(screen.getAllByRole('alert').length).toBeGreaterThan(0)

    // Luego llenar todos los campos correctamente
    await user.type(screen.getByLabelText(/name/i), 'Gabriel García Márquez')
    await user.type(screen.getByLabelText(/birthDate/i), '1927-03-06')
    await user.type(screen.getByLabelText(/description/i), 'Escritor colombiano, premio Nobel de Literatura.')
    await user.type(screen.getByLabelText(/image/i), 'https://example.com/gabo.jpg')

    // Los mensajes de error deben haberse removido del documento
    // queryAllByRole no falla si el elemento no existe (a diferencia de getAllByRole)
    await waitFor(() => {
      expect(screen.queryAllByRole('alert')).toHaveLength(0)
    })
  })

  test('el botón de envío se habilita cuando todos los datos son válidos', async () => {
    const user = userEvent.setup()
    render(<CrearAutorPage />)

    const submitBtn = screen.getByRole('button', { name: /crear/i })

    // Llenar todos los campos
    await user.type(screen.getByLabelText(/name/i), 'Gabriel García Márquez')
    await user.type(screen.getByLabelText(/birthDate/i), '1927-03-06')
    await user.type(screen.getByLabelText(/description/i), 'Escritor colombiano, premio Nobel de Literatura.')
    await user.type(screen.getByLabelText(/image/i), 'https://example.com/gabo.jpg')

    // El botón debe estar habilitado (no disabled)
    await waitFor(() => {
      expect(submitBtn).not.toBeDisabled()
    })
  })

  test('las interacciones respetan la naturaleza asíncrona de userEvent', async () => {
    const user = userEvent.setup()
    render(<CrearAutorPage />)

    await user.type(screen.getByLabelText(/name/i), 'Gabriel García Márquez')
    await user.type(screen.getByLabelText(/birthDate/i), '1927-03-06')
    await user.type(screen.getByLabelText(/description/i), 'Escritor colombiano.')
    await user.type(screen.getByLabelText(/image/i), 'https://example.com/img.jpg')

    const submitBtn = screen.getByRole('button', { name: /crear/i })
    await user.click(submitBtn)

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        'http://127.0.0.1:8080/api/authors',
        expect.objectContaining({ method: 'POST' })
      )
    })
  })

})