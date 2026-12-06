import { useMemo, useState } from 'react';
import AdminLayout from './components/AdminLayout.jsx';
import AssetsPage from './components/AssetsPage.jsx';
import DashboardPage from './components/DashboardPage.jsx';
import LandingPage from './components/LandingPage.jsx';
import RemoteSupportPage from './components/RemoteSupportPage.jsx';
import {
  BuildingsPage,
  BrandsPage,
  CategoriesPage,
  ClassroomsPage,
  NetworkDiagramPage,
  ReportsPage,
} from './components/ResourcesPages.jsx';
import {
  initialAssetGroups,
  initialAssets,
  initialBrands,
  initialBuildings,
  initialCategories,
  initialClassrooms,
  initialReporters,
  initialReports,
} from './data/mockData.js';

export default function App() {
  const [view, setView] = useState('landing'); // 'landing' | 'admin'
  const [activePage, setActivePage] = useState('dashboard');
  const [globalSearch, setGlobalSearch] = useState('');

  const [assets, setAssets] = useState(initialAssets);
  const [brands, setBrands] = useState(initialBrands);
  const [buildings, setBuildings] = useState(initialBuildings);
  const [categories, setCategories] = useState(initialCategories);
  const [classrooms, setClassrooms] = useState(initialClassrooms);
  const [reports, setReports] = useState(initialReports);
  const [assetGroups, setAssetGroups] = useState(initialAssetGroups);

  function enterDashboard() {
    setView('admin');
    setActivePage('dashboard');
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

  if (view === 'landing') {
    return <LandingPage onEnterDashboard={enterDashboard} />;
  }

  return (
    <AdminLayout
      activePage={activePage}
      onNavigate={(page) => {
        setActivePage(page);
        setGlobalSearch('');
      }}
      onBackToLanding={() => setView('landing')}
      globalSearch={globalSearch}
      onGlobalSearchChange={setGlobalSearch}
    >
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
          setReports={setReports}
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

      {activePage === 'reports' ? (
        <ReportsPage
          reports={
            globalQuery
              ? reports.filter((r) =>
                  `${r.description} ${r.status}`.toLowerCase().includes(globalQuery),
                )
              : reports
          }
          setReports={setReports}
          assets={assets}
          reporters={initialReporters}
        />
      ) : null}

      {activePage === 'remote-support' ? <RemoteSupportPage /> : null}
    </AdminLayout>
  );
}
