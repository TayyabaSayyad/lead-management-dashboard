
// Mock authentication system with localStorage
export const AUTH_ROLES = {
  ADMIN: 'Admin',
  MANAGER: 'Manager',
  SALES_AGENT: 'SalesAgent'
};

export const getCurrentUser = () => {
  const user = localStorage.getItem('currentUser');
  return user ? JSON.parse(user) : null;
};

export const login = async (email, password) => {
  // Mock login - in real app this would call an API
  const users = JSON.parse(localStorage.getItem('users') || '[]');
  const user = users.find(u => u.email === email && u.password === password);
  
  if (user) {
    const { password: _, ...userWithoutPassword } = user;
    localStorage.setItem('currentUser', JSON.stringify(userWithoutPassword));
    return { success: true, user: userWithoutPassword };
  }
  
  return { success: false, error: 'Invalid credentials' };
};

export const signup = async (userData) => {
  const users = JSON.parse(localStorage.getItem('users') || '[]');
  
  // Check if user already exists
  if (users.find(u => u.email === userData.email)) {
    return { success: false, error: 'User already exists' };
  }
  
  const newUser = {
    id: Date.now().toString(),
    ...userData,
    role: userData.role || AUTH_ROLES.SALES_AGENT,
    createdAt: new Date().toISOString()
  };
  
  users.push(newUser);
  localStorage.setItem('users', JSON.stringify(users));
  
  const { password: _, ...userWithoutPassword } = newUser;
  localStorage.setItem('currentUser', JSON.stringify(userWithoutPassword));
  
  return { success: true, user: userWithoutPassword };
};

export const logout = () => {
  localStorage.removeItem('currentUser');
};

export const hasPermission = (userRole, requiredRole) => {
  const roleHierarchy = {
    [AUTH_ROLES.ADMIN]: 3,
    [AUTH_ROLES.MANAGER]: 2,
    [AUTH_ROLES.SALES_AGENT]: 1
  };
  
  return roleHierarchy[userRole] >= roleHierarchy[requiredRole];
};

// Initialize with demo users
export const initializeDemoUsers = () => {
  const existingUsers = localStorage.getItem('users');
  if (!existingUsers) {
    const demoUsers = [
      {
        id: '1',
        name: 'Admin User',
        email: 'admin@leadflow.ai',
        password: 'admin123',
        role: AUTH_ROLES.ADMIN,
        createdAt: new Date().toISOString()
      },
      {
        id: '2',
        name: 'Manager User',
        email: 'manager@leadflow.ai',
        password: 'manager123',
        role: AUTH_ROLES.MANAGER,
        createdAt: new Date().toISOString()
      },
      {
        id: '3',
        name: 'Sales Agent',
        email: 'agent@leadflow.ai',
        password: 'agent123',
        role: AUTH_ROLES.SALES_AGENT,
        createdAt: new Date().toISOString()
      }
    ];
    localStorage.setItem('users', JSON.stringify(demoUsers));
  }
};
