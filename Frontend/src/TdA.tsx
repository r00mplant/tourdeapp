import { useEffect, useState } from "react";
//import './TdA.css'
import './Stylesheet.css'
import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";
import Home from  "./pages/Home"
import { Button } from "@glinui/ui";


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
        <div className="topNavBar">
            <Button
            variant="ghost"
            onClick={() => (
                navigateTo('/stops')
            )}>
                Stops

            </Button>

            <Button
            variant="ghost"
            onClick={() => (
                navigateTo('/')
            )}>
                Home

            </Button>

            <Button
            variant="ghost"
            onClick={() => (
                navigateTo('/lines')
            )}>
                Lines

            </Button>
        </div>        
            <Routes>
                <Route path="/" element={<Home/>} />
                <Route path="/stops" element={<Stops />} />
                <Route path="/stops/:stop_id" element={<StopDetail />} />
                <Route path="/lines" element={<Lines />} />
                <Route path="/lines/:line_id" element={< LineDetail />} />
            </Routes>        
        </>
    )

}

export default TdA 