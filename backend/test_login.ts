import axios from 'axios';

async function main() {
  try {
    const res = await axios.post('http://localhost:4000/api/auth/login', {
      email: 'riddhi.chatterjee@mitwpu.edu.in',
      password: 'riddhi'
    });
    console.log('Login successful:', res.data.success);
  } catch (err: any) {
    console.error('Login failed:', err.response?.status, err.response?.data);
  }
}

main();
