import ReactDOM from "react-dom/client";
import "./styles/global.css";
import { createBrowserRouter, Navigate, RouterProvider } from "react-router";
import { AppLayout } from "./Applayout";
import { NavigationPath } from "./stores/core";
import LibraryView from "./components/Library/AllSongsView";
import AlbumsView from "./components/Library/AlbumsView";
import ArtistsView from "./components/Library/ArtistsView";
import OneSongView from "./components/Library/OneSongView";
import OneAlbumView from "./components/Library/OneAlbumView";
import OneArtistView from "./components/Library/OneArtistView";
import EditTagView from "./components/EditTagView";
import SettingsView from "./components/SettingsView";
import SearchView from "./components/SearchView";
import LyricsView from "./components/LyricsView";
import AnalyticsView from "./components/AnalyticsView";



const router = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,
    children: [
      {
        path: "/",
        element: <Navigate to={NavigationPath.Library} replace />,
      },

      {
        path: NavigationPath.Library,
        Component: LibraryView 
      },
      {
        path: NavigationPath.Albums,
        Component: AlbumsView
      },
      {
        path: NavigationPath.Artists,
        Component: ArtistsView
      },
      {
        path: NavigationPath.Song,
        Component: OneSongView
      },
      {
        path: NavigationPath.Album,
        Component: OneAlbumView
      },
      {
        path: NavigationPath.Artist,
        Component: OneArtistView
      },
      {
        path: NavigationPath.EditTag,
        Component: EditTagView
      },
      {
        path: NavigationPath.settings,
        Component: SettingsView
      },
      {
        path: NavigationPath.Search,
        Component: SearchView
      },
      {
        path: NavigationPath.Lyrics,
        Component: LyricsView
      },
      {
        path: NavigationPath.analytics,
        Component: AnalyticsView
      }
    ]
  }
])


ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <RouterProvider router={router}/>
);
