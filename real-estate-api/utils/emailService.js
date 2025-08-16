// Email service utility (basic implementation)
const config = require('../config/config');

// Mock email service - replace with actual email service like SendGrid, Nodemailer, etc.
const sendEmail = async (options) => {
  try {
    // This is a mock implementation
    // In production, integrate with actual email service
    
    console.log('📧 Email would be sent:');
    console.log('To:', options.to);
    console.log('Subject:', options.subject);
    console.log('Message:', options.message);
    
    // Simulate email sending delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    return {
      success: true,
      message: 'Email sent successfully (mock)'
    };
  } catch (error) {
    console.error('Email sending failed:', error);
    return {
      success: false,
      message: 'Failed to send email'
    };
  }
};

// Send welcome email to new users
const sendWelcomeEmail = async (user) => {
  const subject = `Welcome to Real Estate Platform, ${user.name}!`;
  const message = `
    Hi ${user.name},
    
    Welcome to our Real Estate Platform! 
    
    ${user.role === 'agent' ? 
      'As an agent, you can now start listing properties and managing inquiries.' : 
      'You can now browse properties and send inquiries to agents.'
    }
    
    Best regards,
    Real Estate Team
  `;

  return await sendEmail({
    to: user.email,
    subject,
    message
  });
};

// Send inquiry notification to agent
const sendInquiryNotification = async (inquiry, agent, property) => {
  const subject = `New Inquiry for ${property.title}`;
  const message = `
    Hi ${agent.name},
    
    You have received a new inquiry for your property: ${property.title}
    
    From: ${inquiry.contactInfo.name} (${inquiry.contactInfo.email})
    Phone: ${inquiry.contactInfo.phone}
    
    Message: ${inquiry.message}
    
    Please respond to this inquiry as soon as possible.
    
    Best regards,
    Real Estate Team
  `;

  return await sendEmail({
    to: agent.email,
    subject,
    message
  });
};

// Send inquiry response to user
const sendInquiryResponse = async (inquiry, user, agent) => {
  const subject = `Response to your property inquiry`;
  const message = `
    Hi ${user.name},
    
    ${agent.name} has responded to your inquiry:
    
    "${inquiry.response.message}"
    
    You can contact the agent directly at: ${agent.email}
    
    Best regards,
    Real Estate Team
  `;

  return await sendEmail({
    to: user.email,
    subject,
    message
  });
};

// Send password reset email (for future implementation)
const sendPasswordResetEmail = async (user, resetToken) => {
  const resetUrl = `${config.getBaseUrl()}/reset-password/${resetToken}`;
  
  const subject = 'Password Reset Request';
  const message = `
    Hi ${user.name},
    
    You requested a password reset. Click the link below to reset your password:
    
    ${resetUrl}
    
    This link will expire in 10 minutes.
    
    If you didn't request this, please ignore this email.
    
    Best regards,
    Real Estate Team
  `;

  return await sendEmail({
    to: user.email,
    subject,
    message
  });
};

module.exports = {
  sendEmail,
  sendWelcomeEmail,
  sendInquiryNotification,
  sendInquiryResponse,
  sendPasswordResetEmail
};