"use client";

import { useEffect, useMemo, useState } from "react";

type Override = {
  price?: number;
  salePrice?: number;
  description?: string;
  image?: string;
  hidden?: boolean;
  removedImages?: string[];
};
type Product = {
  key: string;
  kind: "boat" | "cat" | "custom";
  group: string;
  category?: string;
  name: string;
  price: number | null;
  image: string;
  images: string[];
  currentDescription: string;
  hidden: boolean;
  override: Override | null;
};
type Cat = { slug: string; title: string };
type Edit = { price: string; salePrice: string; description: string; image: string };

const eur = (n: number | null) =>
  n === null ? "—" : `${n.toLocaleString("lt-LT")} €`;
const pctOf = (reg: number, sale: number) =>
  reg > 0 && sale > 0 && sale < reg ? Math.floor((1 - sale / reg) * 100) : null;

async function uploadFile(file: File): Promise<string | null> {
  const fd = new FormData();
  fd.append("file", file);
  const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
  const data = await res.json();
  return data.path ?? null;
}

export default function AdminPage() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [pw, setPw] = useState("");
  const [loginErr, setLoginErr] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Cat[]>([]);
  const [edits, setEdits] = useState<Record<string, Edit>>({});
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("all");
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [savedKey, setSavedKey] = useState<string | null>(null);

  // Naujo produkto forma
  const [showAdd, setShowAdd] = useState(false);
  const blankNew = { name: "", category: "", price: "", salePrice: "", description: "", image: "" };
  const [newP, setNewP] = useState(blankNew);
  const [adding, setAdding] = useState(false);

  // Parduotuvė (Laivynas / būsimas Osculati e-shop) ir vaizdas (prekės / turinys)
  const [store, setStore] = useState<"laivynas" | "osculati">("laivynas");
  const [view, setView] = useState<"products" | "settings">("products");
  // Svetainės turinio nustatymai
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsSaved, setSettingsSaved] = useState(false);
  const setS = (k: string, v: string) => setSettings((p) => ({ ...p, [k]: v }));

  async function loadSettings() {
    const res = await fetch("/api/admin/settings");
    if (res.ok) {
      const d = await res.json();
      const s = d.settings ?? {};
      setSettings(Object.fromEntries(Object.entries(s).map(([k, v]) => [k, String(v ?? "")])));
    }
  }
  async function saveSettings() {
    setSavingSettings(true);
    setSettingsSaved(false);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      if (res.ok) {
        setSettingsSaved(true);
        setTimeout(() => setSettingsSaved(false), 2500);
      }
    } finally {
      setSavingSettings(false);
    }
  }

  // AI turinio asistentas
  const [aiKey, setAiKey] = useState<string | null>(null);
  async function aiDescribe(p: Product) {
    setAiKey(p.key);
    try {
      const res = await fetch("/api/admin/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "description",
          name: p.name,
          brand: p.group,
          category: p.category,
        }),
      });
      const d = await res.json();
      if (d.ok && d.text) setField(p.key, "description", d.text, p);
      else alert(d.error || "AI klaida");
    } catch {
      alert("AI klaida");
    } finally {
      setAiKey(null);
    }
  }

  // Admin sukurtos kategorijos
  const [customCats, setCustomCats] = useState<{ slug: string; titleLt: string; titleEn?: string }[]>([]);
  const blankCat = { titleLt: "", titleEn: "", introLt: "", introEn: "" };
  const [newCat, setNewCat] = useState(blankCat);
  async function loadCats() {
    const r = await fetch("/api/admin/categories");
    if (r.ok) setCustomCats((await r.json()).categories ?? []);
  }
  async function addCat() {
    if (!newCat.titleLt) return;
    await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newCat),
    });
    setNewCat(blankCat);
    await loadCats();
    await load();
  }
  async function delCat(slug: string) {
    if (!confirm("Pašalinti kategoriją? (Prekės nebus ištrintos)")) return;
    await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "delete", slug }),
    });
    await loadCats();
  }

  // Pagrindinio puslapio / navigacijos konfigūracija
  type Cfg = {
    heroSlides: string[];
    categoryTitlesLt: Record<string, string>;
    hiddenCategories: string[];
    hiddenManufacturers: string[];
  };
  const [cfg, setCfg] = useState<Cfg>({ heroSlides: [], categoryTitlesLt: {}, hiddenCategories: [], hiddenManufacturers: [] });
  const [cfgCats, setCfgCats] = useState<{ slug: string; title: string }[]>([]);
  const [cfgMfrs, setCfgMfrs] = useState<{ slug: string; name: string }[]>([]);
  const [cfgSaving, setCfgSaving] = useState(false);
  const [cfgSaved, setCfgSaved] = useState(false);
  const [newHero, setNewHero] = useState("");

  async function loadConfig() {
    const r = await fetch("/api/admin/site-config");
    if (!r.ok) return;
    const d = await r.json();
    const c = d.config ?? {};
    setCfg({
      heroSlides: c.heroSlides ?? [],
      categoryTitlesLt: c.categoryTitlesLt ?? {},
      hiddenCategories: c.hiddenCategories ?? [],
      hiddenManufacturers: c.hiddenManufacturers ?? [],
    });
    setCfgCats(d.categories ?? []);
    setCfgMfrs(d.manufacturers ?? []);
  }
  async function saveConfig() {
    setCfgSaving(true);
    setCfgSaved(false);
    try {
      const r = await fetch("/api/admin/site-config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cfg),
      });
      if (r.ok) {
        setCfgSaved(true);
        setTimeout(() => setCfgSaved(false), 2500);
      }
    } finally {
      setCfgSaving(false);
    }
  }
  const toggleHiddenCat = (slug: string) =>
    setCfg((p) => ({ ...p, hiddenCategories: p.hiddenCategories.includes(slug) ? p.hiddenCategories.filter((s) => s !== slug) : [...p.hiddenCategories, slug] }));
  const toggleHiddenMfr = (slug: string) =>
    setCfg((p) => ({ ...p, hiddenManufacturers: p.hiddenManufacturers.includes(slug) ? p.hiddenManufacturers.filter((s) => s !== slug) : [...p.hiddenManufacturers, slug] }));
  const setCatTitle = (slug: string, v: string) =>
    setCfg((p) => ({ ...p, categoryTitlesLt: { ...p.categoryTitlesLt, [slug]: v } }));
  const addHero = (url: string) => {
    if (!url) return;
    setCfg((p) => ({ ...p, heroSlides: [...p.heroSlides, url] }));
    setNewHero("");
  };
  const removeHero = (i: number) =>
    setCfg((p) => ({ ...p, heroSlides: p.heroSlides.filter((_, idx) => idx !== i) }));
  const moveHero = (i: number, dir: number) =>
    setCfg((p) => {
      const a = [...p.heroSlides];
      const j = i + dir;
      if (j < 0 || j >= a.length) return p;
      [a[i], a[j]] = [a[j], a[i]];
      return { ...p, heroSlides: a };
    });

  const editFor = (p: Product): Edit =>
    edits[p.key] ?? {
      price: p.override?.price != null ? String(p.override.price) : "",
      salePrice: p.override?.salePrice != null ? String(p.override.salePrice) : "",
      description: p.override?.description ?? "",
      image: p.override?.image ?? "",
    };

  const setField = (key: string, field: keyof Edit, value: string, base: Product) =>
    setEdits((prev) => ({
      ...prev,
      [key]: { ...editFor(base), ...prev[key], [field]: value },
    }));

  async function load() {
    const res = await fetch("/api/admin/products");
    if (res.status === 401) {
      setAuthed(false);
      return;
    }
    const data = await res.json();
    setProducts(data.products ?? []);
    setCategories(data.categories ?? []);
    setAuthed(true);
    loadSettings();
    loadCats();
    loadConfig();
  }

  useEffect(() => {
    load();
  }, []);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setLoginErr("");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: pw }),
    });
    if (res.ok) {
      setPw("");
      load();
    } else {
      setLoginErr("Neteisingas slaptažodis");
    }
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthed(false);
    setProducts([]);
  }

  async function save(p: Product) {
    const e = editFor(p);
    setSavingKey(p.key);
    try {
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          key: p.key,
          price: e.price,
          salePrice: e.salePrice,
          description: e.description,
          image: e.image,
        }),
      });
      await res.json();
      await load();
      setSavedKey(p.key);
      setTimeout(() => setSavedKey((k) => (k === p.key ? null : k)), 1500);
    } finally {
      setSavingKey(null);
    }
  }

  async function reset(p: Product) {
    setEdits((prev) => ({
      ...prev,
      [p.key]: { price: "", salePrice: "", description: "", image: "" },
    }));
    setSavingKey(p.key);
    try {
      await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: p.key, price: "", salePrice: "", description: "", image: "" }),
      });
      await load();
    } finally {
      setSavingKey(null);
    }
  }

  async function removeImg(p: Product, image: string, removed: boolean) {
    setSavingKey(p.key);
    try {
      await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          key: p.key,
          action: removed ? "removeImage" : "restoreImage",
          image,
        }),
      });
      await load();
    } finally {
      setSavingKey(null);
    }
  }

  async function toggleHidden(p: Product) {
    setSavingKey(p.key);
    try {
      await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: p.key, hidden: !p.hidden }),
      });
      await load();
    } finally {
      setSavingKey(null);
    }
  }

  async function removeProduct(p: Product) {
    if (!confirm(`Pašalinti „${p.name}" visam laikui?`)) return;
    setSavingKey(p.key);
    try {
      await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: p.key, action: "delete" }),
      });
      await load();
    } finally {
      setSavingKey(null);
    }
  }

  async function addProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!newP.name || !newP.category) return;
    setAdding(true);
    try {
      await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "add", ...newP }),
      });
      setNewP(blankNew);
      setShowAdd(false);
      await load();
    } finally {
      setAdding(false);
    }
  }

  const boatGroups = useMemo(() => {
    const m = new Map<string, number>();
    products.filter((p) => p.kind === "boat").forEach((p) => m.set(p.group, (m.get(p.group) ?? 0) + 1));
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [products]);
  const catGroups = useMemo(() => {
    const m = new Map<string, number>();
    products.filter((p) => p.kind === "cat").forEach((p) => m.set(p.group, (m.get(p.group) ?? 0) + 1));
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [products]);
  const customCount = products.filter((p) => p.kind === "custom").length;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      const inGroup =
        group === "all" ||
        (group === "boats" && p.kind === "boat") ||
        (group === "cats" && p.kind === "cat") ||
        (group === "custom" && p.kind === "custom") ||
        p.group === group;
      const inQuery =
        !q || p.name.toLowerCase().includes(q) || p.group.toLowerCase().includes(q);
      return inGroup && inQuery;
    });
  }, [products, query, group]);

  const editedCount = products.filter((p) => p.override || p.kind === "custom").length;

  // Nuoroda į gyvą prekės puslapį (peržiūrai).
  function liveUrl(p: Product): string {
    const parts = p.key.split(":");
    if (parts[0] === "boat") return `/lt/modelis/${parts[1]}/${parts[2]}`;
    if (parts[0] === "custom") return `/lt/katalogas/${p.category}/${parts[1]}`;
    const cat = parts[1];
    const slug = parts[2];
    if (["motojachtos", "varikliai", "echolotai"].includes(cat))
      return `/lt/katalogas/${cat}/${slug}`;
    return `/lt/katalogas/${cat}`;
  }

  // ── Login ──
  if (authed === false) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 p-6">
        <form onSubmit={login} className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-lg">
          <h1 className="text-xl font-bold text-slate-900">Laivynas — administravimas</h1>
          <p className="mt-1 text-sm text-slate-500">Įveskite slaptažodį, kad galėtumėte keisti prekes.</p>
          <input
            type="password"
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            placeholder="Slaptažodis"
            autoFocus
            className="mt-5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-600"
          />
          {loginErr && <p className="mt-2 text-sm text-red-600">{loginErr}</p>}
          <button type="submit" className="mt-4 w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
            Prisijungti
          </button>
        </form>
      </div>
    );
  }
  if (authed === null) {
    return <div className="flex min-h-screen items-center justify-center text-slate-400">Kraunama…</div>;
  }

  const NavBtn = ({ id, label, count }: { id: string; label: string; count: number }) => (
    <button
      onClick={() => setGroup(id)}
      className={`flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-left text-sm transition-colors ${
        group === id ? "bg-blue-600 font-semibold text-white" : "text-slate-700 hover:bg-slate-100"
      }`}
    >
      <span className="truncate">{label}</span>
      <span className={`ml-2 shrink-0 text-xs ${group === id ? "text-blue-100" : "text-slate-400"}`}>{count}</span>
    </button>
  );

  const inputCls = "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-600";
  const tabCls = (on: boolean) =>
    `rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
      on ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
    }`;
  // Svetainės turinio laukai (etiketė + raktas + ar kelių eilučių).
  const SETTINGS_FORM: Array<{ k: string; label: string; area?: boolean; ph?: string }> = [
    { k: "announcementLt", label: "Pranešimo juosta (LT)", ph: "pvz. Pavasario akcija –20% varikliams!" },
    { k: "announcementEn", label: "Pranešimo juosta (EN)", ph: "e.g. Spring sale –20% on engines!" },
    { k: "heroTitleLt", label: "Pagrindinė antraštė (LT)" },
    { k: "heroTitleEn", label: "Pagrindinė antraštė (EN)" },
    { k: "heroSubtitleLt", label: "Paantraštė (LT)", area: true },
    { k: "heroSubtitleEn", label: "Paantraštė (EN)", area: true },
    { k: "phone", label: "Pagrindinis telefonas", ph: "+370 ..." },
    { k: "email", label: "Pagrindinis el. paštas", ph: "info@..." },
  ];

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-5 py-3">
          <h1 className="mr-auto text-lg font-bold text-slate-900">
            {store === "laivynas" ? "Laivynas · administravimas" : "Osculati e-shop · administravimas"}
          </h1>
          {store === "laivynas" && view === "products" && (
            <>
              <button
                onClick={() => setShowAdd((s) => !s)}
                className="rounded-lg bg-green-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-green-700"
              >
                + Naujas produktas
              </button>
              <span className="text-xs text-slate-500">{products.length} prekių</span>
            </>
          )}
          <button onClick={logout} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50">
            Atsijungti
          </button>
        </div>
        {/* Parduotuvių perjungiklis + skiltys */}
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-5 pb-3">
          <span className="mr-1 text-xs font-semibold uppercase tracking-wide text-slate-400">Parduotuvė:</span>
          <button onClick={() => setStore("laivynas")} className={tabCls(store === "laivynas")}>Laivynas svetainė</button>
          <button onClick={() => setStore("osculati")} className={tabCls(store === "osculati")}>
            Osculati e-shop
            <span className="ml-1.5 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700">Netrukus</span>
          </button>
          {store === "laivynas" && (
            <span className="ml-3 flex flex-wrap items-center gap-2 border-l border-slate-200 pl-3">
              <span className="mr-1 text-xs font-semibold uppercase tracking-wide text-slate-400">Skiltis:</span>
              <button onClick={() => setView("products")} className={tabCls(view === "products")}>Prekės</button>
              <button onClick={() => setView("settings")} className={tabCls(view === "settings")}>Svetainės turinys</button>
            </span>
          )}
        </div>
      </header>

      {store === "laivynas" && view === "products" && (
      <div className="mx-auto flex max-w-7xl gap-6 px-5 py-6">
        {/* Sidebar */}
        <aside className="hidden w-56 shrink-0 lg:block">
          <div className="sticky top-20 space-y-4">
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Ieškoti…" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-600" />
            <nav className="rounded-xl border border-slate-200 bg-white p-2">
              <NavBtn id="all" label="Visos prekės" count={products.length} />
              {customCount > 0 && <NavBtn id="custom" label="Nauji produktai" count={customCount} />}
              <p className="mt-3 px-3 pb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">Laivai</p>
              <NavBtn id="boats" label="Visi laivai" count={products.filter((p) => p.kind === "boat").length} />
              {boatGroups.map(([g, c]) => <NavBtn key={g} id={g} label={g} count={c} />)}
              <p className="mt-3 px-3 pb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">Katalogas</p>
              <NavBtn id="cats" label="Visas katalogas" count={products.filter((p) => p.kind === "cat").length} />
              {catGroups.map(([g, c]) => <NavBtn key={g} id={g} label={g} count={c} />)}
            </nav>
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          {/* Naujo produkto forma */}
          {showAdd && (
            <form onSubmit={addProduct} className="mb-5 rounded-xl border border-green-200 bg-green-50/50 p-4">
              <h2 className="text-base font-bold text-slate-900">Naujas produktas</h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="text-xs text-slate-500">Pavadinimas *</span>
                  <input value={newP.name} onChange={(e) => setNewP({ ...newP, name: e.target.value })} className={inputCls} required />
                </label>
                <label className="block">
                  <span className="text-xs text-slate-500">Kategorija *</span>
                  <select value={newP.category} onChange={(e) => setNewP({ ...newP, category: e.target.value })} className={inputCls} required>
                    <option value="">— pasirinkite —</option>
                    {categories.map((c) => <option key={c.slug} value={c.slug}>{c.title}</option>)}
                  </select>
                </label>
                <label className="block">
                  <span className="text-xs text-slate-500">Kaina (€)</span>
                  <input type="number" value={newP.price} onChange={(e) => setNewP({ ...newP, price: e.target.value })} className={inputCls} />
                </label>
                <label className="block">
                  <span className="text-xs text-slate-500">Nuolaidos kaina (€)</span>
                  <input type="number" value={newP.salePrice} onChange={(e) => setNewP({ ...newP, salePrice: e.target.value })} className={inputCls} />
                </label>
              </div>
              <label className="mt-3 block">
                <span className="text-xs text-slate-500">Aprašymas</span>
                <textarea value={newP.description} onChange={(e) => setNewP({ ...newP, description: e.target.value })} rows={2} className={inputCls} />
              </label>
              <label className="mt-3 block">
                <span className="text-xs text-slate-500">Nuotrauka</span>
                <div className="mt-1 flex items-center gap-3">
                  <input type="file" accept="image/*" onChange={async (e) => { const f = e.target.files?.[0]; if (f) { const p = await uploadFile(f); if (p) setNewP((s) => ({ ...s, image: p })); } }} className="text-xs text-slate-600 file:mr-2 file:rounded file:border-0 file:bg-slate-100 file:px-2 file:py-1 file:text-xs" />
                  {newP.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={newP.image} alt="" className="h-12 w-16 rounded object-cover" />
                  )}
                </div>
              </label>
              <div className="mt-3 flex items-center gap-3">
                <button type="submit" disabled={adding} className="rounded-lg bg-green-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50">
                  {adding ? "Pridedama…" : "Pridėti produktą"}
                </button>
                <button type="button" onClick={() => { setShowAdd(false); setNewP(blankNew); }} className="text-sm text-slate-500 underline">Atšaukti</button>
              </div>
            </form>
          )}

          <p className="mb-3 text-xs text-slate-400">Rodoma {filtered.length} prekių. Išsaugojus pakeitimai svetainėje įsigalioja iškart.</p>

          <div className="space-y-3">
            {filtered.slice(0, 120).map((p) => {
              const e = editFor(p);
              const effectiveImg = e.image || p.image;
              const reg = Number(e.price || p.price || 0);
              const sale = Number(e.salePrice || 0);
              const pct = pctOf(reg, sale);
              return (
                <div key={p.key} className={`rounded-xl border bg-white p-4 shadow-sm ${p.hidden ? "border-slate-300 opacity-70" : "border-slate-200"}`}>
                  <div className="flex flex-wrap items-start gap-4">
                    <div className="h-20 w-24 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                      {effectiveImg ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={effectiveImg} alt={p.name} className="h-full w-full object-cover" />
                      ) : null}
                    </div>
                    <div className="min-w-[200px] flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium uppercase text-slate-500">
                          {p.kind === "boat" ? "Laivas" : p.kind === "custom" ? "Naujas" : "Katalogas"}
                        </span>
                        <span className="text-xs text-slate-400">{p.group}</span>
                        {p.override && p.kind !== "custom" && <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700">Pakeista</span>}
                        {p.hidden && <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">Paslėpta</span>}
                      </div>
                      <div className="mt-0.5 flex items-center gap-2">
                        <h2 className="font-semibold text-slate-900">{p.name}</h2>
                        <a
                          href={liveUrl(p)}
                          target="_blank"
                          rel="noopener"
                          className="text-xs font-medium text-[var(--color-brand)] hover:underline"
                        >
                          peržiūrėti ↗
                        </a>
                      </div>

                      <div className="mt-3 grid gap-3 sm:grid-cols-3">
                        <label className="block">
                          <span className="text-xs text-slate-500">Kaina (€) · dabar {eur(p.price)}</span>
                          <input type="number" value={e.price} onChange={(ev) => setField(p.key, "price", ev.target.value, p)} placeholder={p.price != null ? String(p.price) : "—"} className={inputCls} />
                        </label>
                        <label className="block">
                          <span className="text-xs text-slate-500">Nuolaidos kaina (€)</span>
                          <input type="number" value={e.salePrice} onChange={(ev) => setField(p.key, "salePrice", ev.target.value, p)} placeholder="—" className={inputCls} />
                        </label>
                        <div className="flex flex-col justify-end">
                          <span className="text-xs text-slate-500">Nuolaida</span>
                          <div className="mt-1 flex h-[38px] items-center">
                            {pct !== null ? <span className="rounded-md bg-red-600 px-2 py-1 text-sm font-bold text-white">−{pct}%</span> : <span className="text-sm text-slate-400">—</span>}
                          </div>
                        </div>
                      </div>

                      <label className="mt-3 block">
                        <span className="text-xs text-slate-500">Pridėti nuotrauką (perdengia pagrindinę)</span>
                        <div className="mt-1 flex items-center gap-2">
                          <input type="file" accept="image/*" onChange={async (ev) => { const f = ev.target.files?.[0]; if (f) { const path = await uploadFile(f); if (path) setField(p.key, "image", path, p); } }} className="text-xs text-slate-600 file:mr-2 file:rounded file:border-0 file:bg-slate-100 file:px-2 file:py-1 file:text-xs" />
                          {e.image && <button type="button" onClick={() => setField(p.key, "image", "", p)} className="text-xs text-slate-400 underline">pašalinti</button>}
                        </div>
                      </label>

                      {/* Esamos galerijos nuotraukos su X (pašalinti / grąžinti) */}
                      {p.images.length > 0 && (
                        <div className="mt-3">
                          <p className="text-xs text-slate-500">
                            Nuotraukos svetainėje ({p.images.length})
                          </p>
                          <div className="mt-1.5 flex flex-wrap gap-2">
                            {p.images.map((src) => {
                              const removed = (p.override?.removedImages ?? []).includes(src);
                              return (
                                <div key={src} className="relative h-14 w-20 overflow-hidden rounded-md ring-1 ring-slate-200">
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img src={src} alt="" className={`h-full w-full object-cover ${removed ? "opacity-30" : ""}`} />
                                  {removed ? (
                                    <button
                                      type="button"
                                      onClick={() => removeImg(p, src, false)}
                                      disabled={savingKey === p.key}
                                      title="Grąžinti"
                                      className="absolute inset-0 grid place-items-center bg-black/30 text-[10px] font-semibold text-white"
                                    >
                                      ↺
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => removeImg(p, src, true)}
                                      disabled={savingKey === p.key}
                                      title="Pašalinti iš svetainės"
                                      className="absolute right-0.5 top-0.5 grid h-5 w-5 place-items-center rounded-full bg-red-600 text-xs font-bold text-white hover:bg-red-700"
                                    >
                                      ✕
                                    </button>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {p.currentDescription && (
                        <div className="mt-3 rounded-lg bg-slate-50 p-2.5">
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Esamas aprašymas</p>
                          <p className="mt-0.5 text-xs leading-relaxed text-slate-500">{p.currentDescription}</p>
                        </div>
                      )}

                      <label className="mt-3 block">
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-slate-500">{p.currentDescription ? "Naujas aprašymas (tuščia — liks esamas)" : "Aprašymas"}</span>
                          <button
                            type="button"
                            onClick={() => aiDescribe(p)}
                            disabled={aiKey === p.key}
                            className="rounded-md bg-violet-600 px-2 py-0.5 text-xs font-semibold text-white hover:bg-violet-700 disabled:opacity-50"
                          >
                            {aiKey === p.key ? "Generuojama…" : "✨ AI aprašymas"}
                          </button>
                        </div>
                        <textarea value={e.description} onChange={(ev) => setField(p.key, "description", ev.target.value, p)} rows={2} className={inputCls} />
                      </label>

                      <div className="mt-3 flex flex-wrap items-center gap-3">
                        <button onClick={() => save(p)} disabled={savingKey === p.key} className="rounded-lg bg-blue-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50">
                          {savingKey === p.key ? "Saugoma…" : "Išsaugoti"}
                        </button>
                        <button onClick={() => toggleHidden(p)} disabled={savingKey === p.key} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-50">
                          {p.hidden ? "Rodyti svetainėje" : "Paslėpti"}
                        </button>
                        {p.kind === "custom" && (
                          <button onClick={() => removeProduct(p)} disabled={savingKey === p.key} className="rounded-lg border border-red-300 px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50">
                            Pašalinti
                          </button>
                        )}
                        {p.override && p.kind !== "custom" && (
                          <button onClick={() => reset(p)} disabled={savingKey === p.key} className="text-sm text-slate-500 underline disabled:opacity-50">Atstatyti numatytą</button>
                        )}
                        {savedKey === p.key && <span className="text-sm font-medium text-green-600">Išsaugota ✓</span>}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
            {filtered.length > 120 && <p className="text-center text-xs text-slate-400">Rodoma pirmų 120. Patikslinkite paiešką arba pasirinkite kategoriją.</p>}
          </div>
        </main>
      </div>
      )}

      {/* Svetainės turinio nustatymai (Laivynas) */}
      {store === "laivynas" && view === "settings" && (
        <div className="mx-auto max-w-3xl px-5 py-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">Svetainės turinys</h2>
            <p className="mt-1 text-sm text-slate-500">
              Pakeitimai iškart atsispindi pagrindinėje svetainėje. Palikite tuščią — bus naudojamas numatytasis.
            </p>
            <div className="mt-5 space-y-4">
              {SETTINGS_FORM.map((f) => (
                <label key={f.k} className="block">
                  <span className="text-xs font-medium text-slate-600">{f.label}</span>
                  {f.area ? (
                    <textarea value={settings[f.k] ?? ""} onChange={(e) => setS(f.k, e.target.value)} rows={2} placeholder={f.ph} className={inputCls} />
                  ) : (
                    <input value={settings[f.k] ?? ""} onChange={(e) => setS(f.k, e.target.value)} placeholder={f.ph} className={inputCls} />
                  )}
                </label>
              ))}
            </div>
            <div className="mt-5 flex items-center gap-3">
              <button onClick={saveSettings} disabled={savingSettings} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50">
                {savingSettings ? "Saugoma…" : "Išsaugoti"}
              </button>
              {settingsSaved && <span className="text-sm font-medium text-green-600">Išsaugota ✓</span>}
            </div>
          </div>

          {/* Kategorijų valdymas */}
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">Kategorijos</h2>
            <p className="mt-1 text-sm text-slate-500">
              Sukurkite naujas katalogo kategorijas. Tada prie naujų produktų galėsite priskirti šią kategoriją — ji atsiras svetainėje.
            </p>
            {customCats.length > 0 && (
              <ul className="mt-4 divide-y divide-slate-100 rounded-xl border border-slate-200">
                {customCats.map((c) => (
                  <li key={c.slug} className="flex items-center justify-between px-4 py-2 text-sm">
                    <span className="text-slate-800">{c.titleLt}<span className="ml-2 text-xs text-slate-400">/{c.slug}</span></span>
                    <button onClick={() => delCat(c.slug)} className="text-xs font-medium text-red-600 hover:underline">Pašalinti</button>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs font-medium text-slate-600">Pavadinimas (LT) *</span>
                <input value={newCat.titleLt} onChange={(e) => setNewCat((p) => ({ ...p, titleLt: e.target.value }))} placeholder="pvz. Vandens motociklai" className={inputCls} />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-slate-600">Pavadinimas (EN)</span>
                <input value={newCat.titleEn} onChange={(e) => setNewCat((p) => ({ ...p, titleEn: e.target.value }))} placeholder="e.g. Jet skis" className={inputCls} />
              </label>
              <label className="block sm:col-span-2">
                <span className="text-xs font-medium text-slate-600">Įžanga (LT)</span>
                <input value={newCat.introLt} onChange={(e) => setNewCat((p) => ({ ...p, introLt: e.target.value }))} className={inputCls} />
              </label>
            </div>
            <button onClick={addCat} disabled={!newCat.titleLt} className="mt-4 rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50">
              + Pridėti kategoriją
            </button>
          </div>

          {/* Pagrindinio puslapio fonai (hero) */}
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">Pagrindinio puslapio fonai</h2>
            <p className="mt-1 text-sm text-slate-500">
              Viršelio slankiklio nuotraukos (arba .mp4). Tuščias sąrašas — naudojami numatytieji laivynas.lt vaizdai.
            </p>
            {cfg.heroSlides.length > 0 && (
              <ul className="mt-4 space-y-2">
                {cfg.heroSlides.map((s, i) => (
                  <li key={i} className="flex items-center gap-2 rounded-lg border border-slate-200 p-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {/\.mp4($|\?)/i.test(s) ? (
                      <span className="grid h-12 w-16 shrink-0 place-items-center rounded bg-slate-100 text-xs text-slate-500">video</span>
                    ) : (
                      <img src={s} alt="" className="h-12 w-16 shrink-0 rounded object-cover" />
                    )}
                    <span className="min-w-0 flex-1 truncate text-xs text-slate-500">{s}</span>
                    <button onClick={() => moveHero(i, -1)} className="rounded border border-slate-300 px-1.5 text-sm">↑</button>
                    <button onClick={() => moveHero(i, 1)} className="rounded border border-slate-300 px-1.5 text-sm">↓</button>
                    <button onClick={() => removeHero(i)} className="rounded border border-red-300 px-2 text-sm text-red-600">✕</button>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <input value={newHero} onChange={(e) => setNewHero(e.target.value)} placeholder="Nuotraukos URL…" className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-600" />
              <button onClick={() => addHero(newHero)} className="rounded-lg bg-slate-800 px-3 py-2 text-sm font-semibold text-white hover:bg-slate-900">Pridėti URL</button>
              <label className="cursor-pointer rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50">
                Įkelti failą
                <input type="file" accept="image/*" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; if (f) { const p = await uploadFile(f); if (p) addHero(p); } }} />
              </label>
            </div>
          </div>

          {/* Kategorijų pavadinimai ir matomumas */}
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">Kategorijų pavadinimai ir matomumas</h2>
            <p className="mt-1 text-sm text-slate-500">Perrašykite pavadinimą (tuščia — numatytasis) arba paslėpkite kategoriją iš svetainės.</p>
            <ul className="mt-4 divide-y divide-slate-100 rounded-xl border border-slate-200">
              {cfgCats.map((c) => (
                <li key={c.slug} className="flex flex-wrap items-center gap-3 px-4 py-2">
                  <input
                    value={cfg.categoryTitlesLt[c.slug] ?? ""}
                    onChange={(e) => setCatTitle(c.slug, e.target.value)}
                    placeholder={c.title}
                    className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm outline-none focus:border-blue-600"
                  />
                  <span className="text-xs text-slate-400">/{c.slug}</span>
                  <label className="flex items-center gap-1.5 text-sm text-slate-600">
                    <input type="checkbox" checked={cfg.hiddenCategories.includes(c.slug)} onChange={() => toggleHiddenCat(c.slug)} />
                    Paslėpti
                  </label>
                </li>
              ))}
            </ul>
          </div>

          {/* Gamintojų matomumas */}
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">Gamintojų puslapiai</h2>
            <p className="mt-1 text-sm text-slate-500">Pažymėkite, kad išjungtumėte gamintojo puslapį (taps nepasiekiamas ir nerodomas).</p>
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {cfgMfrs.map((m) => (
                <label key={m.slug} className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-1.5 text-sm">
                  <input type="checkbox" checked={cfg.hiddenManufacturers.includes(m.slug)} onChange={() => toggleHiddenMfr(m.slug)} />
                  <span className={cfg.hiddenManufacturers.includes(m.slug) ? "text-slate-400 line-through" : "text-slate-700"}>{m.name}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Bendras konfigūracijos išsaugojimas */}
          <div className="sticky bottom-4 mt-6 flex items-center gap-3 rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-lg backdrop-blur">
            <button onClick={saveConfig} disabled={cfgSaving} className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50">
              {cfgSaving ? "Saugoma…" : "Išsaugoti fonus / kategorijas / gamintojus"}
            </button>
            {cfgSaved && <span className="text-sm font-medium text-green-600">Išsaugota ✓</span>}
          </div>
        </div>
      )}

      {/* Osculati e-shop — būsima integracija */}
      {store === "osculati" && (
        <div className="mx-auto max-w-3xl px-5 py-16 text-center">
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10">
            <div className="text-4xl">🛒</div>
            <h2 className="mt-3 text-xl font-bold text-slate-900">Osculati echolotų / aksesuarų e-shop</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
              Atskira parduotuvė su pilna e-komercijos integracija (krepšelis, atsiskaitymai, atsargos)
              bus valdoma čia pat. Galėsite perjungti tarp Laivynas svetainės ir Osculati e-shop
              nepaliekant admin puslapio.
            </p>
            <span className="mt-4 inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
              Ruošiama — netrukus
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
