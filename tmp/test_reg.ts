import axios from 'axios';

async function testRegistration() {
  const email = `test_user_${Date.now()}@example.com`;
  const password = 'password123';
  
  try {
    console.log('Testing registration...');
    const registerResponse = await axios.post('http://localhost:4000/api/auth/register', {
      email,
      password,
      firstName: 'Test',
      lastName: 'User',
      role: 'PATIENT'
    });
    console.log('Registration success:', registerResponse.data);

    console.log('Testing login...');
    const loginResponse = await axios.post('http://localhost:4000/api/auth/login', {
      email,
      password
    });
    console.log('Login success:', loginResponse.data);
  } catch (error: any) {
    console.error('Test failed:');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', JSON.stringify(error.response.data, null, 2));
    } else {
      console.error('Error:', error.message);
    }
  }
}

testRegistration();
