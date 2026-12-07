// CustomerHome.js
import React, { useState, useEffect } from 'react';
import { 
  submitBookingRequest, 
  submitReview, 
  getApprovedReviews, 
  API_BASE,
  parseBookingText
} from '../lib/api';
import '../App.css';

function CustomerHome() {
  // Booking Form State
  const [customerName, setCustomerName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [petName, setPetName] = useState('');
  const [petType, setPetType] = useState('');
  const [breed, setBreed] = useState('');
  const [petAge, setPetAge] = useState('');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [service, setService] = useState('');
  const [specialRequirements, setSpecialRequirements] = useState('');
  const [message, setMessage] = useState('');
  const [petPhoto, setPetPhoto] = useState(null);
  const [petPhotoPreview, setPetPhotoPreview] = useState(null);
  
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState(null);
  const [bookingSuccess, setBookingSuccess] = useState(null);

  // AI Assistant State
  const [showChatInput, setShowChatInput] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState(null);

  // Testimonials/Reviews State
  const [approvedReviews, setApprovedReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewsError, setReviewsError] = useState(null);

  // Review Submission State
  const [revCustomerName, setRevCustomerName] = useState('');
  const [revRating, setRevRating] = useState(5);
  const [revReviewText, setRevReviewText] = useState('');
  const [revPetName, setRevPetName] = useState('');
  const [revPetPhoto, setRevPetPhoto] = useState(null);
  const [revPetPhotoPreview, setRevPetPhotoPreview] = useState(null);

  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState(null);
  const [reviewSuccess, setReviewSuccess] = useState(null);

  // Load approved reviews on mount
  useEffect(() => {
    loadApprovedReviews();
  }, []);

  const clearForm = () => {
    setCustomerName('');
    setPhoneNumber('');
    setEmail('');
    setPetName('');
    setPetType('');
    setBreed('');
    setPetAge('');
    setCheckIn('');
    setCheckOut('');
    setService('');
    setSpecialRequirements('');
    setMessage('');
    setPetPhoto(null);
    setPetPhotoPreview(null);
  };

  const handleChatSubmit = async (e) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;

    setChatLoading(true);
    setChatError(null);
    setBookingError(null);
    
    try {
      const data = await parseBookingText(chatMessage);
      console.log('RAW PARSE RESPONSE:', JSON.stringify(data, null, 2));
      
      // Clear form first to make sure we don't carry over stale/partially invalid values
      clearForm();

      // Populate form states
      if (data.customerName) setCustomerName(data.customerName);
      if (data.phoneNumber) setPhoneNumber(data.phoneNumber);
      if (data.email) setEmail(data.email);
      if (data.petName) setPetName(data.petName);
      if (data.petType) {
        const normalizedPet = String(data.petType).trim().toLowerCase();
        if (normalizedPet === 'dog') setPetType('Dog');
        else if (normalizedPet === 'cat') setPetType('Cat');
        else setPetType('Other');
      }
      if (data.breed) setBreed(data.breed);
      if (data.petAge !== undefined && data.petAge !== null && data.petAge !== '') {
        const parsedAge = Number.parseInt(data.petAge, 10);
        if (!Number.isNaN(parsedAge) && parsedAge >= 0) {
          setPetAge(String(parsedAge));
        }
      }
      
      if (data.startDate) {
        const dateVal = String(data.startDate).split('T')[0].trim();
        if (/^\d{4}-\d{2}-\d{2}$/.test(dateVal)) {
          setCheckIn(dateVal);
        }
      }
      if (data.endDate) {
        const dateVal = String(data.endDate).split('T')[0].trim();
        if (/^\d{4}-\d{2}-\d{2}$/.test(dateVal)) {
          setCheckOut(dateVal);
        }
      }
      
      if (data.serviceType) {
        const normalizedService = String(data.serviceType).trim().toLowerCase();
        if (normalizedService.includes('daycare')) setService('Daycare');
        else if (normalizedService.includes('groom')) setService('Grooming');
        else if (normalizedService.includes('board') || normalizedService.includes('stay') || normalizedService.includes('premium')) setService('Boarding');
      }
      if (data.specialRequirements) setSpecialRequirements(data.specialRequirements);
      if (data.message) setMessage(data.message);

      setShowChatInput(false);
      setChatMessage('');
    } catch (err) {
      console.error('CHAT SUBMIT ERROR:', err.message, err);
      clearForm();
      setChatError("Couldn't understand that, please fill the form manually");
      setShowChatInput(false);
      setChatMessage('');
    } finally {
      setChatLoading(false);
    }
  };

  const loadApprovedReviews = async () => {
    setReviewsLoading(true);
    setReviewsError(null);
    try {
      const data = await getApprovedReviews();
      setApprovedReviews(data);
    } catch (err) {
      setReviewsError(err.message || 'Failed to load customer reviews.');
    } finally {
      setReviewsLoading(false);
    }
  };

  // File Handlers
  const handleBookingPhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert("Image exceeds the maximum upload limit of 5 MB.");
        e.target.value = null;
        return;
      }
      setPetPhoto(file);
      setPetPhotoPreview(URL.createObjectURL(file));
    }
  };

  const handleReviewPhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert("Image exceeds the maximum upload limit of 5 MB.");
        e.target.value = null;
        return;
      }
      setRevPetPhoto(file);
      setRevPetPhotoPreview(URL.createObjectURL(file));
    }
  };

  // Booking Submit Handler
  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    setBookingError(null);
    setBookingSuccess(null);
    setChatError(null);
    setBookingLoading(true);

    const formData = new FormData();
    formData.append("CustomerName", customerName);
    formData.append("PhoneNumber", phoneNumber);
    formData.append("Email", email);
    formData.append("PetName", petName);
    formData.append("PetType", petType);
    formData.append("Breed", breed);
    formData.append("PetAge", petAge);
    formData.append("StartDate", checkIn);
    formData.append("EndDate", checkOut);
    formData.append("ServiceType", service);
    formData.append("SpecialRequirements", specialRequirements);
    formData.append("Message", message);
    if (petPhoto) {
      formData.append("PetPhoto", petPhoto);
    }

    try {
      const response = await submitBookingRequest(formData);
      if (response.success) {
        setBookingSuccess("Your booking request has been submitted successfully! Our team will verify and get back to you shortly.");
        // Reset form
        setCustomerName('');
        setPhoneNumber('');
        setEmail('');
        setPetName('');
        setPetType('');
        setBreed('');
        setPetAge('');
        setCheckIn('');
        setCheckOut('');
        setService('');
        setSpecialRequirements('');
        setMessage('');
        setPetPhoto(null);
        setPetPhotoPreview(null);
      }
    } catch (err) {
      setBookingError(err.message || "An error occurred while submitting booking request.");
    } finally {
      setBookingLoading(false);
    }
  };

  // Review Submit Handler
  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewError(null);
    setReviewSuccess(null);
    setReviewSubmitting(true);

    const formData = new FormData();
    formData.append("CustomerName", revCustomerName);
    formData.append("Rating", revRating);
    formData.append("ReviewText", revReviewText);
    formData.append("PetName", revPetName);
    if (revPetPhoto) {
      formData.append("PetPhoto", revPetPhoto);
    }

    try {
      const response = await submitReview(formData);
      if (response.success) {
        setReviewSuccess("Thank you! Your review has been submitted and is currently awaiting moderation.");
        setRevCustomerName('');
        setRevRating(5);
        setRevReviewText('');
        setRevPetName('');
        setRevPetPhoto(null);
        setRevPetPhotoPreview(null);
      }
    } catch (err) {
      setReviewError(err.message || "An error occurred while submitting review.");
    } finally {
      setReviewSubmitting(false);
    }
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Pet Boarding & Hostel Services</h1>
        <nav>
          <ul>
            <li><a href="#services">Services</a></li>
            <li><a href="#booking">Booking</a></li>
            <li><a href="#gallery">Gallery</a></li>
            <li><a href="#testimonials">Testimonials</a></li>
            <li><a href="/owner/login" className="owner-nav-link">Owner Login</a></li>
          </ul>
        </nav>
      </header>

      <main>
        <section id="hero" className="hero-section">
          <div className="hero-content">
            <h2>Quality Care for Your Furry Friends</h2>
            <p>Professional pet boarding services with love and attention</p>
            <a href="#booking" className="primary-button" style={{ textDecoration: 'none', display: 'inline-block', textAlign: 'center' }}>Book Stay Now</a>
          </div>
        </section>

        <section id="services" className="services-section">
          <h2>Our Services</h2>
          <div className="service-cards">
            <div className="service-card">
              <h3>Basic Boarding</h3>
              <p>Comfortable accommodations with regular feeding and exercise</p>
              <p className="price">From Rs. 3000/night</p>
            </div>
            <div className="service-card">
              <h3>Premium Care</h3>
              <p>Luxury accommodations with extra playtime and special treats</p>
              <p className="price">From Rs. 4500/night</p>
            </div>
            <div className="service-card">
              <h3>Grooming</h3>
              <p>Bath, brushing, and nail trimming services available</p>
              <p className="price">From Rs. 8000/night</p>
            </div>
          </div>
        </section>

        <section id="booking" className="booking-section">
          <h2>Book a Stay</h2>
          
          {bookingSuccess && (
            <div className="alert alert-success booking-alert booking-alert-success">
              {bookingSuccess}
            </div>
          )}

          {bookingError && (
            <div className="alert alert-error booking-alert booking-alert-error">
              {bookingError}
            </div>
          )}

          {chatError && (
            <div className="alert alert-error booking-alert booking-alert-error">
              {chatError}
            </div>
          )}

          {showChatInput ? (
            <div className="chat-assistant-container">
              <h3>✨ AI Booking Assistant</h3>
              <p className="chat-assistant-subtitle">
                Describe your booking details (name, pet, dates, service) in natural language, and the assistant will pre-fill the form for you!
              </p>

              <form onSubmit={handleChatSubmit}>
                <div className="form-group">
                  <textarea
                    value={chatMessage}
                    onChange={(e) => setChatMessage(e.target.value)}
                    placeholder="e.g. My name is John Doe, phone 1234567, email john@example.com. I want to book basic boarding for my dog Max (Pug, 3 years old) from August 10, 2026 to August 15, 2026."
                    rows="4"
                    required
                    disabled={chatLoading}
                  />
                </div>
                <div className="chat-assistant-actions">
                  <button 
                    type="submit" 
                    className="primary-button" 
                    disabled={chatLoading}
                  >
                    {chatLoading ? "Parsing message..." : "Fill Form"}
                  </button>
                  <button 
                    type="button" 
                    className="secondary-button"
                    onClick={() => {
                      setShowChatInput(false);
                      setChatError(null);
                    }}
                    disabled={chatLoading}
                  >
                    Back to Form
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <>
              <div className="booking-mode-bar">
                <button
                  type="button"
                  className="ai-toggle-button"
                  onClick={() => {
                    setShowChatInput(true);
                    setChatError(null);
                    setBookingError(null);
                  }}
                >
                  ✨ Fill this out by chatting instead
                </button>
              </div>

              <form className="booking-form" onSubmit={handleBookingSubmit}>
                <div className="form-group-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                  <div className="form-group">
                    <label htmlFor="customerName">Your Name</label>
                    <input 
                      type="text" 
                      id="customerName" 
                      value={customerName} 
                      onChange={(e) => setCustomerName(e.target.value)} 
                      required 
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="phoneNumber">Phone Number</label>
                    <input 
                      type="tel" 
                      id="phoneNumber" 
                      value={phoneNumber} 
                      onChange={(e) => setPhoneNumber(e.target.value)} 
                      required 
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="email">Email Address</label>
                  <input 
                    type="email" 
                    id="email" 
                    value={email} 
                    onChange={(e) => setEmail(e.target.value)} 
                    required 
                  />
                </div>

                <div className="form-group-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px', marginTop: '15px' }}>
                  <div className="form-group">
                    <label htmlFor="petName">Pet Name</label>
                    <input 
                      type="text" 
                      id="petName" 
                      value={petName} 
                      onChange={(e) => setPetName(e.target.value)} 
                      required 
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="petType">Pet Type</label>
                    <select 
                      id="petType" 
                      value={petType} 
                      onChange={(e) => setPetType(e.target.value)} 
                      required
                    >
                      <option value="">Select type</option>
                      <option value="Dog">Dog</option>
                      <option value="Cat">Cat</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label htmlFor="breed">Breed (Optional)</label>
                    <input 
                      type="text" 
                      id="breed" 
                      value={breed} 
                      onChange={(e) => setBreed(e.target.value)} 
                    />
                  </div>
                </div>

                <div className="form-group-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginTop: '15px' }}>
                  <div className="form-group">
                    <label htmlFor="petAge">Pet Age (Years)</label>
                    <input 
                      type="number" 
                      id="petAge" 
                      value={petAge} 
                      onChange={(e) => setPetAge(e.target.value)} 
                      required 
                      min="0"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="service">Service Type</label>
                    <select 
                      id="service" 
                      value={service} 
                      onChange={(e) => setService(e.target.value)} 
                      required
                    >
                      <option value="">Select service</option>
                      <option value="Boarding">Basic Boarding</option>
                      <option value="Daycare">Daycare</option>
                      <option value="Grooming">Grooming</option>
                    </select>
                  </div>
                </div>

                <div className="form-group-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginTop: '15px' }}>
                  <div className="form-group">
                    <label htmlFor="checkIn">Check-in Date</label>
                    <input 
                      type="date" 
                      id="checkIn" 
                      value={checkIn} 
                      onChange={(e) => setCheckIn(e.target.value)} 
                      required 
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="checkOut">Check-out Date</label>
                    <input 
                      type="date" 
                      id="checkOut" 
                      value={checkOut} 
                      onChange={(e) => setCheckOut(e.target.value)} 
                      required 
                    />
                  </div>
                </div>

                <div style={{
                  marginTop: '15px',
                  padding: '12px 16px',
                  borderRadius: '6px',
                  backgroundColor: '#E8F4FD',
                  border: '1px solid #BEE3F8',
                  color: '#2C5282',
                  fontSize: '0.9rem'
                }}>
                  We have received your request. Our team will contact you within 4 hours.<br/>
                  For urgent assistance, please call: <strong>+91-XXXXXXXXXX</strong>
                </div>

                <div className="form-group" style={{ marginTop: '15px' }}>
                  <label htmlFor="specialRequirements">Special Requirements</label>
                  <textarea 
                    id="specialRequirements" 
                    value={specialRequirements} 
                    onChange={(e) => setSpecialRequirements(e.target.value)} 
                    rows="3"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="message">Message to Hostel (Optional)</label>
                  <textarea 
                    id="message" 
                    value={message} 
                    onChange={(e) => setMessage(e.target.value)} 
                    rows="3"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="petPhoto">Pet Photo (Optional)</label>
                  <input 
                    type="file" 
                    id="petPhoto" 
                    accept="image/*" 
                    onChange={handleBookingPhotoChange} 
                  />
                  {petPhotoPreview && (
                    <div style={{ marginTop: '10px' }}>
                      <img 
                        src={petPhotoPreview} 
                        alt="Pet Preview" 
                        style={{ maxWidth: '150px', maxHeight: '150px', borderRadius: '8px', border: '1px solid #CCC' }} 
                      />
                    </div>
                  )}
                </div>

                <button type="submit" className="primary-button" disabled={bookingLoading} style={{ marginTop: '15px', width: '100%' }}>
                  {bookingLoading ? "Submitting Booking..." : "Submit Booking"}
                </button>
              </form>
            </>
          )}
        </section>

        <section id="gallery" className="gallery-section">
          <h2>Pet Gallery</h2>
          <div className="gallery-grid">
            <div className="gallery-item">
              <img src="https://i.pinimg.com/736x/82/e2/8a/82e28ab029a0a250664dc96342d8832d.jpg" alt="Pet 1" />
            </div>
            <div className="gallery-item">
              <img src="https://i.pinimg.com/736x/05/b5/92/05b59254122f852d049c45c57e02fa96.jpg" alt="Pet 2" />
            </div>
            <div className="gallery-item">
              <img src="https://i.pinimg.com/736x/b4/83/5a/b4835a8e99caf0b2a94ff94d21e7c2d1.jpg" alt="Pet 3" />
            </div>
            <div className="gallery-item">
              <img src="https://i.pinimg.com/736x/dd/5e/a7/dd5ea71345a43fd3f7e9af0c53b7aadf.jpg" alt="Pet 4" />
            </div>
          </div>
        </section>

        <section id="testimonials" className="testimonials-section">
          <h2>What Our Customers Say</h2>
          
          {reviewsLoading && <p style={{ textAlign: 'center' }}>Loading reviews...</p>}
          {reviewsError && <p style={{ color: 'red', textAlign: 'center' }}>{reviewsError}</p>}
          
          {!reviewsLoading && !reviewsError && approvedReviews.length === 0 && (
            <div style={{ textAlign: 'center', padding: '30px', color: '#777', backgroundColor: '#FFF', borderRadius: '8px', border: '1px solid #eee' }}>
              No reviews approved yet. Be the first to share your experience below!
            </div>
          )}

          {!reviewsLoading && approvedReviews.length > 0 && (
            <div className="testimonial-cards">
              {approvedReviews.map((rev) => (
                <div className="testimonial-card" key={rev.id}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '10px' }}>
                    {rev.petPhotoUrl ? (
                      <img 
                        src={`${API_BASE}${rev.petPhotoUrl}`} 
                        alt={rev.petName || rev.customerName} 
                        style={{ width: '60px', height: '60px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #8B5A2B' }} 
                      />
                    ) : (
                      <div style={{ width: '60px', height: '60px', borderRadius: '50%', backgroundColor: '#E2725B', color: '#FFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                        {rev.customerName.charAt(0)}
                      </div>
                    )}
                    <div>
                      <h4 style={{ margin: 0, fontSize: '1rem', color: '#8B5A2B' }}>{rev.customerName}</h4>
                      {rev.petName && <span style={{ fontSize: '0.8rem', color: '#777' }}>Owner of {rev.petName}</span>}
                    </div>
                  </div>
                  <div style={{ color: '#FFD700', fontSize: '1.1rem', marginBottom: '8px' }}>
                    {"★".repeat(rev.rating)}{"☆".repeat(5 - rev.rating)}
                  </div>
                  <p style={{ fontStyle: 'italic', margin: 0 }}>"{rev.reviewText}"</p>
                  <span style={{ fontSize: '0.75rem', color: '#999', display: 'block', marginTop: '10px' }}>
                    Submitted: {new Date(rev.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Review Submission Form Container */}
          <div className="review-submission-container" style={{ marginTop: '50px', backgroundColor: '#FFF', padding: '30px', borderRadius: '12px', border: '1px solid rgba(139, 90, 43, 0.1)', boxShadow: '0 4px 6px rgba(0,0,0,0.02)' }}>
            <h3 style={{ margin: '0 0 20px 0', color: '#8B5A2B', borderBottom: '1px solid #eee', paddingBottom: '10px' }}>Share Your Experience</h3>
            
            {reviewSuccess && (
              <div className="alert alert-success" style={{ backgroundColor: '#D1E7DD', color: '#0F5132', padding: '15px', borderRadius: '8px', marginBottom: '20px' }}>
                {reviewSuccess}
              </div>
            )}

            {reviewError && (
              <div className="alert alert-error" style={{ backgroundColor: '#F8D7DA', color: '#842029', padding: '15px', borderRadius: '8px', marginBottom: '20px' }}>
                {reviewError}
              </div>
            )}

            <form onSubmit={handleReviewSubmit}>
              <div className="form-group-grid" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px' }}>
                <div className="form-group">
                  <label htmlFor="revCustomerName">Your Name</label>
                  <input 
                    type="text" 
                    id="revCustomerName" 
                    value={revCustomerName} 
                    onChange={(e) => setRevCustomerName(e.target.value)} 
                    required 
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="revRating">Rating</label>
                  <select 
                    id="revRating" 
                    value={revRating} 
                    onChange={(e) => setRevRating(Number(e.target.value))} 
                    required
                  >
                    <option value="5">5 Stars</option>
                    <option value="4">4 Stars</option>
                    <option value="3">3 Stars</option>
                    <option value="2">2 Stars</option>
                    <option value="1">1 Star</option>
                  </select>
                </div>
              </div>

              <div className="form-group-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginTop: '15px' }}>
                <div className="form-group">
                  <label htmlFor="revPetName">Pet Name (Optional)</label>
                  <input 
                    type="text" 
                    id="revPetName" 
                    value={revPetName} 
                    onChange={(e) => setRevPetName(e.target.value)} 
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="revPetPhoto">Pet Photo (Optional)</label>
                  <input 
                    type="file" 
                    id="revPetPhoto" 
                    accept="image/*" 
                    onChange={handleReviewPhotoChange} 
                  />
                  {revPetPhotoPreview && (
                    <div style={{ marginTop: '10px' }}>
                      <img 
                        src={revPetPhotoPreview} 
                        alt="Review Pet Preview" 
                        style={{ maxWidth: '100px', maxHeight: '100px', borderRadius: '8px' }} 
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="form-group" style={{ marginTop: '15px' }}>
                <label htmlFor="revReviewText">Your Review</label>
                <textarea 
                  id="revReviewText" 
                  value={revReviewText} 
                  onChange={(e) => setRevReviewText(e.target.value)} 
                  rows="4" 
                  required 
                  maxLength="1000"
                />
              </div>

              <button type="submit" className="primary-button" disabled={reviewSubmitting} style={{ marginTop: '15px', width: '100%' }}>
                {reviewSubmitting ? "Submitting Review..." : "Submit Review"}
              </button>
            </form>
          </div>
        </section>
      </main>

      <footer className="app-footer">
        <div className="footer-content">
          <div className="footer-section">
            <h3>Contact Us</h3>
            <p>123 Pet Care Lane</p>
            <p>Pawsville, Delhi, India</p>
            <p>Phone: +91-9878629xxx</p>
            <p>Email: info@pethostel.com</p>
            <p style={{ marginTop: '12px' }}>
              <a href="/owner/login" className="social-link" style={{ fontWeight: 600 }}>
                Owner Portal →
              </a>
            </p>
          </div>
          <div className="footer-section">
            <h3>Hours</h3>
            <p>Monday - Friday: 8am - 7pm</p>
            <p>Saturday: 9am - 5pm</p>
            <p>Sunday: 10am - 4pm</p>
          </div>
          <div className="footer-section">
            <h3>Follow Us</h3>
            <div className="social-links">
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="social-link">Facebook</a>
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="social-link">Instagram</a>
              <a href="https://x.com" target="_blank" rel="noopener noreferrer" className="social-link">Twitter</a>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} Pet Hostel & Boarding. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

export default CustomerHome;
