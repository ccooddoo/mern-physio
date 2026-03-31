require('dotenv').config();
const mongoose = require('mongoose');
const Therapist = require('./models/Therapist');

const seedTherapists = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, { 
      useNewUrlParser: true, 
      useUnifiedTopology: true 
    });
    console.log('Connected to MongoDB');

    // Clear existing therapists
    await Therapist.deleteMany({});
    console.log('Cleared existing therapists');

    // Add new therapists
    const therapists = [
      {
        name: 'Aboli Chaudhari',
        specialty: 'Sport Physiotherapist',
        education: 'ED Degree - MIT College, Latur',
        bio: 'Welcome to my physiotherapy clinic! I am a certified Sport Physiotherapist with specialized education from MIT College, Latur. I provide comprehensive physiotherapy services focused on sports rehabilitation, injury recovery, and helping you achieve optimal physical wellness.'
      }
    ];

    const result = await Therapist.insertMany(therapists);
    console.log(`✓ Successfully added ${result.length} therapists to the database`);

    await mongoose.connection.close();
    console.log('Database connection closed');
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedTherapists();
