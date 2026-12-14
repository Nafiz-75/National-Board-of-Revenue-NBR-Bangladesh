import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useParams } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { CatchAll } from './pages/NotFound';
const named = <T extends Record<string, unknown>, K extends keyof T>(load: () => Promise<T>, k: K) => lazy(() => load().then((m) => ({ default: m[k] as React.ComponentType<any> })));
const CategoryPage = named(() => import('./pages/Services'), 'CategoryPage');
const ServicePage = named(() => import('./pages/Services'), 'ServicePage');
const ServicesIndex = named(() => import('./pages/Services'), 'ServicesIndex');
const DocumentPage = named(() => import('./pages/Documents'), 'DocumentPage');
const Documents = named(() => import('./pages/Documents'), 'Documents');
const NoticePage = named(() => import('./pages/Notices'), 'NoticePage');
const Notices = named(() => import('./pages/Notices'), 'Notices');
const AboutConcept = named(() => import('./pages/Info'), 'AboutConcept');
const AboutIndex = named(() => import('./pages/Info'), 'AboutIndex');
const Contact = named(() => import('./pages/Info'), 'Contact');
const Help = named(() => import('./pages/Info'), 'Help');
const InfoView = named(() => import('./pages/Info'), 'InfoView');
const Policies = named(() => import('./pages/Info'), 'Policies');
const Portals = named(() => import('./pages/Info'), 'Portals');
const RouteMapPage = named(() => import('./pages/Info'), 'RouteMapPage');
const SearchPage = named(() => import('./pages/Info'), 'SearchPage');
const Sitemap = named(() => import('./pages/Info'), 'Sitemap');
const ScreenPage = named(() => import('./pages/Screen'), 'ScreenPage');
const Explore = named(() => import('./pages/Screen'), 'Explore');
const BinPage = named(() => import('./pages/Tools'), 'BinPage');
const VatCalculator = named(() => import('./pages/Tools'), 'VatCalculator');
const TrainingForm = named(() => import('./pages/Tools'), 'TrainingForm');
const Survey = named(() => import('./pages/Tools'), 'Survey');
import { isLang } from './lib/i18n';
import { GROUPS, SCREENS } from './data/screenList';

/** Only /bn/... and /en/... are site routes; anything else may be an old nbr.gov.bd path. */
function LangGate() {
  const { lang } = useParams();
  if (!isLang(lang)) return <CatchAll />;
  return <Layout />;
}

function preferredLang() {
  try { return navigator.language?.toLowerCase().startsWith('en') ? 'en' : 'bn'; } catch { return 'bn'; }
}

export function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
      <Suspense fallback={null}>
      <Routes>
        <Route path="/" element={<Navigate replace to={`/${preferredLang()}`} />} />
        <Route path=":lang" element={<LangGate />}>
          <Route index element={<Home />} />
          <Route path="services" element={<ServicesIndex />} />
          <Route path="services/:cat" element={<CategoryPage />} />
          <Route path="services/:cat/:slug" element={<ServicePage />} />
          <Route path="documents" element={<Documents />} />
          <Route path="documents/:id" element={<DocumentPage />} />
          <Route path="notices" element={<Notices />} />
          <Route path="notices/:id" element={<NoticePage />} />
          <Route path="portals" element={<Portals />} />
          <Route path="contact" element={<Contact />} />
          <Route path="help" element={<Help />} />
          <Route path="about" element={<AboutIndex />} />
          <Route path="about/policies" element={<Policies />} />
          <Route path="about/:slug" element={<InfoView />} />
          <Route path="search" element={<SearchPage />} />
          <Route path="explore" element={<Explore />} />
          {GROUPS.map((g) => <Route key={g.id} path={`explore/${g.id}`} element={<Explore only={g.id} />} />)}
          <Route path="tools/bin-check" element={<BinPage />} />
          <Route path="tools/vat-calculator" element={<VatCalculator />} />
          <Route path="tools/e-return-training" element={<TrainingForm />} />
          <Route path="tools/taxpayer-survey" element={<Survey />} />
          {SCREENS.map((x) => <Route key={x.path} path={x.path} element={<ScreenPage key={x.id} id={x.id} />} />)}
          <Route path="sitemap" element={<Sitemap />} />
          <Route path="route-map" element={<RouteMapPage />} />
          <Route path="about-this-concept" element={<AboutConcept />} />
          <Route path="*" element={<CatchAll />} />
        </Route>
        <Route path="*" element={<CatchAll />} />
      </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
