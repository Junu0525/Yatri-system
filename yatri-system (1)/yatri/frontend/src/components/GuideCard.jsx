function GuideCard({ guide }) {
  return (
    <div className="guide-card">

      <img src={guide.image} alt={guide.name} />

      <div>
        <span className="verified">
          ✓ Verified Guide
        </span>

        <h3>{guide.name}</h3>

        <p>{guide.role}</p>

        <div className="guide-info">
          <span>{guide.location}</span>
          <span>★ {guide.rating}</span>
        </div>

        <button className="outline-btn">
          Contact Guide
        </button>
      </div>

    </div>
  );
}

export default GuideCard;