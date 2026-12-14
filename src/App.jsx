import { useEffect, useMemo, useState } from "react";

import {
  FaSearch,
  FaGlobeAfrica,
  FaUsers,
  FaRulerCombined,
  FaLanguage,
  FaCoins,
  FaArrowRight,
  FaArrowLeft,
  FaMapMarkerAlt,
  FaCompass,
  FaGlobe,
  FaTimes,
  FaChevronDown,
  FaSun,
  FaMoon,
} from "react-icons/fa";

import "./App.css";

function App() {
  const [countries, setCountries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [region, setRegion] = useState("All");
  const [selectedCountry, setSelectedCountry] = useState(null);

  // DARK / LIGHT THEME
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("worldly-theme") || "light";
  });

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    localStorage.setItem("worldly-theme", nextTheme);
  };

  // FETCH COUNTRY DATA
  const fetchCountries = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        "https://countries.dev/countries?full=true"
      );

      if (!response.ok) {
        throw new Error(
          `Country service returned an error (${response.status}).`
        );
      }

      const data = await response.json();

      if (!Array.isArray(data)) {
        throw new Error("The country service returned unexpected data.");
      }

      const sortedCountries = data.sort((a, b) =>
        (a.name || "").localeCompare(b.name || "")
      );

      setCountries(sortedCountries);
    } catch (err) {
      console.error("Country API error:", err);

      setError(
        "We couldn't load the countries. Please check your internet connection and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCountries();
  }, []);

  // CONVERT API REGIONS INTO CONTINENTS
  const getContinent = (country) => {
    const countryRegion = country.region || "";
    const subregion = country.subregion || "";

    if (countryRegion === "Americas") {
      if (subregion.toLowerCase().includes("south")) {
        return "South America";
      }

      return "North America";
    }

    if (countryRegion === "Antarctic") {
      return "Antarctica";
    }

    return countryRegion || "Other";
  };

  // COUNTRY SEARCH AND FILTER
  const filteredCountries = useMemo(() => {
    return countries.filter((country) => {
      const countryName = country.name || "";

      const matchesSearch = countryName
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesRegion =
        region === "All" || getContinent(country) === region;

      return matchesSearch && matchesRegion;
    });
  }, [countries, search, region]);

  // TOTAL POPULATION
  const totalPopulation = countries.reduce(
    (total, country) =>
      total + (Number(country.population) || 0),
    0
  );

  // CONTINENTS
  const regions = [
    "All",
    "Africa",
    "Asia",
    "Europe",
    "North America",
    "South America",
    "Oceania",
    "Antarctica",
  ];

  // FORMAT NUMBERS
  const formatNumber = (number) => {
    if (number === undefined || number === null) {
      return "Not available";
    }

    return new Intl.NumberFormat("en-US").format(number);
  };

  // CAPITAL
  const getCapital = (country) => {
    return country.capital || "No capital listed";
  };

  // CURRENCY
  const getCurrencies = (country) => {
    if (!country.currencies?.length) {
      return "Not available";
    }

    return country.currencies
      .map((currency) => {
        return `${currency.name} (${currency.symbol || currency.code || ""})`;
      })
      .join(", ");
  };

  // LANGUAGES
  const getLanguages = (country) => {
    if (!country.languages?.length) {
      return "Not available";
    }

    return country.languages
      .map((language) => language.name)
      .filter(Boolean)
      .join(", ");
  };

  // NEIGHBOURING COUNTRIES
  const getNeighbours = (country) => {
    if (!country.borders?.length) {
      return [];
    }

    return country.borders
      .map((code) =>
        countries.find((item) => item.alpha3Code === code)
      )
      .filter(Boolean);
  };

  // SHOW ALL COUNTRIES
  const showAllCountries = () => {
    setSelectedCountry(null);
    setSearch("");
    setRegion("All");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // OPEN COUNTRY DETAILS
  const openCountry = (country) => {
    setSelectedCountry(country);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // FLAG URL
  const getFlag = (country) => {
    return country.flags?.svg || country.flags?.png || "";
  };

  return (
    <div className="app" data-theme={theme}>
      {/* NAVIGATION */}
      <nav className="navbar">
        <div
          className="brand"
          onClick={showAllCountries}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter") showAllCountries();
          }}
        >
          <div className="brand-icon">
            <FaGlobeAfrica />
          </div>

          <div>
            <h2>Worldly</h2>
            <span>COUNTRY EXPLORER</span>
          </div>
        </div>

        <div className="nav-links">
          <button onClick={showAllCountries}>
            Explore countries
          </button>

          <a href="#about">About</a>
        </div>

        <div className="nav-right">
          <span className="online-dot"></span>
          <span className="directory-label">World directory</span>

          <button
            className="theme-toggle"
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${
              theme === "dark" ? "light" : "dark"
            } mode`}
            title={`Switch to ${
              theme === "dark" ? "light" : "dark"
            } mode`}
          >
            {theme === "dark" ? <FaSun /> : <FaMoon />}
          </button>
        </div>
      </nav>

      <main>
        {/* HERO SECTION */}
        {!selectedCountry && (
          <section className="hero">
            <div className="hero-content">
              <span className="hero-tag">
                <FaCompass /> EXPLORE THE WORLD
              </span>

              <h1>
                One world.
                <br />
                <span>Thousands of stories.</span>
              </h1>

              <p>
                Discover countries, explore cultures, learn
                about people and find interesting facts
                about every corner of our planet.
              </p>

              <div className="hero-search">
                <FaSearch />

                <input
                  type="text"
                  placeholder="Search a country..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />

                <button
                  onClick={() =>
                    document
                      .getElementById("countries")
                      ?.scrollIntoView({ behavior: "smooth" })
                  }
                >
                  Explore <FaArrowRight />
                </button>
              </div>

              <div className="hero-features">
                <span>
                  <FaGlobe /> Global directory
                </span>

                <span>
                  <FaCompass /> Discover regions
                </span>

                <span>
                  <FaUsers /> World facts
                </span>
              </div>
            </div>

            <div className="hero-visual">
              <div className="globe-circle">
                <FaGlobe />
              </div>

              <div className="floating-card floating-one">
                <span>🌍</span>
                <div>
                  <strong>Explore</strong>
                  <small>Every continent</small>
                </div>
              </div>

              <div className="floating-card floating-two">
                <span>✈️</span>
                <div>
                  <strong>Discover</strong>
                  <small>New destinations</small>
                </div>
              </div>

              <div className="floating-card floating-three">
                <span>📍</span>
                <div>
                  <strong>Learn</strong>
                  <small>Country facts</small>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* STATISTICS */}
        {!selectedCountry && (
          <section className="stats-section">
            <div className="stat-card">
              <div className="stat-icon purple">
                <FaGlobe />
              </div>

              <div>
                <h3>{loading ? "..." : countries.length}</h3>
                <p>Countries loaded</p>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon orange">
                <FaGlobeAfrica />
              </div>

              <div>
                <h3>7</h3>
                <p>Continents</p>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon green">
                <FaUsers />
              </div>

              <div>
                <h3>
                  {loading
                    ? "..."
                    : `${(totalPopulation / 1000000000).toFixed(2)}B`}
                </h3>

                <p>People worldwide</p>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon blue">
                <FaCompass />
              </div>

              <div>
                <h3>Explore</h3>
                <p>Discover the world</p>
              </div>
            </div>
          </section>
        )}

        {/* COUNTRY DETAILS */}
        {selectedCountry ? (
          <section className="details-page">
            <button
              className="back-button"
              onClick={() => setSelectedCountry(null)}
            >
              <FaArrowLeft /> Back to all countries
            </button>

            <div className="details-heading">
              <span className="small-label">
                COUNTRY PROFILE
              </span>

              <h1>{selectedCountry.name}</h1>

              <p>
                {selectedCountry.nativeName || selectedCountry.name}
              </p>
            </div>

            <div className="details-main">
              <div className="details-flag">
                {getFlag(selectedCountry) && (
                  <img
                    src={getFlag(selectedCountry)}
                    alt={`${selectedCountry.name} flag`}
                  />
                )}

                <span>
                  {selectedCountry.flag || "Country flag"}
                </span>
              </div>

              <div className="details-overview">
                <span className="region-badge">
                  <FaMapMarkerAlt />
                  {getContinent(selectedCountry)}
                </span>

                <h2>Discover {selectedCountry.name}</h2>

                <p>
                  Explore the essential facts and information
                  about this country, including its people,
                  geography, language and culture.
                </p>

                <div className="overview-info">
                  <div>
                    <span>Capital</span>
                    <strong>{getCapital(selectedCountry)}</strong>
                  </div>

                  <div>
                    <span>Continent</span>
                    <strong>{getContinent(selectedCountry)}</strong>
                  </div>

                  <div>
                    <span>Subregion</span>
                    <strong>
                      {selectedCountry.subregion || "Not available"}
                    </strong>
                  </div>

                  <div>
                    <span>Country code</span>
                    <strong>
                      {selectedCountry.alpha3Code || "Not available"}
                    </strong>
                  </div>
                </div>

                {selectedCountry.maps?.googleMaps && (
                  <a
                    className="map-button"
                    href={selectedCountry.maps.googleMaps}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <FaMapMarkerAlt /> View on Google Maps
                  </a>
                )}
              </div>
            </div>

            {/* DETAIL STATISTICS */}
            <div className="detail-stats">
              <div className="detail-stat">
                <div className="detail-stat-icon purple">
                  <FaUsers />
                </div>

                <span>Population</span>

                <h3>
                  {formatNumber(selectedCountry.population)}
                </h3>
              </div>

              <div className="detail-stat">
                <div className="detail-stat-icon orange">
                  <FaRulerCombined />
                </div>

                <span>Area</span>

                <h3>
                  {selectedCountry.area
                    ? `${formatNumber(selectedCountry.area)} km²`
                    : "Not available"}
                </h3>
              </div>

              <div className="detail-stat">
                <div className="detail-stat-icon green">
                  <FaLanguage />
                </div>

                <span>Languages</span>

                <h3>
                  {selectedCountry.languages?.length || 0}
                </h3>
              </div>

              <div className="detail-stat">
                <div className="detail-stat-icon blue">
                  <FaCoins />
                </div>

                <span>Currencies</span>

                <h3>
                  {selectedCountry.currencies?.length || 0}
                </h3>
              </div>
            </div>

            {/* COUNTRY INFORMATION */}
            <div className="information-grid">
              <div className="information-card">
                <div className="information-title">
                  <FaCoins />
                  <h3>Currency</h3>
                </div>

                <p>{getCurrencies(selectedCountry)}</p>
              </div>

              <div className="information-card">
                <div className="information-title">
                  <FaLanguage />
                  <h3>Languages</h3>
                </div>

                <p>{getLanguages(selectedCountry)}</p>
              </div>

              <div className="information-card">
                <div className="information-title">
                  <FaMapMarkerAlt />
                  <h3>Geography</h3>
                </div>

                <p>
                  {selectedCountry.subregion ||
                    selectedCountry.region ||
                    "Not available"}
                </p>
              </div>
            </div>

            {/* NEIGHBOURING COUNTRIES */}
            <section className="neighbours-section">
              <div className="section-heading">
                <div>
                  <span className="small-label">
                    NEARBY COUNTRIES
                  </span>

                  <h2>Neighbouring countries</h2>
                </div>
              </div>

              <div className="neighbours-grid">
                {getNeighbours(selectedCountry).length > 0 ? (
                  getNeighbours(selectedCountry).map((country) => (
                    <button
                      className="neighbour-card"
                      key={country.alpha3Code}
                      onClick={() => openCountry(country)}
                    >
                      {getFlag(country) && (
                        <img
                          src={getFlag(country)}
                          alt={`${country.name} flag`}
                        />
                      )}

                      <strong>{country.name}</strong>

                      <FaArrowRight />
                    </button>
                  ))
                ) : (
                  <p className="no-neighbours">
                    No neighbouring countries listed.
                  </p>
                )}
              </div>
            </section>
          </section>
        ) : (
          /* COUNTRY DIRECTORY */
          <section className="countries-section" id="countries">
            <div className="section-heading">
              <div>
                <span className="small-label">
                  THE WORLD DIRECTORY
                </span>

                <h2>Explore countries</h2>

                <p>
                  Find a country and discover what makes it unique.
                </p>
              </div>

              <button
                className="reset-button"
                onClick={showAllCountries}
              >
                <FaGlobe /> View all countries
              </button>
            </div>

            {/* SEARCH AND FILTER */}
            <div className="filter-bar">
              <div className="filter-search">
                <FaSearch />

                <input
                  type="text"
                  placeholder="Search countries by name..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />

                {search && (
                  <button onClick={() => setSearch("")}>
                    <FaTimes />
                  </button>
                )}
              </div>

              <div className="region-filter">
                <FaGlobeAfrica />

                <select
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                >
                  {regions.map((item) => (
                    <option key={item} value={item}>
                      {item === "All"
                        ? "All continents"
                        : item}
                    </option>
                  ))}
                </select>

                <FaChevronDown className="filter-chevron" />
              </div>
            </div>

            {/* RESULTS */}
            <div className="results-info">
              <p>
                Showing <strong>{filteredCountries.length}</strong> countries
              </p>

              <span>
                {region === "All" ? "Worldwide" : region}
              </span>
            </div>

            {/* LOADING */}
            {loading && (
              <div className="loading-state">
                <div className="spinner"></div>

                <h3>Exploring the world...</h3>

                <p>Loading country information.</p>
              </div>
            )}

            {/* ERROR */}
            {error && (
              <div className="error-state">
                <h3>Something went wrong</h3>

                <p>{error}</p>

                <button onClick={fetchCountries}>
                  Try again
                </button>
              </div>
            )}

            {/* EMPTY RESULTS */}
            {!loading &&
              !error &&
              filteredCountries.length === 0 && (
                <div className="empty-state">
                  <FaSearch />

                  <h3>No countries found</h3>

                  <p>
                    Try another search or change the continent filter.
                  </p>

                  <button onClick={showAllCountries}>
                    Show all countries
                  </button>
                </div>
              )}

            {/* COUNTRY CARDS */}
            {!loading && !error && filteredCountries.length > 0 && (
              <div className="countries-grid">
                {filteredCountries.map((country) => (
                  <article
                    className="country-card"
                    key={country.alpha3Code}
                    onClick={() => openCountry(country)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        openCountry(country);
                      }
                    }}
                    role="button"
                    tabIndex={0}
                  >
                    <div className="country-flag">
                      {getFlag(country) ? (
                        <img
                          src={getFlag(country)}
                          alt={`${country.name} flag`}
                          loading="lazy"
                        />
                      ) : (
                        <span className="flag-fallback">
                          {country.flag || "🌍"}
                        </span>
                      )}

                      <span className="country-region">
                        {country.region || "Other"}
                      </span>
                    </div>

                    <div className="country-content">
                      <span className="country-code">
                        {country.alpha3Code || ""}
                      </span>

                      <h3>{country.name}</h3>

                      <div className="country-meta">
                        <p>
                          <FaMapMarkerAlt />
                          <span>Capital</span>
                          <strong>{getCapital(country)}</strong>
                        </p>

                        <p>
                          <FaGlobe />
                          <span>Continent</span>
                          <strong>{getContinent(country)}</strong>
                        </p>

                        <p>
                          <FaUsers />
                          <span>Population</span>
                          <strong>
                            {formatNumber(country.population)}
                          </strong>
                        </p>
                      </div>

                      <div className="card-footer">
                        <span>Explore country</span>
                        <FaArrowRight />
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {/* ABOUT */}
        <section className="about-section" id="about">
          <div className="about-icon">
            <FaGlobe />
          </div>

          <div>
            <span className="small-label">
              ABOUT WORLDLY
            </span>

            <h2>Discover more about our world.</h2>

            <p>
              Worldly is a country exploration directory
              designed to make learning about the world's
              countries simple, interesting and accessible.
              Country information is provided by countries.dev.
            </p>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="footer">
        <div className="brand footer-brand">
          <div className="brand-icon">
            <FaGlobeAfrica />
          </div>

          <div>
            <h2>Worldly</h2>
            <span>COUNTRY EXPLORER</span>
          </div>
        </div>

        <p>Explore the world, one country at a time.</p>

        <a
          className="developer-credit"
          href="https://github.com/abdullahalliowe310-create"
          target="_blank"
          rel="noreferrer"
        >
          Built by Abdullah Alliowe <FaArrowRight />
        </a>

        <span>© 2026 Worldly. Built with React.</span>
      </footer>
    </div>
  );
}

export default App;