import { useState } from "react";
import useDbCollection from "../../hooks/useDbCollection";
import { getOffers, addOffer, updateOffer, deleteOffer } from "../../lib/db";
import SupabaseSetupNotice from "../../components/SupabaseSetupNotice";
import AdminModal from "../../components/admin/AdminModal";

const emptyForm = {
  name: "",
  tag: "",
  was: "",
  now: "",
  includes: "",
  image: "",
  imageAlt: "",
  featured: false,
  active: true,
  sortOrder: "",
};

const inputClass =
  "w-full border border-outline-variant rounded-lg px-3 py-2 bg-surface font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-colors";
const labelClass = "font-label-caps text-label-caps text-outline block mb-1";
const pillClass = (on, onClass) =>
  `px-3 py-1 rounded text-xs font-label-caps uppercase tracking-wide ${on ? onClass : "bg-surface-container-high text-on-surface-variant"}`;

// Admin -> Special Offers. Everything on the public /offers page comes from
// here: add, edit, reorder, highlight, hide or delete an offer.
export default function AdminOffers() {
  const [offers, { loading, error }] = useDbCollection(getOffers);
  const [editing, setEditing] = useState(null); // null = closed, {} = new, {...offer} = editing
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const openNew = () => {
    setForm({ ...emptyForm, sortOrder: String(offers.length + 1) });
    setFormError("");
    setEditing({});
  };

  const openEdit = (o) => {
    setForm({
      name: o.name || "",
      tag: o.tag || "",
      was: o.was ?? "",
      now: o.now ?? "",
      includes: (o.includes || []).join("\n"),
      image: o.image || "",
      imageAlt: o.imageAlt || "",
      featured: Boolean(o.featured),
      active: o.active !== false,
      sortOrder: o.sortOrder ?? "",
    });
    setFormError("");
    setEditing(o);
  };

  const closeModal = () => setEditing(null);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return setFormError("Give the offer a name.");
    if (form.now === "" || Number(form.now) < 0) return setFormError("Enter the offer price.");
    if (form.was !== "" && Number(form.was) <= Number(form.now)) {
      return setFormError("The original price should be higher than the offer price, or left empty.");
    }
    setSaving(true);
    setFormError("");
    const payload = {
      name: form.name.trim(),
      tag: form.tag.trim() || null,
      was: form.was === "" ? null : Number(form.was),
      now: Number(form.now),
      includes: form.includes
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
      image: form.image.trim() || null,
      imageAlt: form.imageAlt.trim() || form.name.trim(),
      featured: form.featured,
      active: form.active,
      sortOrder: Number(form.sortOrder) || 0,
    };
    try {
      if (editing?.id) await updateOffer(editing.id, payload);
      else await addOffer(payload);
      closeModal();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = (o) => {
    if (window.confirm(`Delete "${o.name}"? This can't be undone. To take it down for now, switch it to Hidden instead.`)) {
      deleteOffer(o.id).catch((err) => alert(err.message));
    }
  };

  return (
    <div className="space-y-6">
      <SupabaseSetupNotice />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display-lg text-headline-md text-primary mb-1">Special Offers</h1>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Everything on the Special Offers page. Hidden offers stay here but don't show on the website.
          </p>
        </div>
        <button
          onClick={openNew}
          className="bg-primary text-on-primary px-5 py-3 rounded font-label-caps text-label-caps uppercase tracking-widest hover:bg-primary-container transition-colors flex items-center gap-2"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          Add Offer
        </button>
      </div>

      {error && (
        <p className="text-error text-sm">
          Couldn't load offers: {error.message}. If this says the table doesn't exist, run supabase/schema.sql again.
        </p>
      )}

      {!loading && !error && offers.length === 0 ? (
        <p className="text-on-surface-variant font-body-md py-16 text-center">
          No offers yet. The Special Offers page shows a friendly "no offers right now" message until you add one.
        </p>
      ) : (
        <div className="bg-surface border border-outline-variant/30 rounded-xl overflow-x-auto">
          <table className="admin-table w-full text-sm">
            <thead>
              <tr className="text-left border-b border-outline-variant/30 font-label-caps text-label-caps text-outline uppercase">
                <th className="px-4 py-3">Offer</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Highlight</th>
                <th className="px-4 py-3">Visible</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {offers.map((o) => (
                <tr key={o.id} className="border-b border-outline-variant/20 last:border-0">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-14 h-12 rounded-lg overflow-hidden bg-surface-container-low flex-shrink-0">
                        {o.image ? (
                          <img src={o.image} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-outline">
                            <span className="material-symbols-outlined text-[20px]">sell</span>
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-primary font-medium">{o.name}</p>
                        <p className="text-xs text-on-surface-variant truncate max-w-xs">
                          {[o.tag, `${o.includes.length} item${o.includes.length === 1 ? "" : "s"} included`].filter(Boolean).join(" · ")}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td data-label="Price" className="px-4 py-3 whitespace-nowrap">
                    <span className="text-on-surface font-medium">AED {o.now}</span>
                    {o.was ? <span className="ml-2 text-outline line-through">AED {o.was}</span> : null}
                  </td>
                  <td data-label="Order" className="px-4 py-3 text-on-surface-variant">{o.sortOrder}</td>
                  <td data-label="Highlight" className="px-4 py-3">
                    <button
                      onClick={() => updateOffer(o.id, { featured: !o.featured }).catch((err) => alert(err.message))}
                      className={pillClass(o.featured, "bg-secondary-container text-on-secondary-container")}
                    >
                      {o.featured ? "Highlighted" : "Standard"}
                    </button>
                  </td>
                  <td data-label="Visible" className="px-4 py-3">
                    <button
                      onClick={() => updateOffer(o.id, { active: !o.active }).catch((err) => alert(err.message))}
                      className={pillClass(o.active, "bg-primary-fixed text-on-primary-fixed")}
                    >
                      {o.active ? "Visible" : "Hidden"}
                    </button>
                  </td>
                  <td data-label="Actions" className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openEdit(o)}
                        className="w-10 h-10 flex items-center justify-center rounded-full text-primary hover:bg-surface-container-low"
                        title="Edit"
                        aria-label={`Edit ${o.name}`}
                      >
                        <span className="material-symbols-outlined text-[20px]">edit</span>
                      </button>
                      <button
                        onClick={() => remove(o)}
                        className="w-10 h-10 flex items-center justify-center rounded-full text-outline hover:text-error hover:bg-error-container/40"
                        title="Delete"
                        aria-label={`Delete ${o.name}`}
                      >
                        <span className="material-symbols-outlined text-[20px]">delete</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing !== null && (
        <AdminModal title={editing.id ? `Edit ${editing.name}` : "Add Offer"} onClose={closeModal}>
          <form onSubmit={handleSave} className="space-y-5">
            <div>
              <label className={labelClass} htmlFor="offer-image">
                Photo (image link)
              </label>
              <div className="flex items-start gap-4">
                <div className="w-24 h-[72px] rounded-lg overflow-hidden bg-surface-container-low flex-shrink-0 border border-outline-variant/30">
                  {form.image ? (
                    <img src={form.image} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-outline">
                      <span className="material-symbols-outlined text-[24px]">image</span>
                    </div>
                  )}
                </div>
                <input
                  id="offer-image"
                  name="image"
                  value={form.image}
                  onChange={handleChange}
                  placeholder="https://images.unsplash.com/..."
                  className={`${inputClass} flex-1 min-w-0`}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass} htmlFor="offer-name">
                  Offer name
                </label>
                <input id="offer-name" name="name" value={form.name} onChange={handleChange} required className={inputClass} />
              </div>
              <div>
                <label className={labelClass} htmlFor="offer-tag">
                  Label on photo (optional)
                </label>
                <input
                  id="offer-tag"
                  name="tag"
                  value={form.tag}
                  onChange={handleChange}
                  placeholder="Limited Time"
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div>
                <label className={labelClass} htmlFor="offer-now">
                  Offer price (AED)
                </label>
                <input id="offer-now" name="now" type="number" min="0" inputMode="decimal" value={form.now} onChange={handleChange} required className={inputClass} />
              </div>
              <div>
                <label className={labelClass} htmlFor="offer-was">
                  Was (optional)
                </label>
                <input id="offer-was" name="was" type="number" min="0" inputMode="decimal" value={form.was} onChange={handleChange} className={inputClass} />
              </div>
              <div className="col-span-2 sm:col-span-1">
                <label className={labelClass} htmlFor="offer-order">
                  Position
                </label>
                <input
                  id="offer-order"
                  name="sortOrder"
                  type="number"
                  inputMode="numeric"
                  value={form.sortOrder}
                  onChange={handleChange}
                  className={inputClass}
                />
                <p className="text-xs text-on-surface-variant mt-1">1 shows first.</p>
              </div>
            </div>

            <div>
              <label className={labelClass} htmlFor="offer-includes">
                What's included (one per line)
              </label>
              <textarea
                id="offer-includes"
                name="includes"
                value={form.includes}
                onChange={handleChange}
                rows={4}
                placeholder={"Signature HydraFacial\nLED light therapy session"}
                className={`${inputClass} resize-y`}
              />
            </div>

            <div>
              <label className={labelClass} htmlFor="offer-alt">
                Photo description (for screen readers, optional)
              </label>
              <input id="offer-alt" name="imageAlt" value={form.imageAlt} onChange={handleChange} className={inputClass} />
            </div>

            <div className="flex flex-wrap gap-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="featured"
                  checked={form.featured}
                  onChange={handleChange}
                  className="w-5 h-5 rounded border-outline-variant text-primary focus:ring-primary/40"
                />
                <span className="font-body-md text-body-md text-on-surface">Highlight (gold border)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="active"
                  checked={form.active}
                  onChange={handleChange}
                  className="w-5 h-5 rounded border-outline-variant text-primary focus:ring-primary/40"
                />
                <span className="font-body-md text-body-md text-on-surface">Visible on the website</span>
              </label>
            </div>

            {formError && <p className="text-error text-sm">{formError}</p>}

            <div className="flex flex-col-reverse sm:flex-row gap-3 sm:justify-end pt-4 border-t border-outline-variant/30">
              <button type="button" onClick={closeModal} className="px-4 py-3 sm:py-2 font-label-caps text-label-caps text-on-surface-variant">
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="bg-secondary-container text-on-secondary-container px-6 py-3 sm:py-2 rounded font-label-caps text-label-caps uppercase tracking-widest disabled:opacity-50"
              >
                {saving ? "Saving…" : editing.id ? "Save Changes" : "Add Offer"}
              </button>
            </div>
          </form>
        </AdminModal>
      )}
    </div>
  );
}
