import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import SearchBar from "../SearchBar/SearchBar";
import MovieGrid from "../MovieGrid/MovieGrid";
import MovieModal from "../MovieModal/MovieModal";
import Loader from "../Loader/Loader";
import ErrorMessage from "../ErrorMessage/ErrorMessage";
import ReactPaginate from "react-paginate";

import type { Movie } from "../../types/movie";
import { fetchMovies } from "../../services/movieService";

import css from "./App.module.css";

const Paginate = (ReactPaginate as any).default || ReactPaginate;

interface MoviesResponse {
  results: Movie[];
  total_pages: number;
}

export default function App() {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);

  const { data, isLoading, isError } = useQuery<MoviesResponse>({
    queryKey: ["movies", query, page],
    queryFn: () => fetchMovies(query, page),
    enabled: query.trim().length > 0,
  });

  const movies = data?.results ?? [];

  const safeTotalPages =
    typeof data?.total_pages === "number" && data.total_pages > 0
      ? data.total_pages
      : 0;

  const handleSearch = (value: string) => {
    setQuery(value);
    setPage(1);
  };

  return (
    <div>
      <SearchBar onSubmit={handleSearch} />

      {isLoading && <Loader />}

      {isError && <ErrorMessage />}

      {!isLoading && !isError && (
        <MovieGrid movies={movies} onSelect={setSelectedMovie} />
      )}

      {selectedMovie && (
        <MovieModal
          movie={selectedMovie}
          onClose={() => setSelectedMovie(null)}
        />
      )}

      {safeTotalPages > 1 && (
        <Paginate
          pageCount={safeTotalPages}
          pageRangeDisplayed={5}
          marginPagesDisplayed={1}
          onPageChange={(event: { selected: number }) =>
            setPage(event.selected + 1)
          }
          forcePage={Math.max(page - 1, 0)}
          containerClassName={css.pagination}
          activeClassName={css.active}
          nextLabel="→"
          previousLabel="←"
          breakLabel="..."
        />
      )}
    </div>
  );
}
