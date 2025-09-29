import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { postRefreshToken } from "../services/auth/api";
import type { RefreshToken } from "../services/auth/type";
import API, { setAxiosConfig } from "../services/api";

interface User {
  accessToken: string;
  refreshToken: string;
  username: string;
  email: string;
  image: string;
}

interface Context {
  user: User | null;
  changeUser: (user: User | null) => void;
  logout: () => void;
}

interface Props {
  children: ReactNode;
}

const contextValue = {
  user: {
    accessToken: "",
    refreshToken: "",
    username: "",
    email: "",
    image: "",
  },
  changeUser: () => {},
  logout: () => {},
};

const TokenContext = createContext<Context>(contextValue);

export const TokenProvider = ({ children }: Readonly<Props>) => {
  const [user, setUser] = useState<User | null>(() => {
    const storedUser = localStorage.getItem("user");
    return storedUser
      ? (JSON.parse(storedUser) as User)
      : {
          accessToken: "",
          refreshToken: "",
          username: "",
          email: "",
          image: "",
        };
  });

  const changeUser = useCallback((user: User | null) => {
    setUser(user);

    if (user) {
      localStorage.setItem("user", JSON.stringify(user));
      window.location.href = "/";
    } else {
      localStorage.removeItem("user");
    }
  }, []);

  const logout = useCallback(() => {
    if (user) {
      localStorage.clear();
      window.location.href = "/login";
    }
  }, [user]);

  const refreshAuthToken = useCallback(async () => {
    try {
      const payload = user?.refreshToken || "";
      const response = await postRefreshToken(payload);

      const { accessToken, refreshToken } = response as RefreshToken;
      return { accessToken, refreshToken };
    } catch (error) {
      console.error(error);
    }
  }, [user?.refreshToken]);

  // Pindahkan interceptor ke dalam useEffect untuk menghindari masalah closure
  useEffect(() => {
    const responseInterceptor = API.interceptors.response.use(
      (response) => response,
      async (error) => {
        if (error.response?.status === 401) {
          try {
            const response = await refreshAuthToken();
            if (response) {
              const nextUser = {
                accessToken: response.accessToken,
                refreshToken: response.refreshToken,
                username: user?.username || "",
                email: user?.email || "",
                image: user?.image || "",
              };

              changeUser(nextUser);
              // setAxiosConfig(response.accessToken);
              setAxiosConfig();

              // Retry request dengan token baru
              error.config.headers[
                "Authorization"
              ] = `Bearer ${response.accessToken}`;
              return API(error.config);
            } else {
              // Jika refresh token gagal, logout user
              logout();
            }
          } catch (refreshError) {
            console.error("Token refresh failed:", refreshError);
            logout();
          }
        }
        return Promise.reject(error);
      }
    );

    // Cleanup interceptor saat component unmount
    return () => {
      API.interceptors.response.eject(responseInterceptor);
    };
  }, [user, refreshAuthToken, changeUser, logout]);

  const tokenContextValue = useMemo(
    () => ({
      user,
      changeUser,
      logout,
    }),
    [user, changeUser, logout]
  );

  useEffect(() => {
    if (user?.accessToken) {
      setAxiosConfig();
    }
  }, [user?.accessToken]);

  return (
    <TokenContext.Provider value={tokenContextValue}>
      {children}
    </TokenContext.Provider>
  );
};

export const useToken = () => {
  const context = useContext(TokenContext);

  if (context === undefined) {
    throw new Error("Error, useToken must be use within TokenContext");
  }

  return context;
};
