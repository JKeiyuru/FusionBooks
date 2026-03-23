// frontend/src/pages/auth/Login.jsx
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';

const Login = () => {
  const { login, loading } = useAuth();
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      await login(data.email, data.password);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            FusionBooks ERP
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Sign in to your account
          </p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
          <div className="rounded-md shadow-sm space-y-4">
            <Input
              label="Email address"
              type="email"
              {...register('email', {
                required: 'Email is required',
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: 'Invalid email address',
                },
              })}
              error={errors.email?.message}
              autoComplete="email"
              required
            />
            <Input
              label="Password"
              type="password"
              {...register('password', {
                required: 'Password is required',
                minLength: {
                  value: 6,
                  message: 'Password must be at least 6 characters',
                },
              })}
              error={errors.password?.message}
              autoComplete="current-password"
              required
            />
          </div>

          <div>
            <Button
              type="submit"
              variant="primary"
              className="w-full"
              isLoading={isSubmitting || loading}
            >
              Sign in
            </Button>
          </div>

          <div className="text-sm text-center">
            <span className="text-gray-600">Demo credentials: </span>
            <button
              type="button"
              onClick={() => {
                document.querySelector('[name="email"]').value = 'admin@fusionbooks.com';
                document.querySelector('[name="password"]').value = 'admin123';
              }}
              className="text-blue-600 hover:text-blue-500"
            >
              Admin
            </button>
            {' | '}
            <button
              type="button"
              onClick={() => {
                document.querySelector('[name="email"]').value = 'cashier@fusionbooks.com';
                document.querySelector('[name="password"]').value = 'cashier123';
              }}
              className="text-blue-600 hover:text-blue-500"
            >
              Cashier
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;