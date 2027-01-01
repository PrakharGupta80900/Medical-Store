import { useEffect, useState } from 'react';
import { api, labels } from './api.js';

function extractPhone(text = '') {
  const m = text.match(/(\+?\d[\d\s-]{8,}\d)/);
  return m ? m[1].replace(/[^\d+]/g, '') : '';
}

export default function Public() {
  const [data, setData] = useState(null);
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('all');
  const [testQ, setTestQ] = useState('');
  const [error, setError] = useState('');
  const [tab, setTab] = useState('medicines');
  const [copiedKey, setCopiedKey] = useState('');

  useEffect(() => {
    api('/public').then(setData).catch(e => setError(e.message));
  }, []);

  if (!data) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900">
        <div className="bg-emerald-700 h-20 border-b border-emerald-800" />
        <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-6 space-y-6">
          {error ? (
            <div className="bg-white border border-rose-200 rounded-lg p-6 text-center space-y-3">
              <p className="text-sm font-medium text-rose-700">{error}</p>
              <button
                type="button"
                onClick={() => {
                  setError('');
                  api('/public').then(setData).catch(e => setError(e.message));
                }}
                className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800 cursor-pointer"
              >
                Retry
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-3 gap-3">
                {[0, 1, 2].map(i => (
                  <div
                    key={i}
                    className="h-20 bg-white border border-slate-200 rounded-lg animate-pulse"
                  />
                ))}
              </div>
              <div className="h-11 w-full sm:w-80 bg-white border border-slate-200 rounded-lg animate-pulse" />
              <div className="h-64 bg-white border border-slate-200 rounded-lg animate-pulse" />
            </>
          )}
        </main>
      </div>
    );
  }

  const { store, medicines, bloodTests = [] } = data;
  const phone = extractPhone(store.contact);

  const inStockCount = medicines.filter(m => m.status === 'In stock').length;
  const fewLeftCount = medicines.filter(m => m.status === 'Few left').length;

  const found = medicines.filter(m => {
    const matchesSearch = `${m.name} ${m.salt || ''}`
      .toLowerCase()
      .includes(q.toLowerCase());
    if (!matchesSearch) return false;
    if (filter === 'in-stock') return m.status === 'In stock';
    if (filter === 'rx') return !!m.rx;
    if (filter === 'otc') return !m.rx;
    return true;
  });

  const foundTests = bloodTests.filter(t =>
    `${t.name} ${t.description || ''}`.toLowerCase().includes(testQ.toLowerCase())
  );

  const statusBadge = status => {
    const s = (status || '').toLowerCase();
    if (s.includes('in stock') || s.includes('available')) {
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    }
    if (s.includes('low') || s.includes('few')) {
      return 'bg-amber-50 text-amber-700 border-amber-200';
    }
    return 'bg-rose-50 text-rose-700 border-rose-200';
  };

  const copyText = (key, value) => {
    if (!value || !navigator.clipboard) return;
    navigator.clipboard.writeText(value);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(''), 1500);
  };

  const filterChips = [
    ['all', 'All'],
    ['in-stock', 'In Stock'],
    ['rx', 'Rx Only'],
    ['otc', 'Non-Rx'],
  ];

  const tabClass = active =>
    `flex-1 sm:flex-none px-2.5 sm:px-5 py-2 rounded-md text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${active
      ? 'bg-emerald-700 text-white'
      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
    }`;

  return (
    <div className="min-h-screen w-full overflow-x-hidden flex flex-col bg-slate-50 text-slate-900">
      <header className="bg-emerald-700 text-white border-b border-emerald-800">
        <div className="max-w-4xl mx-auto px-3.5 sm:px-6 py-3 sm:py-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <span className="inline-flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-lg bg-emerald-800 text-white text-base sm:text-xl font-bold shrink-0">
              ✚
            </span>
            <div className="min-w-0">
              <h1 className="text-base sm:text-2xl font-bold tracking-tight truncate">
                {store.name || 'Shree Shyam Medical Store'}
              </h1>
              <p className="hidden sm:block text-emerald-100 text-sm">
                All types of Medicines, Blood test &amp; store details
              </p>
            </div>
          </div>
          {phone && (
            <a
              href={`tel:${phone}`}
              className="inline-flex items-center gap-1.5 rounded-md bg-emerald-800 px-3 sm:px-3.5 py-1.5 sm:py-2 text-xs font-medium text-white hover:bg-emerald-900 shrink-0 whitespace-nowrap"
            >
              Call<span className="hidden sm:inline"> Store</span>
            </a>
          )}
        </div>
      </header>

      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white border border-slate-200 rounded-lg p-3.5 shadow-xs">
            <p className="text-xs font-medium text-slate-500">In Stock</p>
            <p className="mt-1 text-xl font-bold text-emerald-700 tabular-nums">{inStockCount}</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-lg p-3.5 shadow-xs">
            <p className="text-xs font-medium text-slate-500">Few Left</p>
            <p className="mt-1 text-xl font-bold text-amber-600 tabular-nums">{fewLeftCount}</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-lg p-3.5 shadow-xs">
            <p className="text-xs font-medium text-slate-500">Blood Tests</p>
            <p className="mt-1 text-xl font-bold text-slate-900 tabular-nums">{bloodTests.length}</p>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Store sections"
          className="flex w-full sm:inline-flex sm:w-auto rounded-lg bg-white border border-slate-200 p-1"
        >
          <button
            role="tab"
            type="button"
            aria-selected={tab === 'medicines'}
            onClick={() => setTab('medicines')}
            className={tabClass(tab === 'medicines')}
          >
            Medicines ({medicines.length})
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={tab === 'blood-test'}
            onClick={() => setTab('blood-test')}
            className={tabClass(tab === 'blood-test')}
          >
            Blood Test ({bloodTests.length})
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={tab === 'owner'}
            onClick={() => setTab('owner')}
            className={tabClass(tab === 'owner')}
          >
            Owner Details
          </button>
        </div>

        {tab === 'medicines' && (
          <section className="space-y-4">
            <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-3">
              <label htmlFor="med-search" className="sr-only">
                Search medicines
              </label>
              <input
                id="med-search"
                type="search"
                placeholder="Search by medicine or salt name…"
                value={q}
                onChange={e => setQ(e.target.value)}
                className="w-full rounded-md border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
              />
              <div className="flex flex-wrap gap-2">
                {filterChips.map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setFilter(key)}
                    className={`rounded-full px-3 py-1 text-xs font-medium border cursor-pointer transition-colors ${filter === key
                      ? 'bg-emerald-700 text-white border-emerald-700'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="hidden sm:block bg-white border border-slate-200 rounded-lg overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-600">
                    <th className="px-4 py-3">Medicine</th>
                    <th className="px-4 py-3">Availability</th>
                    <th className="px-4 py-3 text-right">MRP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {found.map(m => (
                    <tr key={m._id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-medium text-slate-900">{m.name}</span>
                          {m.rx && (
                            <span className="inline-flex items-center rounded border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-xs font-medium text-amber-800">
                              ℞ Rx
                            </span>
                          )}
                        </div>
                        {m.salt && (
                          <p className="text-xs text-slate-500 mt-0.5">{m.salt}</p>
                        )}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusBadge(
                            m.status
                          )}`}
                        >
                          {m.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-slate-900 whitespace-nowrap">
                        {m.mrp ? `₹${m.mrp}` : 'Ask'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!found.length && (
                <div className="px-4 py-10 text-center text-sm text-slate-500">
                  No medicines match your search or filter.
                </div>
              )}
            </div>

            <div className="sm:hidden space-y-3">
              {found.map(m => (
                <div
                  key={m._id}
                  className="bg-white border border-slate-200 rounded-lg p-4 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h3 className="text-sm font-semibold text-slate-900">
                          {m.name}
                        </h3>
                        {m.rx && (
                          <span className="inline-flex items-center rounded border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-xs font-medium text-amber-800">
                            ℞ Rx
                          </span>
                        )}
                      </div>
                      {m.salt && (
                        <p className="text-xs text-slate-500 mt-0.5">{m.salt}</p>
                      )}
                    </div>
                    <span className="text-sm font-bold text-slate-900 shrink-0">
                      {m.mrp ? `₹${m.mrp}` : 'Ask'}
                    </span>
                  </div>
                  <div className="pt-1">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusBadge(
                        m.status
                      )}`}
                    >
                      {m.status}
                    </span>
                  </div>
                </div>
              ))}
              {!found.length && (
                <div className="bg-white border border-slate-200 rounded-lg px-4 py-10 text-center text-sm text-slate-500">
                  No medicines match your search or filter.
                </div>
              )}
            </div>
          </section>
        )}

        {tab === 'blood-test' && (
          <section className="space-y-4">
            <div className="bg-white border border-slate-200 rounded-lg p-5">
              <h2 className="text-base font-semibold text-slate-900">
                Blood Test Services
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Browse available diagnostic tests and prices. Contact the store for
                home sample collection and booking.
              </p>
              <label htmlFor="test-search" className="sr-only">
                Search blood tests
              </label>
              <input
                id="test-search"
                type="search"
                placeholder="Search blood tests…"
                value={testQ}
                onChange={e => setTestQ(e.target.value)}
                className="mt-4 w-full rounded-md border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {foundTests.map(t => (
                <div
                  key={t._id || t.name}
                  className="bg-white border border-slate-200 rounded-lg p-4 flex flex-col justify-between gap-3"
                >
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">{t.name}</h3>
                    {t.description && (
                      <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                        {t.description}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center justify-between pt-2.5 border-t border-slate-100">
                    <span
                      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${t.fasting
                        ? 'bg-amber-50 text-amber-700 border-amber-200'
                        : 'bg-slate-100 text-slate-600 border-slate-200'
                        }`}
                    >
                      {t.fasting ? 'Fasting required' : 'No fasting needed'}
                    </span>
                    <span className="text-sm font-bold text-emerald-700">
                      {t.price != null ? `₹${t.price}` : 'Ask for price'}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {!foundTests.length && (
              <div className="bg-white border border-slate-200 rounded-lg px-4 py-10 text-center text-sm text-slate-500">
                No blood tests match your search. Please call the store for other tests.
              </div>
            )}

            <div className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 mb-1">
                  Book a test
                </h3>
                <p className="text-sm text-slate-600 whitespace-pre-line">
                  {store.contact || 'Visit or call the store to schedule your blood test.'}
                </p>
              </div>
              {phone && (
                <a
                  href={`tel:${phone}`}
                  className="inline-flex items-center justify-center rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800 shrink-0"
                >
                  Call to Book
                </a>
              )}
            </div>
          </section>
        )}

        {tab === 'owner' && (
          <section className="space-y-4">
            <div className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col sm:flex-row gap-4 items-start">
              {store.photo && (
                <img
                  src={store.photo}
                  alt={store.owner || 'Store owner'}
                  className="h-24 w-24 rounded-lg border border-slate-200 object-cover shrink-0"
                />
              )}
              <div>
                <h2 className="text-base font-semibold text-slate-900 mb-2">
                  About the owner
                </h2>
                <p className="text-sm text-slate-600 whitespace-pre-line leading-relaxed">
                  {store.about || 'Not added yet.'}
                </p>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-5">
              <h2 className="text-base font-semibold text-slate-900 mb-4">
                Licence and registration
              </h2>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {['owner', 'dl', 'valid', 'gst', 'pharm', 'reg'].map(k => (
                  <div
                    key={k}
                    className="rounded-md border border-slate-200 bg-slate-50 px-3.5 py-3 flex items-start justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                        {labels[k]}
                      </dt>
                      <dd className="mt-1 text-sm font-semibold text-slate-900 break-words">
                        {store[k] || 'Not added yet'}
                      </dd>
                    </div>
                    {store[k] && ['dl', 'gst', 'reg'].includes(k) && (
                      <button
                        type="button"
                        onClick={() => copyText(k, store[k])}
                        className="rounded border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 shrink-0 cursor-pointer"
                      >
                        {copiedKey === k ? 'Copied' : 'Copy'}
                      </button>
                    )}
                  </div>
                ))}
              </dl>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900 mb-1">
                  Visit or call
                </h2>
                <p className="text-sm text-slate-600 whitespace-pre-line leading-relaxed">
                  {store.contact || 'Not added yet.'}
                </p>
              </div>
              {phone && (
                <a
                  href={`tel:${phone}`}
                  className="inline-flex items-center justify-center rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800 shrink-0"
                >
                  Call Store
                </a>
              )}
            </div>
          </section>
        )}
      </main>

      <footer className="mt-auto border-t border-slate-200 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p className="font-medium text-slate-700">
            ✚ {store.name || 'Shree Shyam Medical Store'}
          </p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => {
                setTab('medicines');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-emerald-700 cursor-pointer"
            >
              Medicines
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('blood-test');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-emerald-700 cursor-pointer"
            >
              Blood Test
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('owner');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-emerald-700 cursor-pointer"
            >
              Owner Details
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
