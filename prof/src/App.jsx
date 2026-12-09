import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import MessagesPage from './pages/MessagesPage';
import { MessagingProvider, useMessaging } from './store/messagingContext';

function AppRoutes() {
  const { user, authChecking, signOut } = useMessaging();

  if (authChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] text-sm text-slate-500">
        Loading terminal session...
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  if (user.role !== 'professor') {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center gap-4 bg-[#F8FAFC] px-6 text-center">
        <p className="text-sm text-slate-600">This messaging view is available only to Professor accounts.</p>
        <button
          type="button"
          onClick={signOut}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Sign out
        </button>
      </main>
    );
  }

  return (
    <Routes>
      <Route path="/" element={<MessagesPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <MessagingProvider>
      <BrowserRouter
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true,
        }}
      >
        <AppRoutes />
      </BrowserRouter>
    </MessagingProvider>
  );
}
