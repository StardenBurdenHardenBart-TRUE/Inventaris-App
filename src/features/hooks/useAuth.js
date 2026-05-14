// src/features/hooks/useAuth.js

import { useState, useEffect } from 'react';
import { supabase } from '../../core/utils/supabaseClient';
import { authService } from '../auth/authService';
export { useAuth } from '../../core/context/AuthContext';

export function useAuth() {

  
  const [user, setUser] = useState(null);       // data user login
  const [isLoading, setIsLoading] = useState(true); // status loading
  const [error, setError] = useState(null);     // pesan error

  

  useEffect(() => {
    async function cekSession() {
      try {
        const userData = await authService.getCurrentUser();
        setUser(userData); // simpan data user ke state
      } catch (err) {
        setUser(null); // kalau gagal, anggap belum login
      } finally {
        setIsLoading(false); // selesai loading
      }
    }

    cekSession();


    const { data: listener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (session) {
          const userData = await authService.getCurrentUser();
          setUser(userData);
        } else {
          setUser(null); // session habis → logout
        }
      }
    );

    
    return () => listener.subscription.unsubscribe();
  }, []);


  const login = async (email, password) => {
    setIsLoading(true);
    setError(null);
    try {
      await authService.login(email, password);
    } catch (err) {
      setError(err.message); // simpan pesan error
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

 
  const logout = async () => {
    setIsLoading(true);
    try {
      await authService.logout();
      setUser(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };


  return {
    user,                           
    isLoading,                      
    error,                         
    login,                          
    logout,                        
    isLoggedIn: !!user,             
    role: user?.roles?.name ?? null 
  };
}