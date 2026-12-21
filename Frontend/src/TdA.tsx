import { useEffect, useState } from "react";
//import './TdA.css'
import './Stylesheet.css'
import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";
import Home from  "./pages/Home"
import { Button, GlassNavbar } from "@glinui/ui";


import Stops from "./pages/Stops"
import './pages/Stops'

import StopDetail from "./pages/StopDetail";
import './pages/StopDetail'

import Lines from "./pages/Lines";
import './pages/Lines'

import LineDetail from "./pages/LineDetail";
import './pages/LineDetail'

function TdA() {
    const navigateTo = useNavigate()

    /*let stop_id:number 
    const responseToNumOfStops = await fetch("./api/v1/stops")
    const numStops = await responseToNumOfStops.json()

    stop_id = numStops.length*/ 

    return (
      <>
        <div
        className="relative min-h-screen"
        >
          <GlassNavbar
            aria-label="Navigationbar"
            className="fixed top-0 inset-x-0 z-50 rounded-xl m-10 w-auto h-auto flex flex-row justify-between! items-center px-5 py-2.5 "
          >
            <div className="flex flex-row place-items-start">
              <div>
                <img
                  src="/TdA _ Logo/SVG/Think-different-Academy_LOGO_oficialni_1_dark-mode.svg"
                  alt=""
                  className="h-14 w-auto object-contain hover:cursor-pointer"
                  onClick={() => navigateTo("/")}
                />
              </div>
            </div>
            <div className="flex flex-row items-center gap-(--spacing-2) ml-auto">
              <Button
                className="navBarButton"
                variant="ghost"
                onClick={() => navigateTo("/stops")}
              >
                Stops
              </Button>

              <Button
                className="navBarButton"
                variant="ghost"
                onClick={() => navigateTo("/")}
              >
                Home
              </Button>

              <Button
                className="navBarButton"
                variant="ghost"
                onClick={() => navigateTo("/lines")}
              >
                Lines
              </Button>
            </div>
          </GlassNavbar>
          {/*<div className="topNavBar">
            
        </div>  */}
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/stops" element={<Stops />} />
            <Route path="/stops/:stop_id" element={<StopDetail />} />
            <Route path="/lines" element={<Lines />} />
            <Route path="/lines/:line_id" element={<LineDetail />} />
          </Routes>
        </div>
      </>
    );

}

export default TdA 