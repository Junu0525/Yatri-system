import { Link } from "react-router-dom";

function CircuitCard({ circuit }) {
  return (
    <Link
      to={`/circuit/${circuit.id}`}
      className="circuit-card"
    >

      <img src={circuit.image} alt={circuit.name} />

      <div className="circuit-overlay">

        <span>{circuit.duration}</span>

        <h3>{circuit.name}</h3>

        <p>{circuit.description}</p>

        <button>
          View itinerary →
        </button>

      </div>

    </Link>
  );
}

export default CircuitCard;