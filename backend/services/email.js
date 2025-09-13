const nodemailer = require('nodemailer');

// Create transporter
const createTransporter = () => {
  return nodemailer.createTransporter({
    service: process.env.EMAIL_SERVICE || 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
};

// Send email
const sendEmail = async (to, subject, html, text = null) => {
  try {
    const transporter = createTransporter();
    
    const mailOptions = {
      from: `"Civic Issues Portal" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
      text: text || html.replace(/<[^>]*>/g, '') // Strip HTML for text version
    };

    const result = await transporter.sendMail(mailOptions);
    console.log('Email sent successfully:', result.messageId);
    return result;
  } catch (error) {
    console.error('Email send error:', error);
    throw error;
  }
};

// Send OTP email
const sendOTPEmail = async (email, otp) => {
  const subject = 'Verify Your Account - Civic Issues Portal';
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Verify Your Account</h2>
      <p>Hello,</p>
      <p>Your OTP for account verification is:</p>
      <div style="background: #f8f9fa; padding: 20px; text-align: center; margin: 20px 0; border-radius: 5px;">
        <h1 style="color: #007bff; margin: 0; letter-spacing: 5px;">${otp}</h1>
      </div>
      <p>This OTP will expire in 10 minutes.</p>
      <p>If you didn't request this, please ignore this email.</p>
      <hr>
      <p style="color: #666; font-size: 12px;">Civic Issues Portal Team</p>
    </div>
  `;
  
  return sendEmail(email, subject, html);
};

// Send issue status update email
const sendIssueStatusEmail = async (email, issue, status) => {
  const subject = `Issue Status Update - ${issue.title}`;
  const statusMessages = {
    assigned: 'has been assigned to our team',
    in_progress: 'is now being worked on',
    resolved: 'has been resolved',
    closed: 'has been closed'
  };

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Issue Status Update</h2>
      <p>Hello,</p>
      <p>Your reported issue <strong>"${issue.title}"</strong> ${statusMessages[status] || 'has been updated'}.</p>
      
      <div style="background: #f8f9fa; padding: 20px; margin: 20px 0; border-radius: 5px; border-left: 4px solid #007bff;">
        <h3 style="margin: 0 0 10px 0; color: #007bff;">Issue Details</h3>
        <p><strong>ID:</strong> ${issue._id}</p>
        <p><strong>Category:</strong> ${issue.category}</p>
        <p><strong>Status:</strong> ${status.toUpperCase()}</p>
        <p><strong>Location:</strong> ${issue.address?.formatted || 'Not specified'}</p>
      </div>
      
      <p>Thank you for helping make our city better!</p>
      <hr>
      <p style="color: #666; font-size: 12px;">Civic Issues Portal Team</p>
    </div>
  `;
  
  return sendEmail(email, subject, html);
};

// Send welcome email
const sendWelcomeEmail = async (email, name) => {
  const subject = 'Welcome to Civic Issues Portal!';
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Welcome to Civic Issues Portal!</h2>
      <p>Hello ${name},</p>
      <p>Thank you for joining our platform! You can now:</p>
      
      <ul style="color: #555;">
        <li>Report civic issues in your area</li>
        <li>Track the progress of your reports</li>
        <li>View issues reported by others</li>
        <li>Help improve your community</li>
      </ul>
      
      <div style="text-align: center; margin: 30px 0;">
        <a href="${process.env.CLIENT_URL}" 
           style="background: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
          Get Started
        </a>
      </div>
      
      <p>Together, we can make our city better!</p>
      <hr>
      <p style="color: #666; font-size: 12px;">Civic Issues Portal Team</p>
    </div>
  `;
  
  return sendEmail(email, subject, html);
};

module.exports = {
  sendEmail,
  sendOTPEmail,
  sendIssueStatusEmail,
  sendWelcomeEmail
};