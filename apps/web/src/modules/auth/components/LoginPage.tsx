/**
 * Login Page Component
 */

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Card } from '@/common/components/Card';
import { Input } from '@/common/components/Input';
import { Button } from '@/common/components/Button';
import { Stethoscope, Info } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import type { LoginCredentials } from '../types/auth.types';

const loginSchema = z.object({
  email: z.string().email('Email invalide').min(1, 'Email requis'),
  password: z.string().min(1, 'Mot de passe requis'),
});

export const LoginPage: React.FC = () => {
  const { login, isLoading } = useAuth();
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginCredentials>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: 'medecin@tabibi.tn',
      password: 'password',
    },
  });

  const onSubmit = async (data: LoginCredentials) => {
    setError(null);
    try {
      await login(data);
    } catch (err: any) {
      setError(err.message || 'Erreur de connexion');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="mx-auto h-16 w-16 bg-primary-600 rounded-xl flex items-center justify-center text-white mb-4 shadow-lg shadow-primary-200">
          <Stethoscope className="w-10 h-10" />
        </div>
        <h2 className="text-3xl font-extrabold text-slate-900">Tabibi</h2>
        <p className="mt-2 text-sm text-slate-600">
          Gestion de cabinet médical & SaaS
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <Card className="py-8 px-4 sm:px-10 shadow-lg">
          <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
            <Input
              label="Email"
              type="email"
              placeholder="medecin@cabinet.tn"
              {...register('email')}
              error={errors.email?.message}
              required
            />

            <Input
              label="Mot de passe"
              type="password"
              {...register('password')}
              error={errors.password?.message}
              required
            />

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
                {error}
              </div>
            )}

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-slate-300 rounded"
                />
                <label htmlFor="remember-me" className="ml-2 block text-sm text-slate-900">
                  Se souvenir de moi
                </label>
              </div>
              <div className="text-sm">
                <a href="#" className="font-medium text-primary-600 hover:text-primary-500">
                  Mot de passe oublié ?
                </a>
              </div>
            </div>

            <Button className="w-full" size="lg" isLoading={isLoading}>
              Se connecter
            </Button>
          </form>

          {/* Demo Credentials Info */}
          <div className="mt-6 bg-blue-50 border border-blue-100 rounded-lg p-4 text-sm text-blue-800 flex items-start gap-3">
            <Info className="w-5 h-5 flex-shrink-0 text-blue-600" />
            <div>
              <p className="font-bold mb-1">Identifiants démo :</p>
              <ul className="list-disc list-inside space-y-1 text-blue-700">
                <li>
                  Super Admin :{' '}
                  <span className="font-mono bg-blue-100 px-1 rounded">
                    superadmin@tabibi.tn
                  </span>
                </li>
                <li>
                  Médecin :{' '}
                  <span className="font-mono bg-blue-100 px-1 rounded">
                    medecin@tabibi.tn
                  </span>
                </li>
                <li>
                  Secrétaire :{' '}
                  <span className="font-mono bg-blue-100 px-1 rounded">
                    admin@tabibi.tn
                  </span>
                </li>
              </ul>
              <p className="mt-2 text-xs">Mot de passe : password</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};
