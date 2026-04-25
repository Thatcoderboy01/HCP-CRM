import { useMemo, useState } from "react";

import { useAppDispatch, useAppSelector } from "../app/hooks";
import { createInteraction } from "../features/interactions/interactionSlice";
import LoadingSpinner from "./LoadingSpinner";

const requiredFields = [
  "hcp_name",
  "interaction_type",
  "date_time",
  "notes",
  "outcomes",
  "follow_up"
];

export default function InteractionForm({ formData, setFormData }) {
  const dispatch = useAppDispatch();
  const { status, error } = useAppSelector((state) => state.interactions);
  const [touched, setTouched] = useState({});
  const safeForm = formData || {};

  const errors = useMemo(() => {
    const current = {};
    requiredFields.forEach((field) => {
      if (!safeForm[field]) {
        current[field] = "Required";
      }
    });
    return current;
  }, [safeForm]);

  const handleChange = (key, value) => {
    setFormData((prev) => ({
      ...prev,
      [key]: value
    }));
    setTouched((prev) => ({ ...prev, [key]: true }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (Object.keys(errors).length > 0) {
      setTouched(
        requiredFields.reduce((acc, field) => {
          acc[field] = true;
          return acc;
        }, {})
      );
      return;
    }
    await dispatch(createInteraction(safeForm));
  };

  return (
    <form className="form" onSubmit={handleSubmit}>
      <div className="form-header">
        <h2>Structured Interaction</h2>
        <p>Capture precise engagement details for the CRM record.</p>
      </div>

      <div className="form-grid">
        <label>
          HCP Name
          <input
            type="text"
            value={safeForm.hcp_name ?? ""}
            onChange={(event) => handleChange("hcp_name", event.target.value)}
            placeholder="Search or enter name"
          />
          {touched.hcp_name && errors.hcp_name && (
            <span className="field-error">{errors.hcp_name}</span>
          )}
        </label>

        <label>
          Interaction Type
          <select
            value={safeForm.interaction_type ?? ""}
            onChange={(event) => handleChange("interaction_type", event.target.value)}
          >
            <option value="Meeting">Meeting</option>
            <option value="Call">Call</option>
            <option value="Email">Email</option>
          </select>
        </label>

        <label>
          Date &amp; Time
          <input
            type="datetime-local"
            value={safeForm.date_time ?? ""}
            onChange={(event) => handleChange("date_time", event.target.value)}
          />
          {touched.date_time && errors.date_time && (
            <span className="field-error">{errors.date_time}</span>
          )}
        </label>

        <label>
          Topics Discussed
          <input
            type="text"
            value={safeForm.topics_discussed ?? ""}
            onChange={(event) => handleChange("topics_discussed", event.target.value)}
            placeholder="Comma-separated topics"
          />
        </label>

        <label className="span-2">
          Interaction Notes
          <textarea
            rows={4}
            value={safeForm.notes ?? ""}
            onChange={(event) => handleChange("notes", event.target.value)}
            placeholder="Summary of the conversation"
          />
          {touched.notes && errors.notes && (
            <span className="field-error">{errors.notes}</span>
          )}
        </label>

        <label>
          Materials Shared
          <input
            type="text"
            value={safeForm.materials_shared ?? ""}
            onChange={(event) => handleChange("materials_shared", event.target.value)}
            placeholder="Brochures, decks, etc."
          />
        </label>

        <label>
          Samples Distributed
          <input
            type="text"
            value={safeForm.samples_distributed ?? ""}
            onChange={(event) => handleChange("samples_distributed", event.target.value)}
            placeholder="Product samples"
          />
        </label>

        <label>
          HCP Sentiment
          <select
            value={safeForm.sentiment ?? ""}
            onChange={(event) => handleChange("sentiment", event.target.value)}
          >
            <option value="" disabled>
              Select sentiment
            </option>
            <option value="Positive">Positive</option>
            <option value="Neutral">Neutral</option>
            <option value="Negative">Negative</option>
          </select>
        </label>

        <label>
          Outcomes
          <input
            type="text"
            value={safeForm.outcomes ?? ""}
            onChange={(event) => handleChange("outcomes", event.target.value)}
            placeholder="Key outcomes"
          />
          {touched.outcomes && errors.outcomes && (
            <span className="field-error">{errors.outcomes}</span>
          )}
        </label>

        <label className="span-2">
          Follow-up Actions
          <textarea
            rows={3}
            value={safeForm.follow_up ?? ""}
            onChange={(event) => handleChange("follow_up", event.target.value)}
            placeholder="Follow-up tasks and commitments"
          />
          {touched.follow_up && errors.follow_up && (
            <span className="field-error">{errors.follow_up}</span>
          )}
        </label>
      </div>

      {error && <div className="banner error">{error}</div>}

      <button className="primary" type="submit" disabled={status === "loading"}>
        {status === "loading" ? <LoadingSpinner /> : "Save Interaction"}
      </button>
    </form>
  );
}
