const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    host: "smtp.ethereal.email",
    port: 587,
    secure: false, // true for 465, false for other ports
    auth: {
        user: process.env.EMAIL_USER || 'ethereal_user',
        pass: process.env.EMAIL_PASS || 'ethereal_pass',
    },
});

const sendEmail = async (to, subject, text) => {
    try {
        const info = await transporter.sendMail({
            from: '"Hyundai Rendez-Vous" <noreply@hyundai-rdv.com>',
            to,
            subject,
            text,
        });
        console.log("Message sent: %s", info.messageId);
        // Preview URL available when sending through an Ethereal account
        console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));
        return info;
    } catch (error) {
        console.error("Error sending email", error);
        throw new Error('Email sending failed');
    }
};

module.exports = { sendEmail };
