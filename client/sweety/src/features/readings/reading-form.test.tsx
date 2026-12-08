import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { ApiError } from '../../api/http.js'
import { ReadingForm } from './reading-form.js'

const renderForm = (
  onSubmit: (input: {
    date: string
    slot: 'MORNING_FASTING' | 'AFTER_BREAKFAST' | 'AFTER_LUNCH' | 'AFTER_DINNER'
    value: number
  }) => Promise<void> = vi.fn().mockResolvedValue(undefined),
) => {
  render(
    <ReadingForm
      defaultDate="2026-10-15"
      today="2026-10-15"
      onSubmit={onSubmit}
    />,
  )
  return { onSubmit }
}

describe('ReadingForm', () => {
  it('shows the required glucose value message', async () => {
    const user = userEvent.setup()
    renderForm()

    await user.click(screen.getByRole('button', { name: 'Add reading' }))

    expect(
      await screen.findByText('Please enter a glucose value.'),
    ).toBeInTheDocument()
  })

  it.each(['39', '601', '140.5'])(
    'rejects an out-of-range or non-whole value: %s',
    async (value) => {
      const user = userEvent.setup()
      renderForm()

      await user.type(screen.getByLabelText('Glucose value'), value)
      await user.click(screen.getByRole('button', { name: 'Add reading' }))

      expect(
        await screen.findByText('Value must be between 40 and 600 mg/dl.'),
      ).toBeInTheDocument()
    },
  )

  it('rejects a future date', async () => {
    const user = userEvent.setup()
    renderForm()

    fireEvent.change(screen.getByLabelText('Date'), {
      target: { value: '2026-10-16' },
    })
    await user.type(screen.getByLabelText('Glucose value'), '120')
    await user.click(screen.getByRole('button', { name: 'Add reading' }))

    expect(
      await screen.findByText('Date cannot be in the future.'),
    ).toBeInTheDocument()
  })

  it('submits a normalized whole-number reading', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    renderForm(onSubmit)

    await user.selectOptions(screen.getByLabelText('Time slot'), 'AFTER_LUNCH')
    await user.type(screen.getByLabelText('Glucose value'), '148')
    await user.click(screen.getByRole('button', { name: 'Add reading' }))

    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({
        date: '2026-10-15',
        slot: 'AFTER_LUNCH',
        value: 148,
      }),
    )
  })

  it('shows a duplicate-slot API error beside the slot', async () => {
    const user = userEvent.setup()
    const message = 'You already have an After lunch reading for this date.'
    const onSubmit = vi
      .fn()
      .mockRejectedValue(
        new ApiError(409, 'DUPLICATE_SLOT', message, { slot: message }),
      )
    renderForm(onSubmit)

    await user.selectOptions(screen.getByLabelText('Time slot'), 'AFTER_LUNCH')
    await user.type(screen.getByLabelText('Glucose value'), '148')
    await user.click(screen.getByRole('button', { name: 'Add reading' }))

    expect((await screen.findAllByText(message)).length).toBeGreaterThanOrEqual(
      1,
    )
  })
})
