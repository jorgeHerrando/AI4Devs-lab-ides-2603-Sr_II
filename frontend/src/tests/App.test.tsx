import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import App from '../App';

beforeEach(() => {
  (global.fetch as jest.Mock) = jest.fn();
});

afterEach(() => {
  jest.resetAllMocks();
});

test('shows Add Candidate action on dashboard', () => {
  render(<App />);
  expect(screen.getByRole('button', { name: /add candidate/i })).toBeInTheDocument();
});

test('validates required fields before submit', async () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: /add candidate/i }));
  fireEvent.click(screen.getByRole('button', { name: /save candidate/i }));

  expect(await screen.findByText(/first name is required/i)).toBeInTheDocument();
  expect(screen.getByText(/cv file is required/i)).toBeInTheDocument();
});

test('shows confirmation after successful submission', async () => {
  (global.fetch as jest.Mock).mockResolvedValue({
    ok: true,
    json: async () => ({
      message: 'Candidate added successfully',
      data: {
        id: 1,
        firstName: 'Ada',
        lastName: 'Lovelace',
        email: 'ada@example.com',
        cvFilePath: '/files/ada.pdf',
        createdAt: new Date().toISOString(),
      },
    }),
  });

  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: /add candidate/i }));
  fireEvent.change(screen.getByLabelText(/first name/i), {
    target: { value: 'Ada' },
  });
  fireEvent.change(screen.getByLabelText(/last name/i), {
    target: { value: 'Lovelace' },
  });
  fireEvent.change(screen.getByLabelText(/email/i), {
    target: { value: 'ada@example.com' },
  });
  fireEvent.change(screen.getByLabelText(/phone/i), {
    target: { value: '123456' },
  });
  fireEvent.change(screen.getByLabelText(/address/i), {
    target: { value: 'London' },
  });
  fireEvent.change(screen.getByLabelText(/education/i), {
    target: { value: 'Math' },
  });
  fireEvent.change(screen.getByLabelText(/work experience/i), {
    target: { value: 'Analytical Engine' },
  });
  const fileInput = screen.getByLabelText(/cv \(pdf or docx\)/i);
  const file = new File(['pdf'], 'resume.pdf', { type: 'application/pdf' });
  fireEvent.change(fileInput, { target: { files: [file] } });

  fireEvent.click(screen.getByRole('button', { name: /save candidate/i }));

  await waitFor(() => {
    expect(screen.getByText(/has been added successfully/i)).toBeInTheDocument();
  });
});

test('shows server error message when request fails', async () => {
  (global.fetch as jest.Mock).mockResolvedValue({
    ok: false,
    json: async () => ({
      error: {
        message: 'Server unavailable',
      },
    }),
  });

  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: /add candidate/i }));
  fireEvent.change(screen.getByLabelText(/first name/i), {
    target: { value: 'Ada' },
  });
  fireEvent.change(screen.getByLabelText(/last name/i), {
    target: { value: 'Lovelace' },
  });
  fireEvent.change(screen.getByLabelText(/email/i), {
    target: { value: 'ada@example.com' },
  });
  fireEvent.change(screen.getByLabelText(/phone/i), {
    target: { value: '123456' },
  });
  fireEvent.change(screen.getByLabelText(/address/i), {
    target: { value: 'London' },
  });
  fireEvent.change(screen.getByLabelText(/education/i), {
    target: { value: 'Math' },
  });
  fireEvent.change(screen.getByLabelText(/work experience/i), {
    target: { value: 'Analytical Engine' },
  });
  const file = new File(['docx'], 'resume.docx', {
    type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  });
  fireEvent.change(screen.getByLabelText(/cv \(pdf or docx\)/i), {
    target: { files: [file] },
  });

  fireEvent.click(screen.getByRole('button', { name: /save candidate/i }));

  expect(await screen.findByText(/server unavailable/i)).toBeInTheDocument();
});
