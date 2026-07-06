// src/App.jsx
import { useState, useEffect } from "react";

import CustomerCard from "./components/CustomerCard";

import SearchBar from "./components/SearchBar";
import SortBar from "./components/SortBar";
import StatusFilter from "./components/StatusFilter";
import TagFilter from "./components/TagFilter";

import CustomerDetail from "./components/CustomerDetail";

import Spinner from "./components/Spinner";

import "./App.css";

export const API_BASE = "http://localhost:3001";

function App() {
  const ALL_TAGS = ["VIP", "Lead", "Referral"];

  const [customers, setCustomers] = useState([]);
  const [selectedId, setSelectedId] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);

  const [sortField, setSortField] = useState("");
  const [sortDirection, setSortDirection] = useState("asc"); // "asc" or "desc"

  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedTags, setSelectedTags] = useState([]);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const [deletingId, setDeletingId] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    tags: [],
  });

  const handleFilterTagToggle = (tag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  };

  const handleAddCustomer = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const newCustomer = {
      firstName: form.firstName,
      lastName: form.lastName,
      email: form.email,
      phone: "",
      status: form.status,
      tags: form.tags,
      company: "",
      notes: "",
      createdAt: new Date().toISOString().slice(0, 10),
    };

    try {
      const response = await fetch(`${API_BASE}/customers`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newCustomer),
      });

      if (!response.ok) {
        throw new Error(`Failed to add customer: ${response.status}`);
      }

      const created = await response.json();

      setCustomers([...customers, created]);
      setForm({
        firstName: "",
        lastName: "",
        email: "",
        tags: [],
        status: "active",
      });
      setShowForm(false);
    } catch (err) {
      alert(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleDeleteCustomer = async (customerId) => {
    setDeletingId(customerId);

    try {
      const response = await fetch(`${API_BASE}/customers/${customerId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error(`Failed to delete customer: ${response.status}`);
      }

      setCustomers(customers.filter((c) => c.id !== customerId));

      if (selectedId === customerId) {
        setSelectedId(null);
      }
    } catch (err) {
      alert(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  const handleTagToggle = (tag) => {
    setForm((prev) => ({
      ...prev,
      tags: prev.tags.includes(tag)
        ? prev.tags.filter((t) => t !== tag)
        : [...prev.tags, tag],
    }));
  };

  const handleUpdateCustomer = async (customerId, updates) => {
    try {
      const response = await fetch(`${API_BASE}/customers/${customerId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });

      if (!response.ok) {
        throw new Error(`Failed to update customer: ${response.status}`);
      }

      const updated = await response.json();
      setCustomers((prev) =>
        prev.map((c) => (c.id === customerId ? updated : c)),
      );
    } catch (err) {
      alert(err.message);
    }
  };

  const filteredCustomers = customers.filter((customer) => {
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch =
      customer.firstName.toLowerCase().includes(searchLower) ||
      customer.lastName.toLowerCase().includes(searchLower) ||
      customer.email.toLowerCase().includes(searchLower);

    const matchesStatus =
      statusFilter === "all" || customer.status === statusFilter;

    const matchesTags =
      selectedTags.length === 0 ||
      selectedTags.every((tag) => customer.tags && customer.tags.includes(tag));

    return matchesSearch && matchesStatus && matchesTags;
  });

  const sortedCustomers = [...filteredCustomers].sort((a, b) => {
    if (!sortField) return 0; // Don't sort if no field is selected

    const comparison = a[sortField].localeCompare(b[sortField]);

    // If direction is descending, invert the sort order
    return sortDirection === "asc" ? comparison : -comparison;
  });

  // Helper function to introduction delays to test for loading states
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  useEffect(() => {
    const controller = new AbortController();
    const signal = controller.signal;

    const loadCustomers = async () => {
      setLoading(true);
      try {
        // Pass the signal to the fetch request
        const response = await fetch(`${API_BASE}/customers`, { signal });

        if (!response.ok) {
          throw new Error(`Server error: ${response.status}`);
        }

        const data = await response.json();
        setCustomers(data);
      } catch (err) {
        // Ignore errors caused by explicit cancellations
        if (err.name !== "AbortError") {
          setError(err.message);
        }
      } finally {
        // Only toggle loading if the request wasn't aborted
        if (!signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadCustomers();

    // Cleanup function runs when the component unmounts
    return () => {
      controller.abort();
    };
  }, []);

  if (loading) return <Spinner />;

  if (error) return <p className="status-message error">Error: {error}</p>;

  // src/App.jsx (updated return)
  return (
    <div className="simple-crm">
      <h1>Simple CRM</h1>

      <button
        type="button"
        onClick={() => setShowForm(!showForm)}
        className="submit-button"
        style={{ marginBottom: "24px", display: "block" }}
      >
        {showForm ? "Cancel" : "Add Customer"}
      </button>

      {showForm && (
        <form onSubmit={handleAddCustomer} className="add-customer-form">
          <h3>Add New Customer</h3>

          <div className="form-field">
            <label htmlFor="firstName">First name</label>
            <input
              id="firstName"
              name="firstName"
              type="text"
              placeholder="e.g. Sarah"
              value={form.firstName}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="lastName">Last name</label>
            <input
              id="lastName"
              name="lastName"
              type="text"
              placeholder="e.g. Chen"
              value={form.lastName}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="e.g. sarah.chen@email.com"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="status">Status</label>
            <select
              id="status"
              name="status"
              value={form.status}
              onChange={handleChange}
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          <div className="form-field">
            <label>Tags</label>
            <div className="tag-options">
              {ALL_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => handleTagToggle(tag)}
                  className={`tag-toggle${form.tags.includes(tag) ? " tag-toggle-active" : ""}`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="submit-button"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Adding" : "Add Customer"}
          </button>
        </form>
      )}

      <div className="crm-layout">
        <div className="customer-panel">
          <SearchBar searchTerm={searchTerm} onSearch={setSearchTerm} />

          {/* Sorting Row */}
          <SortBar
            sortField={sortField}
            sortDirection={sortDirection}
            onSortFieldChange={setSortField}
            onSortDirectionChange={setSortDirection}
          />

          {/* Status Filter Row */}
          <StatusFilter
            currentStatus={statusFilter}
            onStatusChange={setStatusFilter}
          />

          {/* Tag Filter Row */}
          <TagFilter
            availableTags={ALL_TAGS}
            selectedTags={selectedTags}
            onTagToggle={handleFilterTagToggle}
            onClearTags={() => setSelectedTags([])}
          />

          <div className="customer-list">
            <h2>
              Customers{" "}
              <span
                className="tag"
                style={{
                  fontSize: "14px",
                  verticalAlign: "middle",
                  marginLeft: "8px",
                  display: "inline-block",
                }}
              >
                {searchTerm || selectedTags.length > 0 || statusFilter !== "all"
                  ? `showing ${filteredCustomers.length} of ${customers.length}`
                  : `(${customers.length})`}
              </span>
              <span
                style={{
                  fontSize: "14px",
                  fontWeight: "normal",
                  marginLeft: "8px",
                }}
              >
                {searchTerm || selectedTags.length > 0 || statusFilter !== "all"
                  ? // When filtering: shows e.g., "active: 2 of 4 matching"
                    `active: ${filteredCustomers.filter((c) => c.status === "active").length} of ${customers.filter((c) => c.status === "active").length}`
                  : // When not filtering: shows e.g., "4 active"
                    `${customers.filter((c) => c.status === "active").length} active`}
              </span>
            </h2>

            {sortedCustomers.length === 0 ? (
              <p className="empty-state">
                {customers.length === 0
                  ? "No customers yet. Add one above!"
                  : statusFilter === "active"
                    ? "No active customers."
                    : statusFilter === "inactive"
                      ? "No inactive customers."
                      : "No customers match your search."}
              </p>
            ) : (
              <div className="customers">
                {sortedCustomers.map((customer) => (
                  <CustomerCard
                    key={customer.id}
                    customer={customer}
                    onDelete={handleDeleteCustomer}
                    onSelect={setSelectedId}
                    isSelected={selectedId === customer.id}
                    searchTerm={searchTerm}
                    deletingId={deletingId}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        <CustomerDetail
          selectedId={selectedId}
          onUpdate={handleUpdateCustomer}
        />
      </div>
    </div>
  );
}

export default App;
