import React from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../components/Icon';

export default function NotFound() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-space-lg">
      <div className="w-full max-w-sm bg-surface-container rounded-xl p-space-xl shadow-xl text-center">
        <div className="mx-auto mb-space-md w-12 h-12 rounded-xl bg-surface-container-high text-primary flex items-center justify-center"><Icon name="search_off" size={26} /></div>
        <h1 className="text-headline-md font-semibold">Page not found</h1>
        <p className="text-body-sm text-on-surface-variant mt-space-xs">The page you requested does not exist.</p>
        <button type="button" onClick={() => navigate('/employee/home')} className="mt-space-lg w-full h-11 rounded-lg bg-primary text-on-primary text-headline-sm">Back to Home</button>
      </div>
    </div>
  );
}
