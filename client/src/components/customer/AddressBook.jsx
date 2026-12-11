import { useState } from "react";
import { Pencil, Plus, Star, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/loaders";
import { useAuth } from "@/hooks/useAuth";
import { useUpdateProfileMutation } from "@/features/api/userApi";
import { notify } from "@/lib/notify";

const emptyAddress = { label: "Home", fullName: "", phone: "", line1: "", line2: "", city: "", state: "", postalCode: "", country: "Pakistan", isDefault: false };

const AddressBook = () => {
  const { user } = useAuth();
  const [updateProfile, { isLoading }] = useUpdateProfileMutation();
  const [editing, setEditing] = useState(null); // null = form closed
  const addresses = user.addresses || [];

  // the whole list is sent to the server every time
  const saveAddresses = async (list, message) => {
    try {
      await updateProfile({ addresses: list }).unwrap();
      notify.success(message);
      return true;
    } catch (error) {
      notify.error(error);
      return false;
    }
  };

  const handleChange = (event) => setEditing({ ...editing, [event.target.name]: event.target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();

    const isNew = !editing._id;
    let list = isNew ? [...addresses, { ...editing }] : addresses.map((a) => (a._id === editing._id ? { ...editing } : a));
    const editedIndex = isNew ? list.length - 1 : list.findIndex((a) => a._id === editing._id);

    // only one default address
    if (editing.isDefault || list.length === 1) {
      list = list.map((a, index) => ({ ...a, isDefault: index === editedIndex }));
    }

    if (await saveAddresses(list, "address saved")) {
      setEditing(null);
    }
  };

  const makeDefault = (id) =>
    saveAddresses(addresses.map((a) => ({ ...a, isDefault: a._id === id })), "default address updated");

  const handleDelete = (id) =>
    notify.confirm({
      title: "Delete this address?",
      onConfirm: () => saveAddresses(addresses.filter((a) => a._id !== id), "address deleted"),
    });

  return (
    <div>
      <div className="grid gap-4 md:grid-cols-2">
        {addresses.map((address) => (
          <div key={address._id} className="rounded-xl border border-border p-4 text-sm">
            <div className="mb-1 flex items-center justify-between">
              <b>
                {address.label || "Address"}{" "}
                {address.isDefault && <Badge className="ml-1">Default</Badge>}
              </b>
              <div className="flex gap-1">
                {!address.isDefault && (
                  <Button variant="ghost" size="icon-xs" onClick={() => makeDefault(address._id)} title="Make default"><Star /></Button>
                )}
                <Button variant="ghost" size="icon-xs" onClick={() => setEditing(address)} aria-label="Edit"><Pencil /></Button>
                <Button variant="destructive" size="icon-xs" onClick={() => handleDelete(address._id)} aria-label="Delete"><Trash2 /></Button>
              </div>
            </div>
            <p className="text-muted-foreground">
              {address.fullName} · {address.phone}<br />
              {address.line1}{address.line2 && `, ${address.line2}`}<br />
              {address.city}{address.state && `, ${address.state}`} {address.postalCode}, {address.country}
            </p>
          </div>
        ))}

        {addresses.length < 10 && !editing && (
          <button
            onClick={() => setEditing({ ...emptyAddress, fullName: user.fullName, phone: user.phone || "" })}
            className="flex min-h-28 items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border text-muted-foreground hover:border-primary hover:text-primary"
          >
            <Plus size={18} /> Add address
          </button>
        )}
      </div>

      {editing && (
        <form onSubmit={handleSubmit} className="mt-6 grid max-w-2xl gap-3 rounded-xl border border-border p-5 sm:grid-cols-2">
          <h3 className="font-bold sm:col-span-2">{editing._id ? "Edit address" : "New address"}</h3>
          <Input name="label" placeholder="Label (Home, Work...)" value={editing.label} onChange={handleChange} />
          <Input required name="fullName" placeholder="Full name *" value={editing.fullName} onChange={handleChange} />
          <Input required name="phone" placeholder="Phone *" value={editing.phone} onChange={handleChange} />
          <Input required name="line1" placeholder="Address line 1 *" value={editing.line1} onChange={handleChange} />
          <Input name="line2" placeholder="Address line 2" value={editing.line2} onChange={handleChange} />
          <Input required name="city" placeholder="City *" value={editing.city} onChange={handleChange} />
          <Input name="state" placeholder="State / Province" value={editing.state} onChange={handleChange} />
          <Input required name="postalCode" placeholder="Postal code *" value={editing.postalCode} onChange={handleChange} />
          <Input required name="country" placeholder="Country *" value={editing.country} onChange={handleChange} />
          <label className="flex items-center gap-2 text-sm sm:col-span-2">
            <Checkbox checked={!!editing.isDefault} onChange={(event) => setEditing({ ...editing, isDefault: event.target.checked })} />
            Make this my default address
          </label>
          <div className="flex gap-2 sm:col-span-2">
            <Button size="sm" disabled={isLoading}>{isLoading ? <Spinner /> : "Save address"}</Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => setEditing(null)}>Cancel</Button>
          </div>
        </form>
      )}
    </div>
  );
};

export default AddressBook;
