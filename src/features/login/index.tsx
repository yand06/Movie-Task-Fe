{
  /*import { useForm } from "react-hook-form";
import { CustomFormField, Form } from "../../components/form";
import { loginSchema, type LoginSchema } from "../../services/auth/form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "../../components/input";
import { postAuth } from "../../services/auth/api";
import { useToken } from "../../hooks/useToken";

const Login = () => {
  const { changeUser } = useToken();
  const form = useForm<LoginSchema>({
    resolver: zodResolver(loginSchema),
    mode: "onChange",
  });

  const { handleSubmit, control } = form;

  const onSubmit = async (data: LoginSchema) => {
    try {
      const response = await postAuth(data);

      if (response) {
        const user = {
          accessToken: response?.accessToken,
          refreshToken: response?.refreshToken,
          username: response?.username,
          email: response?.email,
          image: response?.image,
        };
        changeUser(user);
      }
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <Form {...form}>
      <form
        className="flex flex-col h-screen justify-center items-center gap-5"
        onSubmit={handleSubmit(onSubmit)}
      >
        <CustomFormField<LoginSchema>
          control={control}
          name="username"
          label="Username"
        >
          {(field) => <Input {...field} placeholder="Username" type="text" />}
        </CustomFormField>

        <CustomFormField<LoginSchema>
          control={control}
          name="password"
          label="Password"
        >
          {(field) => (
            <Input {...field} placeholder="Password" type="password" />
          )}
        </CustomFormField>

        <button className="bg-black text-white py-2 px-5 rounded-md cursor-pointer">
          Login
        </button>
      </form>
    </Form>
  );
};

export default Login;*/
}

// Test View
import { useState, type FC } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { CustomFormField, Form } from "../../components/form";
import { Input } from "../../components/input";
import { loginSchema, type LoginSchema } from "../../services/auth/form";
import { postAuth } from "../../services/auth/api";
import { useToken } from "../../hooks/useToken";

// Types
interface LoginFormState {
  isLoading: boolean;
  error: string | null;
}

interface LoginFormProps {
  onSubmit: (data: LoginSchema) => Promise<void>;
  isLoading: boolean;
  error: string | null;
}

interface SocialButtonProps {
  provider: "google" | "facebook";
  onClick: () => void;
}

// Constants
const SOCIAL_ICONS = {
  google: (
    <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" fill="currentColor">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  ),
  facebook: (
    <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  ),
} as const;

const USER_ICON = (
  <svg
    className="w-5 h-5 text-gray-400"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
    />
  </svg>
);

const LOCK_ICON = (
  <svg
    className="w-5 h-5 text-gray-400"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
    />
  </svg>
);

const LOADING_SPINNER = (
  <svg
    className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
  >
    <circle
      className="opacity-25"
      cx="12"
      cy="12"
      r="10"
      stroke="currentColor"
      strokeWidth="4"
    />
    <path
      className="opacity-75"
      fill="currentColor"
      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
    />
  </svg>
);

// Utility Classes
const STYLES = {
  container:
    "min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-800 flex items-center justify-center p-4",
  backgroundOverlay:
    "absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(120,119,198,0.1),transparent_70%)]",
  card: "bg-gray-900/80 backdrop-blur-xl border border-gray-700/50 rounded-2xl p-8 shadow-2xl",
  input:
    "w-full bg-gray-800/60 border border-gray-600 rounded-lg pl-12 pr-4 py-3 text-white placeholder-gray-400 focus:border-red-500 focus:ring-2 focus:ring-red-500/20 focus:outline-none transition-all duration-200",
  inputWithIcon:
    "w-full bg-gray-800/60 border border-gray-600 rounded-lg pl-12 pr-4 py-3 text-white placeholder-gray-400 focus:border-red-500 focus:ring-2 focus:ring-red-500/20 focus:outline-none transition-all duration-200",
  button: {
    primary:
      "bg-gradient-to-r from-red-500 to-pink-600 hover:from-red-600 hover:to-pink-700 hover:scale-[1.02] shadow-lg hover:shadow-red-500/25",
    disabled: "bg-gray-600 cursor-not-allowed opacity-50",
    social:
      "flex items-center justify-center px-4 py-2 border border-gray-600 rounded-lg bg-gray-800/60 text-white hover:bg-gray-700 transition-colors duration-200",
  },
} as const;

// Components
const LoadingButton: FC<{ isLoading: boolean; isValid: boolean }> = ({
  isLoading,
  isValid,
}) => (
  <button
    type="submit"
    disabled={!isValid || isLoading}
    className={`w-full py-3 px-4 rounded-lg font-medium text-white transition-all duration-200 transform ${
      !isValid || isLoading ? STYLES.button.disabled : STYLES.button.primary
    }`}
  >
    {isLoading ? (
      <div className="flex items-center justify-center">
        {LOADING_SPINNER}
        Signing in...
      </div>
    ) : (
      "Sign In"
    )}
  </button>
);

const ErrorMessage: FC<{ error: string }> = ({ error }) => (
  <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 text-red-400 text-sm animate-in fade-in duration-300">
    {error}
  </div>
);

const SocialButton: FC<SocialButtonProps> = ({ provider, onClick }) => (
  <button type="button" onClick={onClick} className={STYLES.button.social}>
    {SOCIAL_ICONS[provider]}
    {provider === "google" ? "Google" : "Facebook"}
  </button>
);

const InputField: FC<{
  name: keyof LoginSchema;
  placeholder: string;
  type: string;
  icon: React.ReactNode;
  control: any;
  error?: string;
}> = ({ name, placeholder, type, icon, control, error }) => (
  <div className="space-y-1.5">
    <label className="block text-white text-sm font-medium mb-1.5">
      {name === "username" ? "Username" : "Password"}
    </label>
    <CustomFormField<LoginSchema> control={control} name={name}>
      {(field) => (
        <div className="relative">
          <Input
            {...field}
            placeholder={placeholder}
            type={type}
            className={STYLES.inputWithIcon}
          />
          <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
            {icon}
          </div>
        </div>
      )}
    </CustomFormField>
    {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
  </div>
);

const LoginForm: FC<LoginFormProps> = ({ onSubmit, isLoading, error }) => {
  const form = useForm<LoginSchema>({
    resolver: zodResolver(loginSchema),
    mode: "onChange",
  });

  const {
    handleSubmit,
    control,
    formState: { isValid, errors },
  } = form;

  return (
    <Form {...form}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {error && <ErrorMessage error={error} />}

        <InputField
          name="username"
          placeholder="Enter your username"
          type="text"
          icon={USER_ICON}
          control={control}
          error={errors.username?.message}
        />

        <InputField
          name="password"
          placeholder="Enter your password"
          type="password"
          icon={LOCK_ICON}
          control={control}
          error={errors.password?.message}
        />

        <div className="flex items-center justify-between text-sm">
          <label className="flex items-center text-gray-300 cursor-pointer">
            <input
              type="checkbox"
              className="rounded border-gray-600 bg-gray-800 text-red-500 focus:ring-red-500 focus:ring-offset-0 mr-2"
            />
            Remember me
          </label>
          <button
            type="button"
            className="text-red-400 hover:text-red-300 transition-colors duration-200"
          >
            Forgot password?
          </button>
        </div>

        <LoadingButton isLoading={isLoading} isValid={isValid} />

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-600" />
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-gray-900 text-gray-400">
              Or continue with
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <SocialButton
            provider="google"
            onClick={() => console.log("Google login")}
          />
          <SocialButton
            provider="facebook"
            onClick={() => console.log("Facebook login")}
          />
        </div>
      </form>
    </Form>
  );
};

const BrandHeader: FC = () => (
  <div className="text-center mb-8">
    <h1 className="text-4xl font-bold bg-gradient-to-r from-red-500 via-pink-500 to-orange-400 bg-clip-text text-transparent">
      JDTFLIX
    </h1>
    <p className="text-gray-400 mt-2 text-sm">
      Welcome back to your streaming hub
    </p>
  </div>
);

const Footer: FC = () => (
  <div className="text-center mt-8 text-gray-500 text-xs">
    <p>© 2024 JDTFLIX. All rights reserved.</p>
  </div>
);

const SignUpPrompt: FC = () => (
  <div className="mt-6 text-center">
    <p className="text-gray-400 text-sm">
      Don't have an account?{" "}
      <button className="text-red-400 hover:text-red-300 font-medium transition-colors duration-200">
        Sign up for free
      </button>
    </p>
  </div>
);

// Main Component
const Login: FC = () => {
  const { changeUser } = useToken();
  const [state, setState] = useState<LoginFormState>({
    isLoading: false,
    error: null,
  });

  const handleLogin = async (data: LoginSchema): Promise<void> => {
    setState({ isLoading: true, error: null });

    try {
      const response = await postAuth(data);

      if (response) {
        const user = {
          accessToken: response.accessToken,
          refreshToken: response.refreshToken,
          username: response.username,
          email: response.email,
          image: response.image,
        };
        changeUser(user);
      }
    } catch (error) {
      console.error("Login error:", error);
      setState((prev) => ({
        ...prev,
        error: "Invalid username or password. Please try again.",
      }));
    } finally {
      setState((prev) => ({ ...prev, isLoading: false }));
    }
  };

  return (
    <div className={STYLES.container}>
      <div className={STYLES.backgroundOverlay} />

      <div className="relative w-full max-w-md">
        <BrandHeader />

        <div className={STYLES.card}>
          <LoginForm
            onSubmit={handleLogin}
            isLoading={state.isLoading}
            error={state.error}
          />
          <SignUpPrompt />
        </div>

        <Footer />
      </div>
    </div>
  );
};

export default Login;
