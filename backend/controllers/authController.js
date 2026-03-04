const jwt = require('jsonwebtoken');
const User = require('../models/User');
const OTP = require('../models/OTP');
const { sendEmail } = require('../helpers/emailService');

// Generate 6 digit OTP
const generateOTP = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};

exports.sendOtp = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) {
            return res.status(400).json({ message: 'Email is required' });
        }

        const otp = generateOTP();

        // Save or update OTP in database
        await OTP.findOneAndDelete({ email }); // Delete any existing OTP for this email
        await OTP.create({ email, otp });

        // Send email
        const text = `Your authentication code for Hyundai Rendez-Vous is: ${otp}. It will expire in 5 minutes.`;
        await sendEmail(email, 'Your OTP for Hyundai Rendez-Vous', text);

        res.status(200).json({ message: 'OTP sent successfully' });
    } catch (error) {
        console.error('Send OTP Error:', error);
        res.status(500).json({ message: 'Server error while sending OTP' });
    }
};

exports.verifyOtp = async (req, res) => {
    try {
        const { email, otp } = req.body;
        if (!email || !otp) {
            return res.status(400).json({ message: 'Email and OTP are required' });
        }

        // Find OTP in database
        const validOtp = await OTP.findOne({ email, otp });
        if (!validOtp) {
            return res.status(400).json({ message: 'Invalid or expired OTP' });
        }

        // OTP is valid. Delete it.
        await OTP.findOneAndDelete({ email });

        // Find or create User
        let user = await User.findOne({ email });
        if (!user) {
            user = await User.create({ email, isVerified: true });
        } else if (!user.isVerified) {
            user.isVerified = true;
            await user.save();
        }

        // Generate JWT
        const token = jwt.sign(
            { userId: user._id, email: user.email },
            process.env.JWT_SECRET || 'super_secret_jwt_key_here',
            { expiresIn: '7d' } // Token expires in 7 days
        );

        res.status(200).json({
            message: 'Authentication successful',
            token,
            user: {
                id: user._id,
                email: user.email
            }
        });

    } catch (error) {
        console.error('Verify OTP Error:', error);
        res.status(500).json({ message: 'Server error while verifying OTP' });
    }
};
