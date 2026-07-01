import { cloneElement, useState } from "react";
import {
  validateLeadForm,
  type LeadFormErrors,
  type LeadFormValues,
} from "../lib/validation";
import { buildLeadMessage, buildWhatsAppLink } from "../lib/whatsapp";

const PRODUCTS = [
  "MOVON DuoMate+ 10.7 (M Series) - Hyper Boost Washer Dryer",
  "MOVON ChillMate+ 601L (M Series) - Smart Space Refrigerator",
  "MOVON SnowMate (V Series) 1.0 HP / 1.5 HP - Smart Air Conditioner",
  "MOVON WashMate 9kg (M Series) - Fully Automatic Front Loading Washing Machine",
  "MOVON DuoMate 10.6 (V Series) - Ultra-Slim Smart Washer Dryer",
  "MOVON CoolMate 418L (M Series) - Multi Door Refrigerator",
  "MOVON ChillMate 508L (V Series) - Smart AI Refrigerator",
  "MOVON LockMate - Smart Lock",
  "MOVON StrollMate - stroller",
  "MOVON FoldMate - stroller",
  "MOVON Expert Service Voucher (Baby Gear Cleaning service/Baby Mattress cleaning)",
];

const EMPTY_FORM: LeadFormValues = {
  fullName: "",
  phone: "",
  email: "",
  address: "",
  product: "",
  emergencyName: "",
  emergencyPhone: "",
  relationship: "",
};

export function LeadForm({ whatsappNumber }: { whatsappNumber: string }) {
  const [values, setValues] = useState<LeadFormValues>(EMPTY_FORM);
  const [errors, setErrors] = useState<LeadFormErrors>({});

  function update<K extends keyof LeadFormValues>(key: K, value: string) {
    setValues((v) => ({ ...v, [key]: value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const nextErrors = validateLeadForm(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const message = buildLeadMessage(values);
    const link = buildWhatsAppLink(whatsappNumber, message);
    window.open(link, "_blank");
  }

  return (
    <section id="lead-form" className="bg-blue-500 px-6 py-16">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 lg:grid-cols-2">
        <div className="text-center text-white lg:text-left">
          <h2 className="text-4xl font-extrabold">Berminat Untuk MOVON?</h2>
          <p className="mt-3 text-2xl font-bold">Just fill the form!</p>
        </div>
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-5 rounded-2xl bg-movon-navy p-8 shadow-xl"
        >
          <Field label="Nama Penuh" required error={errors.fullName}>
            <input
              id="fullName"
              value={values.fullName}
              onChange={(e) => update("fullName", e.target.value)}
              className="w-full rounded-lg bg-gray-800 px-4 py-3 text-white"
            />
          </Field>

          <Field label="Nombor Telefon (60XXXXXXXXX)" required error={errors.phone}>
            <input
              id="phone"
              placeholder="60123456789"
              value={values.phone}
              onChange={(e) => update("phone", e.target.value)}
              className="w-full rounded-lg bg-gray-800 px-4 py-3 text-white placeholder-gray-500"
            />
          </Field>

          <Field label="Email" required error={errors.email}>
            <input
              id="email"
              type="email"
              value={values.email}
              onChange={(e) => update("email", e.target.value)}
              className="w-full rounded-lg bg-gray-800 px-4 py-3 text-white"
            />
          </Field>

          <Field label="Alamat Pemasangan" required error={errors.address}>
            <textarea
              id="address"
              value={values.address}
              onChange={(e) => update("address", e.target.value)}
              className="w-full rounded-lg bg-gray-800 px-4 py-3 text-white"
            />
          </Field>

          <Field label="I'm interested in..." required error={errors.product}>
            <select
              id="product"
              value={values.product}
              onChange={(e) => update("product", e.target.value)}
              className="w-full rounded-lg bg-gray-800 px-4 py-3 text-white"
            >
              <option value="">Select one...</option>
              {PRODUCTS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Emergency Contact Name" required error={errors.emergencyName}>
            <input
              id="emergencyName"
              value={values.emergencyName}
              onChange={(e) => update("emergencyName", e.target.value)}
              className="w-full rounded-lg bg-gray-800 px-4 py-3 text-white"
            />
          </Field>

          <Field label="Emergency Contact Phone" required error={errors.emergencyPhone}>
            <input
              id="emergencyPhone"
              placeholder="60123456789"
              value={values.emergencyPhone}
              onChange={(e) => update("emergencyPhone", e.target.value)}
              className="w-full rounded-lg bg-gray-800 px-4 py-3 text-white placeholder-gray-500"
            />
          </Field>

          <Field label="Relationship" required error={errors.relationship}>
            <input
              id="relationship"
              value={values.relationship}
              onChange={(e) => update("relationship", e.target.value)}
              className="w-full rounded-lg bg-gray-800 px-4 py-3 text-white"
            />
          </Field>

          <button
            type="submit"
            className="w-full rounded-full bg-cyan-400 py-3 font-semibold text-movon-navy"
          >
            Hantar Permohonan
          </button>
        </form>
      </div>
    </section>
  );
}

function Field({
  label,
  required,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactElement<
    { id: string } & React.AriaAttributes
  >;
}) {
  const id = children.props.id;
  const errorId = `${id}-error`;
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-white">
        {label} {required && <span className="text-red-400">*</span>}
      </label>
      {cloneElement(children, {
        "aria-invalid": error ? true : undefined,
        "aria-describedby": error ? errorId : undefined,
      })}
      {error && (
        <p id={errorId} role="alert" className="mt-1 text-sm text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
