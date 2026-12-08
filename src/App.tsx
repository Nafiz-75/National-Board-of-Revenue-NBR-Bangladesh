import { BrowserRouter, Navigate, Route, Routes, useParams } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { CategoryPage, ServicePage, ServicesIndex } from './pages/Services';
import { DocumentPage, Documents } from './pages/Documents';
import { NoticePage, Notices } from './pages/Notices';
import { AboutConcept, AboutIndex, Contact, Help, InfoView, Policies, Portals, RouteMapPage, SearchPage, Sitemap } from './pages/Info';
import { CatchAll } from './pages/NotFound';
import { isLang } from './lib/i18n';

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
          <Route path="sitemap" element={<Sitemap />} />
          <Route path="route-map" element={<RouteMapPage />} />
          <Route path="about-this-concept" element={<AboutConcept />} />
          <Route path="*" element={<CatchAll />} />
        </Route>
        <Route path="*" element={<CatchAll />} />
      </Routes>
    </BrowserRouter>
  );
}
