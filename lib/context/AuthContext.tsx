import * as SecureStore from 'expo-secure-store';
import React, { createContext, useContext, useEffect } from 'react';
import AuthService from '../services/Authservice';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isSignout: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (username: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = React.useReducer(
    (prevState: any, action: any) => {
      switch (action.type) {
        case 'RESTORE_TOKEN':
          return {
            ...prevState,
            userToken: action.payload.token,
            user: action.payload.user,
            isLoading: false,
          };
        case 'SIGN_IN':
          return {
            ...prevState,
            isSignout: false,
            userToken: action.payload.token,
            user: action.payload.user,
          };
        case 'SIGN_OUT':
          return {
            ...prevState,
            isSignout: true,
            userToken: null,
            user: null,
          };
        case 'SIGN_UP':
          return {
            ...prevState,
            isSignout: false,
            userToken: action.payload.token,
            user: action.payload.user,
          };
      }
    },
    {
      isLoading: true,
      isSignout: false,
      userToken: null,
      user: null,
    }
  );

  useEffect(() => {
    const bootstrapAsync = async () => {
      try {
        const token = await SecureStore.getItemAsync('userToken');
        if (token) {
          const user = await AuthService.getCurrentUser();
          dispatch({
            type: 'RESTORE_TOKEN',
            payload: { token, user },
          });
        } else {
          dispatch({ type: 'RESTORE_TOKEN', payload: { token: null, user: null } });
        }
      } catch (e) {
        dispatch({ type: 'RESTORE_TOKEN', payload: { token: null, user: null } });
      }
    };

    bootstrapAsync();
  }, []);

  const authContext: AuthContextType = {
    user: state.user,
    token: state.userToken,
    isLoading: state.isLoading,
    isSignout: state.isSignout,
    signIn: async (email: string, password: string) => {
      try {
        const result = await AuthService.login(email, password);
        await SecureStore.setItemAsync('userToken', result.token);
        dispatch({
          type: 'SIGN_IN',
          payload: { token: result.token, user: result.user },
        });
      } catch (error) {
        throw error;
      }
    },
    signUp: async (username: string, email: string, password: string) => {
      try {
        const result = await AuthService.register(username, email, password);
        await SecureStore.setItemAsync('userToken', result.token);
        dispatch({
          type: 'SIGN_UP',
          payload: { token: result.token, user: result.user },
        });
      } catch (error) {
        throw error;
      }
    },
    signOut: async () => {
      try {
        await AuthService.logout();
        await SecureStore.deleteItemAsync('userToken');
        dispatch({ type: 'SIGN_OUT' });
      } catch (error) {
        throw error;
      }
    },
  };

  return (
    <AuthContext.Provider value={authContext}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}