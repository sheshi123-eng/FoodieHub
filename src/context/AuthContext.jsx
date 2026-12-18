
import {
  createContext,
  useContext,
  useEffect,
  useReducer,
} from "react";

import localStorageService from "../services/localStorageService";

const AuthContext = createContext();

const AUTH_STORAGE_KEY = "foodiehub_auth";

// Load saved session
function getInitialAuth() {
  const savedAuth = localStorageService.getItem(
    AUTH_STORAGE_KEY,
    null
  );

  if (savedAuth && savedAuth.user && savedAuth.token) {
    return {
      user: savedAuth.user,
      token: savedAuth.token,
      isAuthenticated: true,
    };
  }

  return {
    user: null,
    token: null,
    isAuthenticated: false,
  };
}

// Initial State
const initialState = {
  ...getInitialAuth(),
  loading: false,
  error: null,
};

// Authentication Reducer
function authReducer(state, action) {
  switch (action.type) {
    case "LOGIN_START":
      return {
        ...state,
        loading: true,
        error: null,
      };

    case "LOGIN_SUCCESS":
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
        loading: false,
        error: null,
      };

    case "LOGIN_FAILURE":
      return {
        ...state,
        loading: false,
        error: action.payload,
      };

    case "LOGOUT":
      return {
        user: null,
        token: null,
        isAuthenticated: false,
        loading: false,
        error: null,
      };

    default:
      return state;
  }
}

// Authentication Provider
export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(
    authReducer,
    initialState
  );

  // Persist authentication session
  useEffect(() => {
    if (state.isAuthenticated && state.user && state.token) {
      localStorageService.setItem(AUTH_STORAGE_KEY, {
        user: state.user,
        token: state.token,
      });
    } else {
      localStorageService.removeItem(AUTH_STORAGE_KEY);
    }
  }, [state.user, state.token, state.isAuthenticated]);

  // Login using DummyJSON API
  const login = async (username, password) => {
    dispatch({ type: "LOGIN_START" });

    try {
      const response = await fetch(
        "https://dummyjson.com/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            username,
            password,
            expiresInMins: 60,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }

      dispatch({
        type: "LOGIN_SUCCESS",
        payload: {
          user: {
            id: data.id,
            username: data.username,
            email: data.email,
            firstName: data.firstName,
            lastName: data.lastName,
            image: data.image,
          },
          token: data.accessToken,
        },
      });

      return { success: true };
    } catch (error) {
      dispatch({
        type: "LOGIN_FAILURE",
        payload: error.message || "Something went wrong",
      });

      return {
        success: false,
        error: error.message || "Something went wrong",
      };
    }
  };

  // Logout
  const logout = () => {
    dispatch({ type: "LOGOUT" });
  };

  return (
    <AuthContext.Provider
      value={{
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
        loading: state.loading,
        error: state.error,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Custom Hook
export function useAuth() {
  return useContext(AuthContext);
}