'use client';

import * as React from 'react';

export type UserRole = 'OWNER' | 'SUPERVISOR';

interface RoleContextType {
  role: UserRole;
  setRole: (role: UserRole) => void;
  roleTitle: string;
  userName: string;
  userEmail: string;
}

const RoleContext = React.createContext<RoleContextType | undefined>(undefined);

export function RoleProvider({ children }: { children: React.ReactNode }) {
  const [role, setRoleState] = React.useState<UserRole>('OWNER');

  React.useEffect(() => {
    const savedRole = localStorage.getItem('srm_dashboard_role') as UserRole | null;
    if (savedRole === 'OWNER' || savedRole === 'SUPERVISOR') {
      setRoleState(savedRole);
    }
  }, []);

  const setRole = (newRole: UserRole) => {
    setRoleState(newRole);
    localStorage.setItem('srm_dashboard_role', newRole);
  };

  const roleTitle = role === 'OWNER' ? 'Owner / Admin' : 'Manager / Supervisor';
  const userName = role === 'OWNER' ? 'Ramesh Sharma (Owner)' : 'Karan Verma (Supervisor)';
  const userEmail = role === 'OWNER' ? 'owner@shreerammotors.in' : 'supervisor@shreerammotors.in';

  return (
    <RoleContext.Provider value={{ role, setRole, roleTitle, userName, userEmail }}>
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  const context = React.useContext(RoleContext);
  if (!context) {
    throw new Error('useRole must be used within a RoleProvider');
  }
  return context;
}
