const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendAccessRequestEmail = async (details) => {
  const mailOptions = {
    // FIX: Changed this line to add a display name
    from: `Energy Platform <${process.env.EMAIL_USER}>`, 
    to: process.env.EMAIL_USER, // Send the email to yourself
    subject: 'New Access Request for Energy Platform',
    html: `
      <h1>New Access Request</h1>
      <p><strong>Company:</strong> ${details.companyName}</p>
      <p><strong>Location:</strong> ${details.companyLocation}</p>
      <p><strong>Contact Email:</strong> ${details.email}</p>
      <p><strong>Contact Info:</strong> ${details.contactInfo}</p>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log('Access request email sent successfully.');
  } catch (error) {
    console.error('Error sending email:', error);
    throw error;
  }
};

const sendPasswordResetEmail = async (email, token) => {
    const resetUrl = `${process.env.CLIENT_URL}/reset-password/${token}`;
    
    const mailOptions = {
        from: `Energy Platform <${process.env.EMAIL_USER}>`,
        to: email,
        subject: 'Password Reset Request for Energy Platform',
        html: `
            <p>You are receiving this email because you (or someone else) have requested the reset of the password for your account.</p>
            <p>Please click on the following link, or paste this into your browser to complete the process:</p>
            <p><a href="${resetUrl}">${resetUrl}</a></p>
            <p>This link will expire in one hour.</p>
            <p>If you did not request this, please ignore this email and your password will remain unchanged.</p>
        `,
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log('Password reset email sent successfully.');
    } catch (error) {
        console.error('Error sending password reset email:', error);
        throw error;
    }
};

// ✅ EXPORT THE NEW FUNCTION
module.exports = { sendAccessRequestEmail, sendPasswordResetEmail };