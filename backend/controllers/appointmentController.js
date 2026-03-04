const Appointment = require('../models/Appointment');

exports.bookAppointment = async (req, res) => {
    try {
        const { date, time, serviceType } = req.body;
        const userId = req.user.userId;

        if (!date || !time || !serviceType) {
            return res.status(400).json({ message: 'Date, time, and service type are required' });
        }

        // Basic validation to check if the slot is already taken
        const existingAppointment = await Appointment.findOne({ date, time, status: { $ne: 'Cancelled' } });
        if (existingAppointment) {
            return res.status(400).json({ message: 'This time slot is already booked' });
        }

        const appointment = await Appointment.create({
            user: userId,
            date,
            time,
            serviceType
        });

        res.status(201).json(appointment);
    } catch (error) {
        console.error('Book Appointment Error:', error);
        res.status(500).json({ message: 'Server error while booking appointment' });
    }
};

exports.getUserAppointments = async (req, res) => {
    try {
        const userId = req.user.userId;
        const appointments = await Appointment.find({ user: userId })
            .sort({ date: 1, time: 1 }); // Sort by date then time

        res.status(200).json(appointments);
    } catch (error) {
        console.error('Get Appointments Error:', error);
        res.status(500).json({ message: 'Server error while fetching appointments' });
    }
};

exports.getAvailableSlots = async (req, res) => {
    try {
        const { date } = req.query; // Expecting date string, e.g. YYYY-MM-DD
        if (!date) {
            return res.status(400).json({ message: 'Date query parameter is required' });
        }

        // Define all possible slots (e.g., 9 AM to 5 PM, hourly)
        const allSlots = [
            '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'
        ];

        // Find all active appointments for that date
        // Note: ensure timezone handling match. Usually store UTC at 00:00:00
        // Simplified specific date search
        const startDate = new Date(date);
        const endDate = new Date(date);
        endDate.setDate(endDate.getDate() + 1);

        const appointments = await Appointment.find({
            date: {
                $gte: startDate,
                $lt: endDate
            },
            status: { $ne: 'Cancelled' }
        });

        const bookedTimes = appointments.map(app => app.time);

        // Filter out booked slots
        const availableSlots = allSlots.filter(slot => !bookedTimes.includes(slot));

        res.status(200).json(availableSlots);
    } catch (error) {
        console.error('Get Available Slots Error:', error);
        res.status(500).json({ message: 'Server error fetching available slots' });
    }
};
