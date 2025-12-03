// seedUsers.js

// Import necessary modules
require('dotenv').config(); // Load environment variables from .env
const { sequelize } = require('./config/database'); // Adjust path if needed
const User = require('./models/User'); // Adjust path if needed

// Extract data from your image (passwords are null as users register later)
const sampleUsers = [
  { Department: 'Finance', Designation: 'Core', Name: 'Eshwar Sai', 'Roll Number': 'ME22B034', 'Contact Number': '9949049990', 'Smail ID': 'me22b034@smail.iitm.ac.in' },
  { Department: 'Finance', Designation: 'Core', Name: 'Siddhi Singh', 'Roll Number': 'AE22B057', 'Contact Number': '9322210622', 'Smail ID': 'ae22b057@smail.iitm.ac.in' },
  { Department: 'Finance', Designation: 'Head', Name: 'Vishnu Vardhan', 'Roll Number': 'CE23B005', 'Contact Number': '9398979776', 'Smail ID': 'ce23b005@smail.iitm.ac.in' },
  { Department: 'Finance', Designation: 'Head', Name: 'Tej pavan', 'Roll Number': 'ME23B171', 'Contact Number': '8096000123', 'Smail ID': 'me23b171@smail.iitm.ac.in' },
  { Department: 'Finance', Designation: 'Head', Name: 'Ritesh', 'Roll Number': 'NA23B028', 'Contact Number': '8073877645', 'Smail ID': 'na23b028@smail.iitm.ac.in' },
  { Department: 'Finance', Designation: 'Head', Name: 'Harshitha', 'Roll Number': 'ME23B176', 'Contact Number': '9063932936', 'Smail ID': 'me23b176@smail.iitm.ac.in' },
  { Department: 'Finance', Designation: 'Head', Name: 'Sanapala Aditya Kiran', 'Roll Number': 'CH23B109', 'Contact Number': '7680874861', 'Smail ID': 'ch23b109@smail.iitm.ac.in' },
  { Department: 'Show and Exhibitions', Designation: 'Core', Name: 'Garapati Abhinav', 'Roll Number': 'CE22B056', 'Contact Number': '9599250069', 'Smail ID': 'ce22b055@smail.iitm.ac.in' }, // Note: Corrected Roll Number mismatch based on Smail ID
  { Department: 'Show and Exhibitions', Designation: 'Head', Name: 'Chandaluri Sai Sathwik', 'Roll Number': 'ME23B238', 'Contact Number': '7842320365', 'Smail ID': 'me23b238@smail.iitm.ac.in' },
];

// Map the sample data to the User model structure
const usersToCreate = sampleUsers.map(user => ({
  name: user.Name,
  userId: user['Roll Number'], // Corresponds to Roll Number
  role: user.Designation,     // Corresponds to Designation
  smail: user['Smail ID'],
  contact: user['Contact Number'],
  department: user.Department,
  balance: 0,                // Default balance
  password: null,            // Users will register to set this
  otp: null,
  otpExpiry: null,
}));

// Function to seed the database
async function seedDatabase() {
  try {
    // Authenticate with the database
    await sequelize.authenticate();
    console.log('Database connection authenticated.');

    // Sync models (optional, ensure table exists) - careful with force: true
    await sequelize.sync(); // Use { alter: true } or { force: true } cautiously
    console.log('Database synced.');

    // Insert the users
    // ignoreDuplicates will skip inserting users if a unique constraint (userId, smail) fails
    const createdUsers = await User.bulkCreate(usersToCreate, { ignoreDuplicates: true });

    console.log(`Successfully seeded ${createdUsers.length} users.`);
    if (createdUsers.length < usersToCreate.length) {
      console.log(`Skipped ${usersToCreate.length - createdUsers.length} duplicate entries.`);
    }

  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    // Close the database connection
    await sequelize.close();
    console.log('Database connection closed.');
  }
}

// Run the seeding function
seedDatabase();