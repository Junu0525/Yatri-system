import { Search, Calendar, Users } from "lucide-react";

function SearchBox() {
  return (
    <div className="search-box">

      <div className="search-field">
        <Search size={20} />
        <div>
          <small>DESTINATION</small>
          <input
            type="text"
            placeholder="Temple, city or circuit"
          />
        </div>
      </div>

      <div className="search-field">
        <Calendar size={20} />
        <div>
          <small>DATES</small>
          <input
            type="text"
            placeholder="Add dates"
          />
        </div>
      </div>

      <div className="search-field">
        <Users size={20} />
        <div>
          <small>TRAVELERS</small>
          <input
            type="text"
            placeholder="2 adults"
          />
        </div>
      </div>

      <button className="primary-btn">
        Start Planning
      </button>

    </div>
  );
}

export default SearchBox;