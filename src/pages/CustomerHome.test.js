import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import CustomerHome from './CustomerHome';
import { parseBookingText, getSlotsAvailable, getApprovedReviews } from '../lib/api';

// Mock the API helpers
jest.mock('../lib/api', () => ({
  parseBookingText: jest.fn(),
  getSlotsAvailable: jest.fn(),
  getApprovedReviews: jest.fn(),
  submitBookingRequest: jest.fn(),
  API_BASE: 'http://localhost:5220',
}));

describe('CustomerHome - AI Booking Assistant', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    getApprovedReviews.mockResolvedValue([]);
    getSlotsAvailable.mockResolvedValue({ availableCapacity: 5 });
  });

  test('toggles to AI assistant view and back to form manually', () => {
    const { container } = render(<CustomerHome />);
    
    // Check toggle button is present
    const toggleBtn = screen.getByText(/Fill this out by chatting instead/i);
    expect(toggleBtn).toBeInTheDocument();

    // Click to switch to AI Assistant
    fireEvent.click(toggleBtn);

    // Verify chat textarea and back button are visible
    const textarea = screen.getByPlaceholderText(/e.g. My name is John/i);
    expect(textarea).toBeInTheDocument();
    const backBtn = screen.getByText(/Back to Form/i);
    expect(backBtn).toBeInTheDocument();

    // Click back button and verify manual form is shown
    fireEvent.click(backBtn);
    expect(container.querySelector('#customerName')).toBeInTheDocument();
  });

  test('successfully parses text and pre-fills the booking form', async () => {
    // Setup mock parse output
    parseBookingText.mockResolvedValue({
      customerName: 'Alice Smith',
      phoneNumber: '123-456-7890',
      email: 'alice@example.com',
      petName: 'Bella',
      petType: 'Dog',
      breed: 'Golden Retriever',
      petAge: 3,
      startDate: '2026-07-20T00:00:00Z',
      endDate: '2026-07-25T00:00:00Z',
      serviceType: 'Boarding',
      specialRequirements: 'Needs daily medication',
      message: 'Excited for Bella stay!',
    });

    const { container } = render(<CustomerHome />);

    // Switch to assistant
    fireEvent.click(screen.getByText(/Fill this out by chatting instead/i));

    // Type prompt and click fill
    const textarea = screen.getByPlaceholderText(/e.g. My name is John/i);
    fireEvent.change(textarea, { target: { value: 'My name is Alice Smith, breed is Golden Retriever...' } });
    fireEvent.click(screen.getByText(/Fill Form/i));

    // Wait for redirect to manual form
    await waitFor(() => {
      expect(container.querySelector('#customerName')).toBeInTheDocument();
    });

    // Assert that fields are correctly pre-filled
    expect(container.querySelector('#customerName').value).toBe('Alice Smith');
    expect(container.querySelector('#phoneNumber').value).toBe('123-456-7890');
    expect(container.querySelector('#email').value).toBe('alice@example.com');
    expect(container.querySelector('#petName').value).toBe('Bella');
    expect(container.querySelector('#petType').value).toBe('Dog');
    expect(container.querySelector('#breed').value).toBe('Golden Retriever');
    expect(container.querySelector('#petAge').value).toBe('3');
    expect(container.querySelector('#checkIn').value).toBe('2026-07-20');
    expect(container.querySelector('#checkOut').value).toBe('2026-07-25');
    expect(container.querySelector('#service').value).toBe('Boarding');
    expect(container.querySelector('#specialRequirements').value).toBe('Needs daily medication');
    
    // Check that pre-filled fields can be edited
    fireEvent.change(container.querySelector('#petName'), { target: { value: 'Bella Updated' } });
    expect(container.querySelector('#petName').value).toBe('Bella Updated');
  });

  test('gracefully handles parsing errors by returning to manual form with empty fields and warning alert', async () => {
    // Setup mock parse failure
    parseBookingText.mockRejectedValue(new Error('Parse failed'));

    const { container } = render(<CustomerHome />);

    // Fill some field manually first to check it gets cleared on error
    fireEvent.change(container.querySelector('#customerName'), { target: { value: 'Stale Name' } });
    expect(container.querySelector('#customerName').value).toBe('Stale Name');

    // Switch to assistant
    fireEvent.click(screen.getByText(/Fill this out by chatting instead/i));

    // Type prompt and click fill
    const textarea = screen.getByPlaceholderText(/e.g. My name is John/i);
    fireEvent.change(textarea, { target: { value: 'Garbage prompt' } });
    fireEvent.click(screen.getByText(/Fill Form/i));

    // Wait for redirect to manual form and assert error alert is visible
    await waitFor(() => {
      expect(screen.getByText(/Couldn't understand that, please fill the form manually/i)).toBeInTheDocument();
    });

    // Check that form was cleared and fields are empty
    expect(container.querySelector('#customerName').value).toBe('');
  });
});
