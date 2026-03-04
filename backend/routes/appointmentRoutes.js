const express = require('express');
const router = express.Router();
const appointmentController = require('../controllers/appointmentController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, appointmentController.bookAppointment);
router.get('/', protect, appointmentController.getUserAppointments);
router.get('/slots', protect, appointmentController.getAvailableSlots);

module.exports = router;
