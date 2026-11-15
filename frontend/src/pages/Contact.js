import React, { useState } from 'react';
import { Mail, MapPin, Phone, Send } from 'lucide-react';

export default function Contact({ data }) {
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (!formData.name || !formData.email || !formData.subject || !formData.message) {
      setError('Please fill in all required fields.');
      return;
    }
    setStatus('loading');
    try {
      const response = await fetch('https://yash-limbachiya-portfolio.vercel.app/api/send_email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const result = await response.json();
      if (result.success) {
        setStatus('success');
        setFormData({ name: '', email: '', subject: '', message: '' });
        window.setTimeout(() => setStatus(''), 4000);
      } else {
        setStatus('error');
        setError(result.message || 'Something went wrong. Please try again.');
      }
    } catch (requestError) {
      console.error('Error:', requestError);
      setStatus('error');
      setError('Network error. Please try again.');
    }
  };

  return (
    <section id="contact" className="contact-section page-section" aria-labelledby="contact-heading">
      <div className="section-inner">
        <header className="section-heading">
          <span className="eyebrow"><i /> Start a conversation</span>
          <h2 id="contact-heading">{data.title}</h2>
          <p>{data.summary}</p>
        </header>
        <div className="contact-layout">
          <aside className="contact-card contact-info-card">
            <span className="eyebrow">Direct Channels</span>
            <h3>Get in Touch</h3>
            <div className="contact-details">
              <a href={`https://maps.google.com/?q=${encodeURIComponent(data.info.location)}`}><MapPin aria-hidden="true" /><span><small>Location</small>{data.info.location}</span></a>
              <a href={`tel:${data.info.phone.replace(/\s/g, '')}`}><Phone aria-hidden="true" /><span><small>Phone</small>{data.info.phone}</span></a>
              <a href={`mailto:${data.info.email}`}><Mail aria-hidden="true" /><span><small>Email</small>{data.info.email}</span></a>
            </div>
            <p className="contact-note">Open to full-stack, cloud infrastructure, AI integration, and freelance software development.</p>
          </aside>
          <div className="contact-card contact-form-card">
            <h3>{data.form.heading}</h3><p>{data.form.description}</p>
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <label><span>Your Name</span><input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="Your Name" required /></label>
                <label><span>Your Email</span><input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="Your Email" required /></label>
              </div>
              <label><span>Subject</span><input type="text" name="subject" value={formData.subject} onChange={handleChange} placeholder="Subject" required /></label>
              <label><span>Message</span><textarea name="message" value={formData.message} onChange={handleChange} rows="5" placeholder="Message" required /></label>
              {error && <div className="form-message is-error" role="alert">{error}</div>}
              {status === 'success' && <div className="form-message is-success" role="status">Your message has been sent successfully!</div>}
              <button type="submit" className="button button-dark" disabled={status === 'loading'}>{status === 'loading' ? 'Sending...' : 'Send Message'} <Send aria-hidden="true" /></button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
