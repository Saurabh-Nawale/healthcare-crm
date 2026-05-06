const axios = require('axios');
axios.post('http://localhost:4000/api/auth/register', {
  email: 'test' + Date.now() + '@test.com',
  password: 'password123',
  firstName: 'Test',
  lastName: 'User',
  role: 'PATIENT'
}).then(r => console.log('Response:', r.data))
  .catch(e => {
    if (e.response) {
      console.log('Error Status:', e.response.status);
      console.log('Error Data:', JSON.stringify(e.response.data, null, 2));
    } else {
      console.log('Error Message:', e.message);
    }
  });
