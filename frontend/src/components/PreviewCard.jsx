export default function PreviewCard({ preview, loading, onLog, disabled, sentiment }) {
  const extracted = preview.extracted || {};
  const badgeSentiment = sentiment || preview.sentiment || "";
  const badgeLabel = badgeSentiment || "Unknown";
  const badgeClass = badgeSentiment ? badgeSentiment.toLowerCase() : "neutral";
  const topics = extracted?.topics_discussed?.length
    ? extracted.topics_discussed.join(", ")
    : "-";
  const dateLabel = extracted?.date_time
    ? new Date(extracted.date_time).toLocaleString()
    : "-";
  return (
    <div className="preview">
      <div className="preview-header">
        <div>
          <h3>AI Preview</h3>
          <p>Verify details before logging.</p>
        </div>
        <span className={`badge ${badgeClass}`}>
          {badgeLabel}
        </span>
      </div>

      <div className="preview-grid">
        <div>
          <span className="label">HCP</span>
          <strong>{extracted.hcp_name}</strong>
        </div>
        <div>
          <span className="label">Type</span>
          <strong>{extracted.interaction_type}</strong>
        </div>
        <div>
          <span className="label">Date</span>
          <strong>{dateLabel}</strong>
        </div>
        <div>
          <span className="label">Topics</span>
          <strong>{topics}</strong>
        </div>
      </div>

      <div className="preview-section">
        <span className="label">Summary</span>
        <p>{preview.summary}</p>
      </div>

      <div className="preview-section">
        <span className="label">Follow-up</span>
        <p>{preview.follow_up}</p>
      </div>

      <button
        className="primary"
        type="button"
        disabled={loading || disabled}
        onClick={onLog}
      >
        {loading ? "Logging..." : "Log Interaction"}
      </button>
    </div>
  );
}
