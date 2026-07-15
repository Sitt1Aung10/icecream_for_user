export const BASE_URL = "http://localhost:8080"

  const endpoints = {
  users: `${BASE_URL}/users.php`,

  login: `${BASE_URL}/login.php`,

  logout: `${BASE_URL}/logout.php`,

  acc_create: `${BASE_URL}/acc_create.php`,

  order: `${BASE_URL}/order.php`,

  points: `${BASE_URL}/pointsCharge.php`,

  adminSite: `${BASE_URL}/adminSite.php`,

  orderHistory: `${BASE_URL}/orderHistory.php`
  }

  
export default endpoints;
