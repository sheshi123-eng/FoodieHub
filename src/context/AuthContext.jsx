
import { useEffect, useReducer } from "react";
import { AuthContext } from "./authContext.js";
import localStorageService from "../services/localStorageService";

const AUTH_STORAGE_KEY = "foodiehub_auth";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://127.0.0.1:5000/api";

function getInitialAuth() {
  const savedAuth = localStorageService.getItem(
    AUTH_STORAGE_KEY,
    null
  );

  if (savedAuth?.user && savedAuth?.token) {
    return {
      user: savedAuth.user,
      token: savedAuth.token,
      isAuthenticated: true,
      loading: true,
    };
  }

  return {
    user: null,
    token: null,
    isAuthenticated: false,
    loading: false,
  };
}

const initialState = {
  ...getInitialAuth(),
  error: null,
};

function formatUser(backendUser) {
  return {
    id: backendUser.id,
    firstName: backendUser.first_name,
    lastName: backendUser.last_name,
    email: backendUser.email,
    phone: backendUser.phone,
    role: backendUser.role,
  };
}

function authReducer(state, action) {
  switch (action.type) {
    case "LOGIN_START":
      return {
        ...state,
        loading: true,
        error: null,
      };

    case "LOGIN_SUCCESS":
    case "SESSION_VALID":
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token || state.token,
        isAuthenticated: true,
        loading: false,
        error: null,
      };

    case "SESSION_CHECK_FAILED":
      return {
        ...state,
        loading: false,
        error: null,
      };

    case "LOGIN_FAILURE":
      return {
        ...state,
        loading: false,
        error: action.payload,
      };

    case "SESSION_INVALID":
    case "LOGOUT":
      return {
        user: null,
        token: null,
        isAuthenticated: false,
        loading: false,
        error: null,
      };

    case "UPDATE_USER":
      return {
        ...state,
        user: {
          ...state.user,
          ...action.payload,
        },
      };

    default:
      return state;
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(
    authReducer,
    initialState
  );

  // Validate an existing session on application startup.
  useEffect(() => {
    if (!state.token) {
      return;
    }

    const controller = new AbortController();

    const validateSession = async () => {
      try {
        const response = await fetch(
          `${API_BASE_URL}/auth/me`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${state.token}`,
            },
            signal: controller.signal,
          }
        );

        if (response.status === 401 || response.status === 422) {
          dispatch({ type: "SESSION_INVALID" });
          return;
        }

        if (!response.ok) {
          dispatch({ type: "SESSION_CHECK_FAILED" });
          return;
        }

        const data = await response.json();

        if (!data.user) {
          dispatch({ type: "SESSION_CHECK_FAILED" });
          return;
        }

        dispatch({
          type: "SESSION_VALID",
          payload: {
            user: formatUser(data.user),
          },
        });
      } catch (error) {
        if (error.name === "AbortError") {
          return;
        }

        // Keep the saved session if the server is temporarily unavailable.
        dispatch({ type: "SESSION_CHECK_FAILED" });
      }
    };

    validateSession();

    return () => controller.abort();
  }, []);

  // Persist authentication state.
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

  // Login.
  const login = async (email, password) => {
    dispatch({ type: "LOGIN_START" });

    try {
      const response = await fetch(
        `${API_BASE_URL}/auth/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email, password }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Login failed. Please try again."
        );
      }

      if (!data.access_token || !data.user) {
        throw new Error("Invalid authentication response.");
      }

      const user = formatUser(data.user);

      dispatch({
        type: "LOGIN_SUCCESS",
        payload: {
          user,
          token: data.access_token,
        },
      });

      return {
        success: true,
        user,
      };
    } catch (error) {
      const errorMessage =
        error.message || "Something went wrong. Please try again.";

      dispatch({
        type: "LOGIN_FAILURE",
        payload: errorMessage,
      });

      return {
        success: false,
        error: errorMessage,
      };
    }
  };

  const updateUser = (updatedDetails) => {
    dispatch({
      type: "UPDATE_USER",
      payload: updatedDetails,
    });
  };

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
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
