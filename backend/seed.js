const bcrypt = require('bcrypt');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Appointment = require('./models/Appointment');
const Doctor = require('./models/Doctor');
const User = require('./models/User');

dotenv.config();

async function seed() {
  try {
    await connectDB();

    await Appointment.deleteMany({});
    await Doctor.deleteMany({});
    await User.deleteMany({});

    const patientPassword = await bcrypt.hash('Patient@123', 10);
    const doctorPassword = await bcrypt.hash('Doctor@123', 10);

    const [patient, doctorUser] = await User.create([
      {
        name: 'Aarav Patel',
        email: 'patient@medislot.demo',
        password: patientPassword,
        phone: '9876543210',
        role: 'patient'
      },
      {
        name: 'Dr. Meera Shah',
        email: 'doctor@medislot.demo',
        password: doctorPassword,
        phone: '9876501234',
        role: 'doctor'
      }
    ]);

    const doctors = await Doctor.create([
      {
        name: 'Dr. Meera Shah',
        specialization: 'General Medicine',
        consultationFee: 500,
        isAvailable: true
      },
      {
        name: 'Dr. Rohan Desai',
        specialization: 'Cardiology',
        consultationFee: 1200,
        isAvailable: true
      },
      {
        name: 'Dr. Kavita Iyer',
        specialization: 'Dermatology',
        consultationFee: 800,
        isAvailable: false
      }
    ]);

    console.log('Seeded demo accounts:');
    console.log(`- Patient: ${patient.email} / Patient@123`);
    console.log(`- Doctor:  ${doctorUser.email} / Doctor@123`);
    console.log(`Seeded ${doctors.length} doctors (1 unavailable).`);
  } catch (err) {
    console.error('Seed error:', err);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

seed();
