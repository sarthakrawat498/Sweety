import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { AssignedPatientList } from './assigned-patient-list.js'
import type { PatientPageResponse } from './doctor.types.js'

const result: PatientPageResponse = {
  data: [
    {
      id: 'patient-1',
      name: 'Aarav Sharma',
      email: 'aarav@example.com',
      createdAt: '2026-09-01T10:00:00.000Z',
    },
    {
      id: 'patient-2',
      name: 'Meera Iyer',
      email: 'meera@example.com',
      createdAt: '2026-09-02T10:00:00.000Z',
    },
  ],
  pagination: { page: 1, limit: 2, total: 4, totalPages: 2 },
}

describe('AssignedPatientList', () => {
  it('shows assigned patients and selects one', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()

    render(
      <AssignedPatientList
        result={result}
        selectedPatientId="patient-1"
        isLoading={false}
        isError={false}
        onSelect={onSelect}
        onPageChange={vi.fn()}
      />,
    )

    expect(screen.getByText('Aarav Sharma')).toBeInTheDocument()
    expect(screen.getByText('Meera Iyer')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Meera Iyer/i }))
    expect(onSelect).toHaveBeenCalledWith(result.data[1])
  })

  it('moves to the next patient page', async () => {
    const user = userEvent.setup()
    const onPageChange = vi.fn()

    render(
      <AssignedPatientList
        result={result}
        selectedPatientId="patient-1"
        isLoading={false}
        isError={false}
        onSelect={vi.fn()}
        onPageChange={onPageChange}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Next' }))
    expect(onPageChange).toHaveBeenCalledWith(2)
  })

  it('shows a friendly empty state', () => {
    render(
      <AssignedPatientList
        result={{
          data: [],
          pagination: { page: 1, limit: 8, total: 0, totalPages: 0 },
        }}
        isLoading={false}
        isError={false}
        onSelect={vi.fn()}
        onPageChange={vi.fn()}
      />,
    )

    expect(screen.getByText('No assigned patients')).toBeInTheDocument()
    expect(
      screen.getByText('Patients assigned to you will appear here.'),
    ).toBeInTheDocument()
  })
})
