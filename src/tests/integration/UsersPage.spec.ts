import { render, screen, waitFor } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import UsersPage from '@users/pages/UsersPage.vue'

const push = vi.fn()

vi.mock('vue-router', () => ({
  useRouter: () => ({
    push,
  }),
}))

const mockUsers = [
  {
    id: 1,
    name: 'Ana López',
    email: 'ana@example.com',
    role: 'admin',
    status: 'Activo',
  },
  {
    id: 2,
    name: 'Luis García',
    email: 'luis@example.com',
    role: 'user',
    status: 'Activo',
  },
  {
    id: 3,
    name: 'Andrés Pérez',
    email: 'andres@example.com',
    role: 'moderator',
    status: 'Inactivo',
  },
]

beforeEach(() => {
  vi.resetAllMocks()

  global.fetch = vi.fn().mockResolvedValue({
    json: () => Promise.resolve(mockUsers),
  }) as unknown as typeof fetch
})

const renderUsersPage = () =>
  render(UsersPage, {
    global: {
      stubs: {
        NewUserModal: {
          template: '<div data-testid="new-user-modal"></div>',
        },
      },
    },
  })

describe('UsersPage (integración)', () => {
  it('carga usuarios desde la API, permite filtrarlos y navega al detalle', async () => {
    await renderUsersPage()

    await screen.findByText(/Mostrando 3 de 3 usuarios/)

    expect(screen.getByText('Luis García')).toBeInTheDocument()

    const searchInput = screen.getByPlaceholderText('Buscar por nombre')

    await userEvent.clear(searchInput)
    await userEvent.type(searchInput, 'an')

    await screen.findByText(/Mostrando 2 de 3 usuarios/)

    expect(screen.queryByText('Ana López')).toBeInTheDocument()
    expect(screen.queryByText('Andrés Pérez')).toBeInTheDocument()
    expect(screen.queryByText('Luis García')).not.toBeInTheDocument()

    await userEvent.click(screen.getByText('Ana López'))

    expect(push).toHaveBeenCalledTimes(1)
    expect(push).toHaveBeenCalledWith(
      expect.objectContaining({
        params: { id: 1 },
      }),
    )

    const reloadButton = screen.getByRole('button', { name: /recargar usuarios/i })

    await userEvent.click(reloadButton)

    expect(global.fetch).toHaveBeenCalledTimes(2)
    expect(global.fetch).toHaveBeenCalledWith('https://jsonplaceholder.typicode.com/users')
  })

  it('shows validation errors when submitting with empty required fields', async () => {
    render(UsersPage)

    const openButton = screen.getByRole('button', { name: /crear usuario/i })
    await userEvent.click(openButton)

    const acceptButton = screen.getByRole('button', { name: /aceptar/i })
    await userEvent.click(acceptButton)

    expect(
      await screen.findByText(/el nombre debe tener al menos 3 caracteres/i),
    ).toBeInTheDocument()

    expect(await screen.findByText(/deb(es|es) introducir un email válido/i)).toBeInTheDocument()

    expect(screen.getByText(/revisa los campos marcados en rojo/i)).toBeInTheDocument()
  })

  it.skip('allows filling all required fields and submits the form successfully', async () => {
    render(UsersPage)

    const openButton = screen.getByRole('button', { name: /crear usuario/i })
    await userEvent.click(openButton)

    const nameInput = screen.getByLabelText(/^nombre$/i)
    const emailInput = screen.getByLabelText(/email/i)
    const roleSelect = screen.getByLabelText(/rol/i)
    const languageSelect = screen.getByLabelText(/idioma/i)

    await userEvent.type(nameInput, 'Juan Pérez')
    await userEvent.type(emailInput, 'juan@example.com')
    await userEvent.selectOptions(roleSelect, 'admin')
    await userEvent.selectOptions(languageSelect, 'en')

    const acceptButton = screen.getByRole('button', { name: /aceptar/i })
    await userEvent.click(acceptButton)

    await waitFor(() => {
      expect(
        screen.queryByRole('heading', { name: /crear nuevo usuario/i }),
      ).not.toBeInTheDocument()
    })

    expect(localStorage.getItem('new-user-form-draft')).toBeNull()
  })
})
