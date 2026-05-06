import axios from 'axios';

async function main() {
  try {
    // 1. Login as patient
    console.log('Logging in as patient...');
    const loginRes = await axios.post('http://localhost:4000/api/auth/login', {
      email: 'patient@healthcrm.com',
      password: 'riddhi'
    });
    const token = loginRes.data.data.token;
    
    // 2. Get a doctor
    console.log('Fetching doctors...');
    const doctorsRes = await axios.get('http://localhost:4000/api/auth/users?role=DOCTOR', {
      headers: { Authorization: `Bearer ${token}` }
    });
    const doctor = doctorsRes.data.data[0];
    
    // 3. Book appointment
    console.log(`Booking appointment with ${doctor.firstName}...`);
    const bookRes = await axios.post('http://localhost:4000/api/appointments', {
      providerId: doctor.id,
      scheduledDate: new Date().toISOString(),
      notes: 'Testing patient booking',
      type: 'TELEHEALTH'
    }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    console.log('Booking Result:', JSON.stringify(bookRes.data, null, 2));
  } catch (err: any) {
    console.error('Test failed:', err.response?.status, err.response?.data || err.message);
  }
}

main();
