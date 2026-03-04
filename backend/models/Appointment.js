const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    date: {
        type: Date,
        required: true,
    },
    time: {
        type: String, // e.g., '10:00 AM'
        required: true,
    },
    serviceType: {
        type: String, // e.g., 'Maintenance', 'Repair', 'Test Drive'
        required: true,
    },
    status: {
        type: String,
        enum: ['Scheduled', 'Completed', 'Cancelled'],
        default: 'Scheduled',
    },
}, { timestamps: true });

module.exports = mongoose.model('Appointment', appointmentSchema);
