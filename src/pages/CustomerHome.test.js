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

  test('detects pet details from an attached photo in AI assistant and attaches it to the booking form', async () => {
    parseBookingText.mockResolvedValue({
      petType: 'Dog',
      breed: 'Golden Retriever',
      imageCategory: 'pet_photo',
      photoSummary: 'Spotted a Golden Retriever (Dog) in your photo.',
    });

    const { container } = render(<CustomerHome />);

    fireEvent.click(screen.getByText(/Fill this out by chatting instead/i));

    const file = new File(['dummy-image'], 'buddy.jpg', { type: 'image/jpeg' });
    const fileInput = container.querySelector('#chatImage');
    fireEvent.change(fileInput, { target: { files: [file] } });

    expect(screen.getByText('buddy.jpg')).toBeInTheDocument();

    fireEvent.click(screen.getByText(/Fill Form/i));

    await waitFor(() => {
      expect(container.querySelector('#petType')).toBeInTheDocument();
    });

    expect(parseBookingText).toHaveBeenCalledWith('', file);
    expect(container.querySelector('#petType').value).toBe('Dog');
    expect(container.querySelector('#breed').value).toBe('Golden Retriever');
    expect(screen.getByText(/Spotted a Golden Retriever \(Dog\) in your photo\./i)).toBeInTheDocument();
    expect(screen.getByText('buddy.jpg')).toBeInTheDocument();
  });

  test('extracts details from a document image without attaching it as the pet photo', async () => {
    parseBookingText.mockResolvedValue({
      petName: 'Milo',
      petType: 'Cat',
      specialRequirements: 'Vaccinated, needs hypoallergenic food',
      imageCategory: 'document_or_note',
      photoSummary: 'Extracted pet name and dietary requirements from the vet card.',
    });

    const { container } = render(<CustomerHome />);

    fireEvent.click(screen.getByText(/Fill this out by chatting instead/i));

    const docFile = new File(['vet-card'], 'vet-card.png', { type: 'image/png' });
    fireEvent.change(container.querySelector('#chatImage'), { target: { files: [docFile] } });
    fireEvent.click(screen.getByText(/Fill Form/i));

    await waitFor(() => {
      expect(container.querySelector('#petName')).toBeInTheDocument();
    });

    expect(container.querySelector('#petName').value).toBe('Milo');
    expect(container.querySelector('#petType').value).toBe('Cat');
    expect(container.querySelector('#specialRequirements').value).toBe('Vaccinated, needs hypoallergenic food');
    expect(screen.getByText(/Extracted pet name and dietary requirements from the vet card\./i)).toBeInTheDocument();
    expect(screen.queryByText(/Attached:/i)).not.toBeInTheDocument();
  });

  test('stays in AI assistant with helpful message when an unrelated image has no booking info', async () => {
    parseBookingText.mockResolvedValue({
      imageCategory: 'unrelated',
      photoSummary: 'The image shows a parked car with no pet or booking details.',
    });

    const { container } = render(<CustomerHome />);

    fireEvent.click(screen.getByText(/Fill this out by chatting instead/i));

    const randomFile = new File(['car'], 'car.jpg', { type: 'image/jpeg' });
    fireEvent.change(container.querySelector('#chatImage'), { target: { files: [randomFile] } });
    fireEvent.click(screen.getByText(/Fill Form/i));

    await waitFor(() => {
      expect(screen.getByText(/The image shows a parked car with no pet or booking details\./i)).toBeInTheDocument();
    });

    expect(container.querySelector('#chatImage')).toBeInTheDocument();
  });

  test('records voice audio via MediaRecorder and pre-fills booking form with transcript', async () => {
    const stopTrackMock = jest.fn();
    const originalMediaDevices = navigator.mediaDevices;
    const originalMediaRecorder = global.MediaRecorder;

    let capturedRecorder = null;
    class MockMediaRecorder {
      constructor(stream, options) {
        this.stream = stream;
        this.mimeType = options?.mimeType || 'audio/webm';
        this.state = 'inactive';
        this.ondataavailable = null;
        this.onstop = null;
        capturedRecorder = this;
      }
      start() {
        this.state = 'recording';
      }
      stop() {
        this.state = 'inactive';
        if (this.ondataavailable) {
          this.ondataavailable({ data: new Blob(['voice-bytes'], { type: 'audio/webm' }) });
        }
        if (this.onstop) {
          this.onstop();
        }
      }
      static isTypeSupported(type) {
        return type === 'audio/webm';
      }
    }

    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: {
        getUserMedia: jest.fn().mockResolvedValue({
          getTracks: () => [{ stop: stopTrackMock }],
        }),
      },
    });
    global.MediaRecorder = MockMediaRecorder;

    parseBookingText.mockResolvedValue({
      customerName: 'Priya Sharma',
      petName: 'Bruno',
      petType: 'Dog',
      serviceType: 'Boarding',
      startDate: '2026-12-10',
      endDate: '2026-12-12',
      transcript: 'Hi, this is Priya Sharma. Book boarding for my dog Bruno from December 10 to December 12.',
    });

    try {
      const { container } = render(<CustomerHome />);

      fireEvent.click(screen.getByText(/Fill this out by chatting instead/i));
      fireEvent.click(screen.getByText(/Speak Request/i));

      await waitFor(() => {
        expect(screen.getByText(/Stop Recording/i)).toBeInTheDocument();
      });

      expect(capturedRecorder).not.toBeNull();
      fireEvent.click(screen.getByText(/Stop Recording/i));

      await waitFor(() => {
        expect(screen.getByText(/Voice note ready/i)).toBeInTheDocument();
      });
      expect(stopTrackMock).toHaveBeenCalled();

      fireEvent.click(screen.getByText(/Fill Form/i));

      await waitFor(() => {
        expect(container.querySelector('#customerName')).toBeInTheDocument();
      });

      expect(parseBookingText).toHaveBeenCalledWith('', null, expect.any(File));
      expect(container.querySelector('#customerName').value).toBe('Priya Sharma');
      expect(container.querySelector('#petName').value).toBe('Bruno');
      expect(container.querySelector('#petType').value).toBe('Dog');
      expect(container.querySelector('#service').value).toBe('Boarding');
      expect(container.querySelector('#checkIn').value).toBe('2026-12-10');
      expect(container.querySelector('#checkOut').value).toBe('2026-12-12');
      expect(screen.getByText(/AI Voice Transcript:/i)).toBeInTheDocument();
    } finally {
      Object.defineProperty(navigator, 'mediaDevices', {
        configurable: true,
        value: originalMediaDevices,
      });
      global.MediaRecorder = originalMediaRecorder;
    }
  });

  test('shows helpful message when voice recording is unsupported in browser', async () => {
    const originalMediaDevices = navigator.mediaDevices;
    const originalMediaRecorder = global.MediaRecorder;

    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: undefined,
    });
    global.MediaRecorder = undefined;

    try {
      render(<CustomerHome />);
      fireEvent.click(screen.getByText(/Fill this out by chatting instead/i));
      fireEvent.click(screen.getByText(/Speak Request/i));

      expect(screen.getByText(/Voice recording is not supported in this browser/i)).toBeInTheDocument();
    } finally {
      Object.defineProperty(navigator, 'mediaDevices', {
        configurable: true,
        value: originalMediaDevices,
      });
      global.MediaRecorder = originalMediaRecorder;
    }
  });
});
