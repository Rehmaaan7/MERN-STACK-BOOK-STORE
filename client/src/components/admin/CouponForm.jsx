import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/loaders";
import { Select } from "@/components/ui/select";
import { useAddCouponMutation } from "@/features/api/couponApi";
import { notify } from "@/lib/notify";

const emptyCoupon = { code: "", description: "", type: "percent", value: 10, minOrder: 0, maxDiscount: 0, usageLimit: 0, expiresAt: "" };

const CouponForm = ({ close }) => {
  const [form, setForm] = useState(emptyCoupon);
  const [addCoupon, { isLoading }] = useAddCouponMutation();

  const handleChange = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      const result = await addCoupon({
        ...form,
        value: Number(form.value),
        minOrder: Number(form.minOrder),
        maxDiscount: Number(form.maxDiscount),
        usageLimit: Number(form.usageLimit),
        expiresAt: form.expiresAt || undefined,
      }).unwrap();
      notify.success(result.message, result.coupon.code);
      close();
    } catch (error) {
      notify.error(error);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mb-6 grid gap-3 rounded-xl border border-border bg-background p-5 sm:grid-cols-4">
      <Field>
        <FieldLabel htmlFor="code">Code *</FieldLabel>
        <Input id="code" name="code" required value={form.code} onChange={(event) => setForm({ ...form, code: event.target.value.toUpperCase() })} />
      </Field>
      <Field>
        <FieldLabel htmlFor="type">Type</FieldLabel>
        <Select id="type" name="type" value={form.type} onChange={handleChange}>
          <option value="percent">Percent %</option>
          <option value="fixed">Fixed $</option>
        </Select>
      </Field>
      <Field>
        <FieldLabel htmlFor="value">Value *</FieldLabel>
        <Input id="value" name="value" type="number" min="0" step="0.01" required value={form.value} onChange={handleChange} />
      </Field>
      <Field>
        <FieldLabel htmlFor="description">Description</FieldLabel>
        <Input id="description" name="description" value={form.description} onChange={handleChange} />
      </Field>
      <Field>
        <FieldLabel htmlFor="minOrder">Min order ($)</FieldLabel>
        <Input id="minOrder" name="minOrder" type="number" min="0" value={form.minOrder} onChange={handleChange} />
      </Field>
      <Field>
        <FieldLabel htmlFor="maxDiscount">Max discount ($, 0 = none)</FieldLabel>
        <Input id="maxDiscount" name="maxDiscount" type="number" min="0" value={form.maxDiscount} onChange={handleChange} />
      </Field>
      <Field>
        <FieldLabel htmlFor="usageLimit">Usage limit (0 = no limit)</FieldLabel>
        <Input id="usageLimit" name="usageLimit" type="number" min="0" value={form.usageLimit} onChange={handleChange} />
      </Field>
      <Field>
        <FieldLabel htmlFor="expiresAt">Expires</FieldLabel>
        <Input id="expiresAt" name="expiresAt" type="date" value={form.expiresAt} onChange={handleChange} />
      </Field>
      <div className="flex gap-2 sm:col-span-4">
        <Button size="sm" disabled={isLoading}>{isLoading ? <Spinner /> : "Create coupon"}</Button>
        <Button type="button" variant="ghost" size="sm" onClick={close}>Cancel</Button>
      </div>
    </form>
  );
};

export default CouponForm;
