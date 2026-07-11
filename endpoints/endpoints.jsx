export const BASE_URL = "http://127.0.0.1/icecream_backend/"

  const endpoints = {
  users: `${BASE_URL}/users.php`,

  login: `${BASE_URL}/login.php`,

  logout: `${BASE_URL}/logout.php`,

  acc_create: `${BASE_URL}/acc_create.php`,

  order: `${BASE_URL}/order.php`,

  points: `${BASE_URL}/pointsCharge.php`,

  orderHistory: `${BASE_URL}/orderHistory.php`
  }

  
export default endpoints;
