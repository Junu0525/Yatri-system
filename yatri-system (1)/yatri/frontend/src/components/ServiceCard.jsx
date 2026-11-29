function ServiceCard({ icon, title, description }) {
  return (
    <div className="service-card">

      <div className="service-icon">
        {icon}
      </div>

      <h3>{title}</h3>

      <p>{description}</p>

      <a href="#">
        Learn more →
      </a>

    </div>
  );
}

export default ServiceCard;