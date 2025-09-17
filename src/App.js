import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Container,
  Row,
  Col,
  Card,
  Button,
  Form,
  FormControl,
  Modal,
  Spinner,
} from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";
import "./App.css"; 

function App() {
  const [query, setQuery] = useState("");
  const [movies, setMovies] = useState([]);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);

  const API_KEY = process.env.REACT_APP_API_KEY;

 
  const predefinedMovies = [
    {
      imdbID: "tt3896198",
      Title: "Guardians of the Galaxy Vol. 2",
      Year: "2017",
      Poster: process.env.PUBLIC_URL + "/images/gaurdians.png",
    },
    {
      imdbID: "tt0111161",
      Title: "The Shawshank Redemption",
      Year: "1994",
      Poster: process.env.PUBLIC_URL + "/images/shawshank.png",
    },
    {
      imdbID: "tt1375666",
      Title: "Inception",
      Year: "2010",
      Poster: process.env.PUBLIC_URL + "/images/inception.png",
    },
    {
      imdbID: "tt4154796",
      Title: "Avengers: Endgame",
      Year: "2019",
      Poster: process.env.PUBLIC_URL + "/images/endgame.png",
    },
  ];

  const searchMovies = async () => {
    if (!query) return;
    setLoading(true);
    try {
      const response = await axios.get(
        `https://www.omdbapi.com/?s=${query}&apikey=${API_KEY}`
      );
      setMovies(response.data.Search || []);
    } catch (err) {
      setError("Failed to fetch movies.");
      setShowModal(true);
    } finally {
      setLoading(false);
    }
  };

  const getMovieDetails = async (id) => {
    try {
      const response = await axios.get(
        `https://www.omdbapi.com/?i=${id}&plot=full&apikey=${API_KEY}`
      );
      setSelectedMovie(response.data);
      setShowModal(true);
    } catch (err) {
      setError("Failed to fetch movie details.");
      setShowModal(true);
    }
  };

  const handleClose = () => {
    setShowModal(false);
    setError(null);
    setSelectedMovie(null);
  };

  useEffect(() => {
    const cursor = document.querySelector(".custom-cursor");

    const moveCursor = (e) => {
      cursor.style.top = `${e.clientY}px`;
      cursor.style.left = `${e.clientX}px`;
    };

    window.addEventListener("mousemove", moveCursor);

    return () => {
      window.removeEventListener("mousemove", moveCursor);
    };
  }, []);

  return (
    <>
      <div className="custom-cursor"></div>

      <Container className="my-4">
        <h1 className="text-center mb-4 app-title">🎬 PopcornFeel 🍿</h1>

        <Form
          className="d-flex justify-content-center mb-2"
          onSubmit={(e) => {
            e.preventDefault();
            searchMovies();
          }}
        >
          <FormControl
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for movies..."
            className="me-2 search-bar"
          />
          <Button variant="warning" onClick={searchMovies}>
            🔍 Search
          </Button>
        </Form>

        {movies.length === 0 && (
          <div className="text-center mb-4 app-content">
            <p>
              Welcome to <strong>PopcornFeel 🍿</strong>! Discover movies, check
              ratings, and get movie details instantly. Click on any movie card
              to see full details including cast, plot, and official website.
            </p>
            <p>
              Try searching for movies like <em>"Inception"</em>,{" "}
              <em>"Avengers"</em>, or <em>"Shawshank Redemption"</em>.
            </p>
          </div>
        )}

        {loading && (
          <div className="text-center my-4">
            <Spinner animation="border" variant="light" />
          </div>
        )}

        <Row>
          {(movies.length > 0 ? movies : predefinedMovies).map((movie) => (
            <Col md={3} sm={6} xs={12} key={movie.imdbID} className="mb-4">
              <Card
                className="movie-card"
                onClick={() => getMovieDetails(movie.imdbID)}
              >
                <Card.Img
                  variant="top"
                  src={movie.Poster}
                  className="movie-poster"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src =
                      "https://via.placeholder.com/300x450?text=No+Image";
                  }}
                />

                <Card.Body>
                  <Card.Title className="text-center">
                    {movie.Title || "Loading..."}
                  </Card.Title>
                  <Card.Text className="text-center">{movie.Year}</Card.Text>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>

        <Modal
          show={showModal}
          onHide={handleClose}
          centered
          dialogClassName="movie-modal"
        >
          <Modal.Header closeButton>
            <Modal.Title className="modal-title">
              {selectedMovie ? selectedMovie.Title : "Error"}
            </Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {error ? (
              <p className="text-danger">{error}</p>
            ) : selectedMovie ? (
              <div className="movie-details">
                <img
                  src={
                    selectedMovie.Poster ||
                    "https://via.placeholder.com/300x450?text=No+Image"
                  }
                  alt={selectedMovie.Title}
                  className="img-fluid mb-3 modal-poster"
                />
                <p>
                  <strong>Year:</strong> {selectedMovie.Year}
                </p>
                <p>
                  <strong>Genre:</strong> {selectedMovie.Genre}
                </p>
                <p>
                  <strong>IMDB Rating:</strong> ⭐ {selectedMovie.imdbRating}
                </p>
                <p>
                  <strong>Cast:</strong> 🎭 {selectedMovie.Actors}
                </p>
                <p>
                  <strong>Plot:</strong> {selectedMovie.Plot}
                </p>
                <Button
                  variant={selectedMovie.Website && selectedMovie.Website !== "N/A" ? "success" : "secondary"}
                  href={selectedMovie.Website && selectedMovie.Website !== "N/A" ? selectedMovie.Website : "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2"
                  disabled={!selectedMovie.Website || selectedMovie.Website === "N/A"}
                >
                  📥 {selectedMovie.Website && selectedMovie.Website !== "N/A" ? "Official Website" : "No Website Available"}
                </Button>

              </div>
            ) : (
              <p>Loading details...</p>
            )}
          </Modal.Body>
        </Modal>
      </Container>
    </>
  );
}

export default App;
