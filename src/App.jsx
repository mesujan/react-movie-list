import { useEffect, useState } from 'react'
import {useDebounce} from 'react-use'
import Search from './components/Search.jsx'
import MovieCard from './components/MovieCard.jsx'
import './App.css'

//creating Card Component




const API_BASE_URL = "https://api.themoviedb.org/3";

const API_KEY = import.meta.env.VITE_TMDB_API_KEY;

const API_OPTIONS = {
  method: "GET",
  headers: {
    accept:"application/json",
    Authorization:`Bearer ${API_KEY}` 
  }
}



//creating component
const App = () => {

  const [searchTerm, setSearchTerm] = useState("");

  const [errorMessage, setErrorMessage] = useState("");

  const [movieList, setMovieList] = useState([]);

  const [isLoading,setIsLoading] = useState(false);

  const [debouncedSearchTerm,setdebouncedSearchTerm] = useState('');

  //debouncing the search term to prevent too many api requests
  // by waiting for user to stop typing for 5 seconds
  useDebounce(()=>setdebouncedSearchTerm(searchTerm),500,[searchTerm]);

  //Fetching all movies

  const fetchMovies = async(query="") => {

    setIsLoading(true);
    setErrorMessage('');

    try{

      const endpoint = query 
      ?`${API_BASE_URL}/search/movie?query=${encodeURIComponent(query)}`
      :`${API_BASE_URL}/discover/movie?sort_by=popularity.desc`;

      const response = await fetch(endpoint,API_OPTIONS);

      
      //checking if no response from API
      if(!response.ok){
        throw new Error("Failed to fetch movies");
      }

      const data = await response.json();
    

      //checking if data is empty
      if(data.Response=== "False"){
        setErrorMessage(data.Error || "failed to fetch movies");
        setMovieList([]);
        return;
      }

      setMovieList(data.results || []);

    }catch(error){
      console.error(`error fetching movies ${error}`);
      setErrorMessage("error fetching movies! please try again later")
    } finally{
      setIsLoading(false);
    }
  }

  useEffect(()=>{
    fetchMovies(debouncedSearchTerm);
  },[debouncedSearchTerm]);

  return (
    <main>
      <div className="pattern"></div>
        <div className="wrapper">
        <header>
          <img src="./hero.png" alt="Hero Banner"/>
          <h1 className="text-white lg-3xl">Welcome to the <span className="text-gradient">Movies</span></h1>
        
          <Search searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
        </header>


        <section className="all-movies">
          <h2>All Movies</h2>

          {isLoading ? ( 
            <p className="text-white">Loading....</p>

            ): errorMessage ? (

            <p className="text-red-500">{errorMessage}</p>
            ): (
              <ul>

                {movieList.map((movie) => 
                   <MovieCard movie={movie}/>

                  )}

              </ul>

            )
        }
          
        </section>
       
      </div>
      
    </main>
    

  )
  
}

export default App
