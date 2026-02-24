function PlaceholderPage({ title, description }) {
  return (
    <section className="rounded-xl border border-indigo-100 bg-white p-8 shadow-sm">
      <h2 className="mb-3 text-3xl font-semibold text-slate-900">{title}</h2>
      <p className="text-slate-600">{description}</p>
    </section>
  );
}

export default PlaceholderPage;
