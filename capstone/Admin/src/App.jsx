import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from './api/client.js';
import AdminAuthPage from './components/AdminAuthPage.jsx';
import AdminLayout from './components/AdminLayout.jsx';
import AssetsPage from './components/AssetsPage.jsx';
import BlockedSitesPage from './components/BlockedSitesPage.jsx';
import DashboardPage from './components/DashboardPage.jsx';
import LandingPage from './components/LandingPage.jsx';
import MessagesPage from './components/MessagesPage.jsx';
import NetworkDiagramPage from './components/NetworkDiagram.jsx';
import RegisterPage from './components/RegisterPage.jsx';
import RemoteSupportPage from './components/RemoteSupportPage.jsx';
import {
  BrandsPage,
  BuildingsPage,
  CategoriesPage,
  ClassroomsPage,
  ReportsPage,
} from './components/ResourcesPages.jsx';
import UsersPage from './components/UsersPage.jsx';
import { ROLES } from './constants/roles.js';

const CURRENT_USER_KEY = 'ilabqcu_current_user';

function loadCurrentUser() {
  try {
    const raw = window.localStorage.getItem(CURRENT_USER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return parsed;
  } catch {
    return null;
  }
}

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => loadCurrentUser());
  const [view, setView] = useState('landing'); // 'landing' | 'login' | 'signup' | 'admin'
  const [activePage, setActivePage] = useState('dashboard');
  const [globalSearch, setGlobalSearch] = useState('');

  const [assets, setAssets] = useState([]);
  const [brands, setBrands] = useState([]);
  const [buildings, setBuildings] = useState([]);
  const [categories, setCategories] = useState([]);
  const [classrooms, setClassrooms] = useState([]);
  const [reports, setReports] = useState([]);
  const [assetGroups, setAssetGroups] = useState([]);
  const [apiError, setApiError] = useState('');
  const [users, setUsers] = useState([]);

  const refreshReports = useCallback(async () => {
    const data = await api.reports.list();
    setReports(data);
  }, []);

  const refreshUsers = useCallback(async () => {
    const data = await api.users.list();
    setUsers(data);
  }, []);

  useEffect(() => {
    let active = true;

    async function loadBackendData() {
      try {
        const [
          assetsData,
          assetGroupsData,
          brandsData,
          buildingsData,
          categoriesData,
          classroomsData,
          reportsData,
          usersData,
        ] = await Promise.all([
          api.assets.list(),
          api.assetGroups.list(),
          api.brands.list(),
          api.buildings.list(),
          api.categories.list(),
          api.classrooms.list(),
          api.reports.list(),
          api.users.list(),
        ]);

        if (!active) return;
        setAssets(assetsData);
        setAssetGroups(assetGroupsData);
        setBrands(brandsData);
        setBuildings(buildingsData);
        setCategories(categoriesData);
        setClassrooms(classroomsData);
        setReports(reportsData);
        setUsers(usersData);
        setApiError('');
      } catch (err) {
        if (!active) return;
        setApiError(err.message || 'Unable to connect to backend API.');
      }
    }

    loadBackendData();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      if (currentUser) {
        window.localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(currentUser));
      } else {
        window.localStorage.removeItem(CURRENT_USER_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }, [currentUser]);

  useEffect(() => {
    function handleStorage(e) {
      if (e.key === CURRENT_USER_KEY) {
        setCurrentUser(loadCurrentUser());
      }
    }
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  function openLogin() {
    if (currentUser) {
      setView('admin');
      setActivePage('dashboard');
      return;
    }
    setView('login');
  }

  function openSignup() {
    setView('signup');
  }

  function handleLoginSuccess(user) {
    const safeUser = {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      username: user.username,
      role: user.role,
      employeeId: user.employeeId,
    };
    setCurrentUser(safeUser);
    setView('admin');
    setActivePage('dashboard');
    refreshUsers().catch(() => {});
  }

  function handleLogout() {
    setCurrentUser(null);
    setView('login');
  }

  const globalQuery = globalSearch.trim().toLowerCase();

  const filteredAssets = useMemo(() => {
    if (!globalQuery) return assets;
    return assets.filter((a) =>
      [a.assetCode, a.name, a.serialNumber, a.terminalNumber, a.status]
        .join(' ')
        .toLowerCase()
        .includes(globalQuery),
    );
  }, [assets, globalQuery]);

  if (window.location.pathname.replace(/\/+$/, '') === '/register') {
    return <RegisterPage />;
  }

  if (view === 'landing') {
    return (
      <LandingPage
        onOpenLogin={openLogin}
        onOpenSignup={openSignup}
        onEnterDashboard={openLogin}
      />
    );
  }

  if (view === 'login' || view === 'signup' || !currentUser) {
    return (
      <AdminAuthPage
        mode={view === 'signup' ? 'signup' : 'login'}
        onModeChange={(nextMode) => setView(nextMode)}
        onLoginSuccess={handleLoginSuccess}
        onBackToLanding={() => setView('landing')}
      />
    );
  }

  return (
    <AdminLayout
      activePage={activePage}
      onNavigate={(page) => {
        setActivePage(page);
        setGlobalSearch('');
      }}
      onBackToLanding={() => setView('landing')}
      onLogout={handleLogout}
      currentUser={currentUser}
      globalSearch={globalSearch}
      onGlobalSearchChange={setGlobalSearch}
    >
      {apiError ? <div className="toast-banner">{apiError}</div> : null}

      {activePage === 'dashboard' ? (
        <DashboardPage
          assets={filteredAssets}
          assetGroups={assetGroups}
          classrooms={classrooms}
        />
      ) : null}

      {activePage === 'network-diagram' ? <NetworkDiagramPage /> : null}

      {activePage === 'assets' ? (
        <AssetsPage
          assets={filteredAssets}
          setAssets={setAssets}
          brands={brands}
          categories={categories}
          buildings={buildings}
          classrooms={classrooms}
          assetGroups={assetGroups}
          setAssetGroups={setAssetGroups}
          onRefreshReports={refreshReports}
        />
      ) : null}

      {activePage === 'brands' ? (
        <BrandsPage
          brands={
            globalQuery
              ? brands.filter((b) => b.name.toLowerCase().includes(globalQuery))
              : brands
          }
          setBrands={setBrands}
          assets={assets}
        />
      ) : null}

      {activePage === 'buildings' ? (
        <BuildingsPage
          buildings={
            globalQuery
              ? buildings.filter((b) =>
                  `${b.name} ${b.code}`.toLowerCase().includes(globalQuery),
                )
              : buildings
          }
          setBuildings={setBuildings}
        />
      ) : null}

      {activePage === 'categories' ? (
        <CategoriesPage
          categories={
            globalQuery
              ? categories.filter((c) => c.name.toLowerCase().includes(globalQuery))
              : categories
          }
          setCategories={setCategories}
          assets={assets}
        />
      ) : null}

      {activePage === 'classrooms' ? (
        <ClassroomsPage
          classrooms={
            globalQuery
              ? classrooms.filter((c) =>
                  `${c.roomNumber} ${c.code}`.toLowerCase().includes(globalQuery),
                )
              : classrooms
          }
          setClassrooms={setClassrooms}
          buildings={buildings}
        />
      ) : null}

      {activePage === 'users' ? (
        <UsersPage
          users={
            globalQuery
              ? users.filter((u) =>
                  [u.fullName, u.email, u.username, u.employeeId, u.department, ROLES[u.role] ?? u.role]
                    .join(' ')
                    .toLowerCase()
                    .includes(globalQuery),
                )
              : users
          }
          allUsers={users}
          setUsers={setUsers}
          onRefreshUsers={refreshUsers}
        />
      ) : null}

      {activePage === 'messages' ? (
        <MessagesPage globalSearch={globalSearch} currentUser={currentUser} />
      ) : null}

      {activePage === 'reports' ? (
        <ReportsPage
          reports={
            globalQuery
              ? reports.filter((r) =>
                  `${r.description} ${r.reporter ?? ''} ${r.status}`
                    .toLowerCase()
                    .includes(globalQuery),
                )
              : reports
          }
          setReports={setReports}
          assets={assets}
        />
      ) : null}

      {activePage === 'remote-support' ? <RemoteSupportPage /> : null}
      {activePage === 'blocked-sites' ? <BlockedSitesPage /> : null}
    </AdminLayout>
  );
}
